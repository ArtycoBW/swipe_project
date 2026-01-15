import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChatService } from '../chat/chat.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    private prisma: PrismaService,
    private chatService: ChatService,
  ) {}

  async create(ownerId: string, dto: CreateProjectDto) {
    const project = await this.prisma.project.create({
      data: {
        ...dto,
        ownerId,
        requiredSkills: dto.requiredSkills
          ? {
              create: dto.requiredSkills.map((s) => ({
                skillId: s.skillId,
                minLevel: s.minLevel,
              })),
            }
          : undefined,
        tags: dto.tags
          ? {
              create: dto.tags.map((tag) => ({ tag })),
            }
          : undefined,
      },
      include: {
        owner: true,
        requiredSkills: { include: { skill: true } },
        tags: true,
      },
    });

    const team = await this.prisma.team.create({
      data: {
        projectId: project.id,
        members: {
          create: {
            userId: ownerId,
            role: 'PM',
            status: 'ACCEPTED',
          },
        },
      },
    });

    await this.chatService.createTeamChat(team.id, ownerId);

    return project;
  }

  async findAll(filters?: { status?: string; search?: string }) {
    return this.prisma.project.findMany({
      where: {
        status: filters?.status as any,
        OR: filters?.search
          ? [
              { title: { contains: filters.search, mode: 'insensitive' } },
              { description: { contains: filters.search, mode: 'insensitive' } },
            ]
          : undefined,
      },
      include: {
        owner: true,
        requiredSkills: { include: { skill: true } },
        tags: true,
        team: {
          include: {
            members: { include: { user: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        owner: true,
        requiredSkills: { include: { skill: true } },
        tags: true,
        team: {
          include: {
            members: {
              include: { user: true },
            },
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Проект не найден');
    }

    return project;
  }

  async update(id: string, userId: string, dto: UpdateProjectDto) {
    const project = await this.findById(id);

    if (project.ownerId !== userId) {
      throw new ForbiddenException('Нет прав на редактирование');
    }

    return this.prisma.project.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        startDate: dto.startDate,
        endDate: dto.endDate,
        maxMembers: dto.maxMembers,
      },
      include: {
        owner: true,
        requiredSkills: { include: { skill: true } },
        tags: true,
      },
    });
  }

  async delete(id: string, userId: string) {
    const project = await this.findById(id);

    if (project.ownerId !== userId) {
      throw new ForbiddenException('Нет прав на удаление');
    }

    await this.prisma.project.delete({ where: { id } });
    return { message: 'Проект удален' };
  }

  async getMyProjects(userId: string) {
    return this.prisma.project.findMany({
      where: {
        OR: [
          { ownerId: userId },
          {
            team: {
              members: {
                some: {
                  userId,
                  status: 'ACCEPTED',
                },
              },
            },
          },
        ],
      },
      include: {
        owner: true,
        requiredSkills: { include: { skill: true } },
        tags: true,
        team: {
          include: {
            members: { include: { user: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePortfolioProjectDto } from './dto/create-portfolio-project.dto';
import { UpdatePortfolioProjectDto } from './dto/update-portfolio-project.dto';

@Injectable()
export class PortfolioService {
  constructor(private prisma: PrismaService) {}

  async getUserPortfolio(userId: string, limit?: number) {
    const projects = await this.prisma.portfolioProject.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      ...(limit && { take: limit }),
    });

    const total = await this.prisma.portfolioProject.count({
      where: { userId },
    });

    return {
      projects: projects.map((p) => ({
        id: p.id,
        title: p.title,
        description: p.description,
        image: p.image,
        role: p.role,
        completedAt: p.completedAt,
        tags: p.tags,
        highlights: p.highlights,
        teamSize: p.teamSize,
        links: {
          github: p.githubUrl,
          demo: p.demoUrl,
          other: p.otherUrl,
        },
      })),
      total,
    };
  }

  async getProjectById(projectId: string) {
    const project = await this.prisma.portfolioProject.findUnique({
      where: { id: projectId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Проект не найден');
    }

    return {
      id: project.id,
      title: project.title,
      description: project.description,
      image: project.image,
      role: project.role,
      completedAt: project.completedAt,
      tags: project.tags,
      highlights: project.highlights,
      teamSize: project.teamSize,
      links: {
        github: project.githubUrl,
        demo: project.demoUrl,
        other: project.otherUrl,
      },
      user: project.user,
    };
  }

  async create(userId: string, dto: CreatePortfolioProjectDto) {
    return this.prisma.portfolioProject.create({
      data: {
        title: dto.title,
        description: dto.description,
        image: dto.image,
        role: dto.role,
        completedAt: new Date(dto.completedAt),
        githubUrl: dto.githubUrl,
        demoUrl: dto.demoUrl,
        otherUrl: dto.otherUrl,
        tags: dto.tags || [],
        highlights: dto.highlights || [],
        teamSize: dto.teamSize,
        userId,
      },
    });
  }

  async update(
    userId: string,
    projectId: string,
    dto: UpdatePortfolioProjectDto,
  ) {
    const project = await this.prisma.portfolioProject.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Проект не найден');
    }

    if (project.userId !== userId) {
      throw new ForbiddenException('Вы не можете редактировать этот проект');
    }

    return this.prisma.portfolioProject.update({
      where: { id: projectId },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.description && { description: dto.description }),
        ...(dto.image !== undefined && { image: dto.image }),
        ...(dto.role && { role: dto.role }),
        ...(dto.completedAt && { completedAt: new Date(dto.completedAt) }),
        ...(dto.githubUrl !== undefined && { githubUrl: dto.githubUrl }),
        ...(dto.demoUrl !== undefined && { demoUrl: dto.demoUrl }),
        ...(dto.otherUrl !== undefined && { otherUrl: dto.otherUrl }),
        ...(dto.tags && { tags: dto.tags }),
        ...(dto.highlights && { highlights: dto.highlights }),
        ...(dto.teamSize !== undefined && { teamSize: dto.teamSize }),
      },
    });
  }

  async delete(userId: string, projectId: string) {
    const project = await this.prisma.portfolioProject.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Проект не найден');
    }

    if (project.userId !== userId) {
      throw new ForbiddenException('Вы не можете удалить этот проект');
    }

    await this.prisma.portfolioProject.delete({
      where: { id: projectId },
    });

    return { message: 'Проект удалён из портфолио' };
  }
}

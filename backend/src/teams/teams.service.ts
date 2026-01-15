import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChatService } from '../chat/chat.service';
import { TeamMemberStatus } from '@prisma/client';

@Injectable()
export class TeamsService {
  constructor(
    private prisma: PrismaService,
    private chatService: ChatService,
  ) {}

  async getTeamByProject(projectId: string) {
    const team = await this.prisma.team.findUnique({
      where: { projectId },
      include: {
        members: {
          include: { user: true },
        },
        project: true,
      },
    });

    if (!team) {
      throw new NotFoundException('Команда не найдена');
    }

    return team;
  }

  async addMember(projectId: string, userId: string, inviterId: string, role: string) {
    const team = await this.getTeamByProject(projectId);

    if (team.project.ownerId !== inviterId) {
      throw new ForbiddenException('Только владелец может приглашать участников');
    }

    const existingMember = await this.prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: team.id,
          userId,
        },
      },
    });

    if (existingMember) {
      throw new BadRequestException('Пользователь уже в команде');
    }

    return this.prisma.teamMember.create({
      data: {
        teamId: team.id,
        userId,
        role: role as any,
        status: 'PENDING',
      },
      include: { user: true },
    });
  }

  async respondToInvite(inviteId: string, userId: string, accept: boolean) {
    const member = await this.prisma.teamMember.findUnique({
      where: { id: inviteId },
      include: { team: true },
    });

    if (!member) {
      throw new NotFoundException('Приглашение не найдено');
    }

    if (member.userId !== userId) {
      throw new ForbiddenException('Это приглашение не для вас');
    }

    if (member.status !== 'PENDING') {
      throw new BadRequestException('Приглашение уже обработано');
    }

    const updatedMember = await this.prisma.teamMember.update({
      where: { id: inviteId },
      data: {
        status: accept ? 'ACCEPTED' : 'REJECTED',
      },
    });

    if (accept) {
      try {
        await this.chatService.addMemberToTeamChat(member.teamId, userId);
      } catch (error) {
        console.error('Ошибка при добавлении в чат команды:', error);
      }
    }

    return updatedMember;
  }

  async removeMember(projectId: string, memberId: string, requesterId: string) {
    const team = await this.getTeamByProject(projectId);

    if (team.project.ownerId !== requesterId) {
      throw new ForbiddenException('Только владелец может удалять участников');
    }

    await this.prisma.teamMember.delete({
      where: { id: memberId },
    });

    return { message: 'Участник удален' };
  }

  async getMyTeams(userId: string) {
    return this.prisma.teamMember.findMany({
      where: {
        userId,
        status: 'ACCEPTED',
      },
      include: {
        team: {
          include: {
            project: true,
            members: { include: { user: true } },
          },
        },
      },
    });
  }

  async getMyInvites(userId: string) {
    return this.prisma.teamMember.findMany({
      where: {
        userId,
        status: 'PENDING',
      },
      include: {
        team: {
          include: {
            project: { include: { owner: true } },
          },
        },
      },
    });
  }
}

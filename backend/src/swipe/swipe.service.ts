import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChatGateway } from '../chat/chat.gateway';
import { SwipeType } from '@prisma/client';

@Injectable()
export class SwipeService {
  constructor(
    private prisma: PrismaService,
    private chatGateway: ChatGateway,
  ) {}

  private async createMatchInvite(userId: string, projectId: string) {
    const team = await this.prisma.team.findUnique({
      where: { projectId },
      include: { project: true },
    });

    if (!team) return;

    const existingMember = await this.prisma.teamMember.findUnique({
      where: {
        teamId_userId: { teamId: team.id, userId },
      },
    });

    if (existingMember) return;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    await this.prisma.teamMember.create({
      data: {
        teamId: team.id,
        userId,
        role: user?.role || 'DEVELOPER',
        status: 'PENDING',
      },
    });

    const notification = await this.prisma.notification.create({
      data: {
        userId,
        type: 'MATCH',
        title: 'Match!',
        message: `Вы понравились проекту "${team.project.title}"! Вы получили приглашение в команду.`,
        data: { projectId, teamId: team.id },
      },
    });

    this.chatGateway.sendNotification(userId, notification);

    const unreadCount = await this.prisma.notification.count({
      where: { userId, isRead: false },
    });
    this.chatGateway.sendUnreadCountUpdate(userId, unreadCount);
  }

  async getProjectsForSwipe(userId: string, limit = 10) {
    const swipedProjectIds = await this.prisma.swipe.findMany({
      where: { fromUserId: userId },
      select: { projectId: true },
    });

    const excludeIds = swipedProjectIds
      .map((s) => s.projectId)
      .filter(Boolean) as string[];

    return this.prisma.project.findMany({
      where: {
        id: { notIn: excludeIds },
        ownerId: { not: userId },
        status: { in: ['IDEA', 'RECRUITING'] },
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
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCandidatesForProject(projectId: string, ownerId: string, limit = 10) {
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, ownerId },
    });

    if (!project) {
      return [];
    }

    const swipedUserIds = await this.prisma.swipe.findMany({
      where: { projectId, toUserId: { not: null } },
      select: { toUserId: true },
    });

    const excludeIds = swipedUserIds
      .map((s) => s.toUserId)
      .filter(Boolean) as string[];
    excludeIds.push(ownerId);

    const interestedSwipes = await this.prisma.swipe.findMany({
      where: {
        projectId,
        fromUserId: { notIn: excludeIds },
        type: { in: ['LIKE', 'SUPERLIKE'] },
      },
      select: { fromUserId: true },
    });

    const interestedUserIds = interestedSwipes
      .map((s) => s.fromUserId)
      .filter(Boolean) as string[];

    const interestedUsers = await this.prisma.user.findMany({
      where: {
        id: { in: interestedUserIds },
      },
      include: {
        skills: { include: { skill: true } },
      },
    });

    const interestedWithFlag = interestedUsers.map((u) => ({
      ...u,
      isInterested: true,
    }));

    const remainingLimit = limit - interestedUsers.length;
    let otherUsers: any[] = [];

    if (remainingLimit > 0) {
      const allExcludeIds = [...excludeIds, ...interestedUserIds];
      otherUsers = await this.prisma.user.findMany({
        where: {
          id: { notIn: allExcludeIds },
        },
        include: {
          skills: { include: { skill: true } },
        },
        take: remainingLimit,
      });

      otherUsers = otherUsers.map((u) => ({
        ...u,
        isInterested: false,
      }));
    }

    return [...interestedWithFlag, ...otherUsers];
  }

  async swipeProject(userId: string, projectId: string, type: SwipeType) {
    const swipe = await this.prisma.swipe.create({
      data: {
        fromUserId: userId,
        projectId,
        type,
      },
    });

    if (type === 'LIKE' || type === 'SUPERLIKE') {
      const project = await this.prisma.project.findUnique({
        where: { id: projectId },
      });

      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      const reverseSwipe = await this.prisma.swipe.findFirst({
        where: {
          projectId,
          toUserId: userId,
          type: { in: ['LIKE', 'SUPERLIKE'] },
        },
      });

      if (reverseSwipe) {
        await this.prisma.match.create({
          data: {
            userId,
            projectId,
          },
        });

        await this.createMatchInvite(userId, projectId);

        return { swipe, match: true };
      } else if (project && project.ownerId !== userId) {
        const notification = await this.prisma.notification.create({
          data: {
            userId: project.ownerId,
            type: 'SWIPE',
            title: 'Новый интерес к проекту',
            message: `${user?.name || user?.email || 'Пользователь'} заинтересован в проекте "${project.title}"`,
            data: { projectId, candidateId: userId },
          },
        });

        this.chatGateway.sendNotification(project.ownerId, notification);

        const unreadCount = await this.prisma.notification.count({
          where: { userId: project.ownerId, isRead: false },
        });
        this.chatGateway.sendUnreadCountUpdate(project.ownerId, unreadCount);
      }
    }

    return { swipe, match: false };
  }

  async swipeCandidate(projectId: string, ownerId: string, candidateId: string, type: SwipeType) {
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, ownerId },
    });

    if (!project) {
      throw new Error('Проект не найден или нет прав');
    }

    const swipe = await this.prisma.swipe.create({
      data: {
        projectId,
        toUserId: candidateId,
        type,
      },
    });

    if (type === 'LIKE' || type === 'SUPERLIKE') {
      const reverseSwipe = await this.prisma.swipe.findFirst({
        where: {
          fromUserId: candidateId,
          projectId,
          type: { in: ['LIKE', 'SUPERLIKE'] },
        },
      });

      if (reverseSwipe) {
        await this.prisma.match.create({
          data: {
            userId: candidateId,
            projectId,
          },
        });

        await this.createMatchInvite(candidateId, projectId);

        return { swipe, match: true };
      }
    }

    return { swipe, match: false };
  }

  async getMyMatches(userId: string) {
    return this.prisma.match.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}

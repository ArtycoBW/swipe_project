import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRatingDto } from './dto/create-rating.dto';

@Injectable()
export class RatingsService {
  constructor(private prisma: PrismaService) {}

  async createOrUpdate(userId: string, dto: CreateRatingDto) {
    if (userId === dto.targetUserId) {
      throw new BadRequestException('Нельзя оценить самого себя');
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { id: dto.targetUserId },
    });

    if (!targetUser) {
      throw new NotFoundException('Пользователь не найден');
    }

    const rating = await this.prisma.rating.upsert({
      where: {
        fromUserId_toUserId_projectId: {
          fromUserId: userId,
          toUserId: dto.targetUserId,
          projectId: (dto.projectId ?? null) as string,
        },
      },
      create: {
        fromUserId: userId,
        toUserId: dto.targetUserId,
        projectId: dto.projectId,
        communication: dto.ratings.communication,
        skills: dto.ratings.skills,
        teamwork: dto.ratings.teamwork,
        reliability: dto.ratings.reliability,
        creativity: dto.ratings.creativity,
        comment: dto.comment,
      },
      update: {
        communication: dto.ratings.communication,
        skills: dto.ratings.skills,
        teamwork: dto.ratings.teamwork,
        reliability: dto.ratings.reliability,
        creativity: dto.ratings.creativity,
        comment: dto.comment,
      },
    });

    return rating;
  }

  async getRatingForMember(
    userId: string,
    targetUserId: string,
    projectId?: string,
  ) {
    return this.prisma.rating.findUnique({
      where: {
        fromUserId_toUserId_projectId: {
          fromUserId: userId,
          toUserId: targetUserId,
          projectId: (projectId ?? null) as string,
        },
      },
    });
  }

  async getMemberStats(targetUserId: string) {
    const ratings = await this.prisma.rating.findMany({
      where: { toUserId: targetUserId },
    });

    if (ratings.length === 0) {
      return { average: 0, count: 0 };
    }

    const totalScores = ratings.map((r) => {
      const categories = [
        r.communication,
        r.skills,
        r.teamwork,
        r.reliability,
        r.creativity,
      ].filter((c) => c > 0);
      return categories.length > 0
        ? categories.reduce((a, b) => a + b, 0) / categories.length
        : 0;
    });

    const average =
      totalScores.reduce((a, b) => a + b, 0) / totalScores.length;

    return {
      average: Math.round(average * 10) / 10,
      count: ratings.length,
    };
  }

  async getMemberDetailedStats(targetUserId: string) {
    const ratings = await this.prisma.rating.findMany({
      where: { toUserId: targetUserId },
    });

    if (ratings.length === 0) {
      return null;
    }

    const categories = {
      communication: 0,
      skills: 0,
      teamwork: 0,
      reliability: 0,
      creativity: 0,
    };

    const categoryCounts = {
      communication: 0,
      skills: 0,
      teamwork: 0,
      reliability: 0,
      creativity: 0,
    };

    for (const rating of ratings) {
      if (rating.communication > 0) {
        categories.communication += rating.communication;
        categoryCounts.communication++;
      }
      if (rating.skills > 0) {
        categories.skills += rating.skills;
        categoryCounts.skills++;
      }
      if (rating.teamwork > 0) {
        categories.teamwork += rating.teamwork;
        categoryCounts.teamwork++;
      }
      if (rating.reliability > 0) {
        categories.reliability += rating.reliability;
        categoryCounts.reliability++;
      }
      if (rating.creativity > 0) {
        categories.creativity += rating.creativity;
        categoryCounts.creativity++;
      }
    }

    const categoryAverages = {
      communication:
        categoryCounts.communication > 0
          ? Math.round(
              (categories.communication / categoryCounts.communication) * 10,
            ) / 10
          : 0,
      skills:
        categoryCounts.skills > 0
          ? Math.round((categories.skills / categoryCounts.skills) * 10) / 10
          : 0,
      teamwork:
        categoryCounts.teamwork > 0
          ? Math.round((categories.teamwork / categoryCounts.teamwork) * 10) /
            10
          : 0,
      reliability:
        categoryCounts.reliability > 0
          ? Math.round(
              (categories.reliability / categoryCounts.reliability) * 10,
            ) / 10
          : 0,
      creativity:
        categoryCounts.creativity > 0
          ? Math.round(
              (categories.creativity / categoryCounts.creativity) * 10,
            ) / 10
          : 0,
    };

    const allValues = Object.values(categoryAverages).filter((v) => v > 0);
    const average =
      allValues.length > 0
        ? Math.round(
            (allValues.reduce((a, b) => a + b, 0) / allValues.length) * 10,
          ) / 10
        : 0;

    return {
      average,
      count: ratings.length,
      categories: categoryAverages,
    };
  }

  async getUserRatings(userId: string) {
    return this.prisma.rating.findMany({
      where: { toUserId: userId },
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

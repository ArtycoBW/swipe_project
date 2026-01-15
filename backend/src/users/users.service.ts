import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

export interface SearchUsersParams {
  query?: string;
  role?: string;
  skills?: string[];
  page?: number;
  limit?: number;
}

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        skills: {
          include: { skill: true },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    return this.prisma.user.update({
      where: { id },
      data: dto,
    });
  }

  async updateSkills(userId: string, skills: { skillId: string; level: number }[]) {
    await this.prisma.userSkill.deleteMany({
      where: { userId },
    });

    await this.prisma.userSkill.createMany({
      data: skills.map((s) => ({
        userId,
        skillId: s.skillId,
        level: s.level,
      })),
    });

    return this.findById(userId);
  }

  async getSkills() {
    return this.prisma.skill.findMany({
      orderBy: { category: 'asc' },
    });
  }

  async search(params: SearchUsersParams) {
    const { query, role, skills, page = 1, limit = 20 } = params;
    const skip = (page - 1) * limit;

    const where: any = {
      isEmailVerified: true,
      name: { not: null },
    };

    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { bio: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (role) {
      where.role = role;
    }

    if (skills && skills.length > 0) {
      where.skills = {
        some: {
          skill: {
            name: { in: skills },
          },
        },
      };
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: {
          skills: {
            include: { skill: true },
          },
          ratingsReceived: {
            select: {
              communication: true,
              skills: true,
              teamwork: true,
              reliability: true,
              creativity: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    const usersWithRating = users.map((user) => {
      const ratings = user.ratingsReceived;
      let averageRating = 0;

      if (ratings.length > 0) {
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
        averageRating =
          Math.round(
            (totalScores.reduce((a, b) => a + b, 0) / totalScores.length) * 10,
          ) / 10;
      }

      const { ratingsReceived, ...userWithoutRatings } = user;
      return {
        ...userWithoutRatings,
        averageRating,
        ratingsCount: ratings.length,
      };
    });

    return {
      data: usersWithRating,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

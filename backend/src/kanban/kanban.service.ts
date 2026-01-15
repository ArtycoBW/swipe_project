import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TaskStatus, TaskPriority } from '@prisma/client';

@Injectable()
export class KanbanService {
  constructor(private prisma: PrismaService) {}

  async getTasksByTeam(teamId: string, userId: string) {
    const member = await this.prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });

    if (!member || member.status !== 'ACCEPTED') {
      throw new ForbiddenException('Нет доступа к задачам');
    }

    return this.prisma.task.findMany({
      where: { teamId },
      include: {
        assignee: true,
        creator: true,
      },
      orderBy: [{ status: 'asc' }, { order: 'asc' }],
    });
  }

  async createTask(
    teamId: string,
    creatorId: string,
    data: {
      title: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      assigneeId?: string;
      dueDate?: Date;
    },
  ) {
    const member = await this.prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId: creatorId,
        },
      },
    });

    if (!member || member.status !== 'ACCEPTED') {
      throw new ForbiddenException('Нет доступа');
    }

    const maxOrder = await this.prisma.task.aggregate({
      where: { teamId, status: data.status || 'TODO' },
      _max: { order: true },
    });

    return this.prisma.task.create({
      data: {
        ...data,
        teamId,
        creatorId,
        order: (maxOrder._max.order || 0) + 1,
      },
      include: {
        assignee: true,
        creator: true,
      },
    });
  }

  async updateTask(
    taskId: string,
    userId: string,
    data: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      assigneeId?: string;
      dueDate?: Date;
      order?: number;
    },
  ) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { team: true },
    });

    if (!task) {
      throw new NotFoundException('Задача не найдена');
    }

    const member = await this.prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: task.teamId,
          userId,
        },
      },
    });

    if (!member || member.status !== 'ACCEPTED') {
      throw new ForbiddenException('Нет доступа');
    }

    return this.prisma.task.update({
      where: { id: taskId },
      data,
      include: {
        assignee: true,
        creator: true,
      },
    });
  }

  async deleteTask(taskId: string, userId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Задача не найдена');
    }

    const member = await this.prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: task.teamId,
          userId,
        },
      },
    });

    if (!member || member.status !== 'ACCEPTED') {
      throw new ForbiddenException('Нет доступа');
    }

    await this.prisma.task.delete({ where: { id: taskId } });
    return { message: 'Задача удалена' };
  }

  async reorderTasks(teamId: string, userId: string, tasks: { id: string; order: number; status: TaskStatus }[]) {
    const member = await this.prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });

    if (!member || member.status !== 'ACCEPTED') {
      throw new ForbiddenException('Нет доступа');
    }

    await Promise.all(
      tasks.map((task) =>
        this.prisma.task.update({
          where: { id: task.id },
          data: { order: task.order, status: task.status },
        }),
      ),
    );

    return this.getTasksByTeam(teamId, userId);
  }
}

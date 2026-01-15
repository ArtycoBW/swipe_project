import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChatGateway } from '../chat/chat.gateway';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationType } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(
    private prisma: PrismaService,
    private chatGateway: ChatGateway,
  ) {}

  async create(dto: CreateNotificationDto) {
    const notification = await this.prisma.notification.create({
      data: {
        type: dto.type,
        title: dto.title,
        message: dto.message,
        userId: dto.userId,
        data: dto.data,
      },
    });

    this.chatGateway.sendToUser(dto.userId, 'notification', notification);

    return notification;
  }

  async findAll(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.notification.count({ where: { userId } }),
    ]);

    return {
      data: notifications,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getUnreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: { userId, isRead: false },
    });
    return { unreadCount: count };
  }

  async markAsRead(userId: string, notificationId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: { id: notificationId, userId },
    });

    if (!notification) {
      throw new NotFoundException('Уведомление не найдено');
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    return { message: 'Все уведомления отмечены как прочитанные' };
  }

  async delete(userId: string, notificationId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: { id: notificationId, userId },
    });

    if (!notification) {
      throw new NotFoundException('Уведомление не найдено');
    }

    await this.prisma.notification.delete({
      where: { id: notificationId },
    });

    return { message: 'Уведомление удалено' };
  }

  async deleteAll(userId: string) {
    await this.prisma.notification.deleteMany({
      where: { userId },
    });

    return { message: 'Все уведомления удалены' };
  }

  async notifyMatch(userId: string, projectTitle: string, projectId: string) {
    return this.create({
      type: NotificationType.MATCH,
      title: 'Новый матч!',
      message: `Проект "${projectTitle}" заинтересовался вами`,
      userId,
      data: { projectId },
    });
  }

  async notifyTeamInvite(
    userId: string,
    projectTitle: string,
    teamId: string,
    fromUserId: string,
  ) {
    return this.create({
      type: NotificationType.TEAM_INVITE,
      title: 'Приглашение в команду',
      message: `Вас пригласили в проект "${projectTitle}"`,
      userId,
      data: { teamId, fromUserId },
    });
  }

  async notifyTeamResponse(
    userId: string,
    userName: string,
    accepted: boolean,
    teamId: string,
  ) {
    return this.create({
      type: NotificationType.TEAM_RESPONSE,
      title: accepted ? 'Приглашение принято' : 'Приглашение отклонено',
      message: `${userName} ${accepted ? 'присоединился к команде' : 'отклонил приглашение'}`,
      userId,
      data: { teamId, accepted },
    });
  }

  async notifyNewMessage(
    userId: string,
    senderName: string,
    chatRoomId: string,
  ) {
    return this.create({
      type: NotificationType.NEW_MESSAGE,
      title: 'Новое сообщение',
      message: `${senderName} отправил вам сообщение`,
      userId,
      data: { chatRoomId },
    });
  }

  async notifyRatingReceived(
    userId: string,
    fromUserName: string,
    fromUserId: string,
  ) {
    return this.create({
      type: NotificationType.RATING_RECEIVED,
      title: 'Получена оценка',
      message: `${fromUserName} оценил вашу работу`,
      userId,
      data: { fromUserId },
    });
  }

  async notifyTaskAssigned(
    userId: string,
    taskTitle: string,
    taskId: string,
    teamId: string,
  ) {
    return this.create({
      type: NotificationType.TASK_ASSIGNED,
      title: 'Назначена задача',
      message: `Вам назначена задача "${taskTitle}"`,
      userId,
      data: { taskId, teamId },
    });
  }
}

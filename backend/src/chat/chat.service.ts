import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async createDirectChat(userId1: string, userId2: string) {
    const existingChat = await this.prisma.chatRoom.findFirst({
      where: {
        isTeamChat: false,
        members: {
          every: {
            userId: { in: [userId1, userId2] },
          },
        },
      },
    });

    if (existingChat) {
      return existingChat;
    }

    return this.prisma.chatRoom.create({
      data: {
        isTeamChat: false,
        members: {
          create: [{ userId: userId1 }, { userId: userId2 }],
        },
      },
      include: {
        members: { include: { user: true } },
      },
    });
  }

  async createTeamChat(teamId: string, initialUserId: string) {
    const existingChat = await this.prisma.chatRoom.findFirst({
      where: { teamId },
    });

    if (existingChat) {
      return existingChat;
    }

    return this.prisma.chatRoom.create({
      data: {
        isTeamChat: true,
        teamId,
        members: {
          create: [{ userId: initialUserId }],
        },
      },
      include: {
        members: { include: { user: true } },
        team: { include: { project: true } },
      },
    });
  }

  async addMemberToTeamChat(teamId: string, userId: string) {
    const chatRoom = await this.prisma.chatRoom.findFirst({
      where: { teamId },
    });

    if (!chatRoom) {
      throw new NotFoundException('Чат команды не найден');
    }

    const existingMember = await this.prisma.chatRoomMember.findUnique({
      where: {
        chatRoomId_userId: {
          chatRoomId: chatRoom.id,
          userId,
        },
      },
    });

    if (existingMember) {
      return chatRoom;
    }

    await this.prisma.chatRoomMember.create({
      data: {
        chatRoomId: chatRoom.id,
        userId,
      },
    });

    return this.prisma.chatRoom.findUnique({
      where: { id: chatRoom.id },
      include: {
        members: { include: { user: true } },
        team: { include: { project: true } },
      },
    });
  }

  async getMyChatRooms(userId: string) {
    return this.prisma.chatRoom.findMany({
      where: {
        members: {
          some: { userId },
        },
      },
      include: {
        members: { include: { user: true } },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
        team: {
          include: { project: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getChatMessages(chatRoomId: string, userId: string, limit = 50, offset = 0) {
    const member = await this.prisma.chatRoomMember.findUnique({
      where: {
        chatRoomId_userId: {
          chatRoomId,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenException('Нет доступа к чату');
    }

    await this.prisma.chatRoomMember.update({
      where: { id: member.id },
      data: { lastReadAt: new Date() },
    });

    return this.prisma.message.findMany({
      where: { chatRoomId },
      include: { sender: true },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  async sendMessage(chatRoomId: string, senderId: string, content: string) {
    const member = await this.prisma.chatRoomMember.findUnique({
      where: {
        chatRoomId_userId: {
          chatRoomId,
          userId: senderId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenException('Нет доступа к чату');
    }

    const message = await this.prisma.message.create({
      data: {
        content,
        chatRoomId,
        senderId,
      },
      include: { sender: true },
    });

    await this.prisma.chatRoom.update({
      where: { id: chatRoomId },
      data: { updatedAt: new Date() },
    });

    return message;
  }

  async getUnreadCount(userId: string) {
    const rooms = await this.prisma.chatRoomMember.findMany({
      where: { userId },
      include: {
        chatRoom: {
          include: {
            messages: {
              where: {
                senderId: { not: userId },
              },
            },
          },
        },
      },
    });

    let total = 0;
    for (const room of rooms) {
      const unread = room.chatRoom.messages.filter(
        (m) => m.createdAt > room.lastReadAt,
      ).length;
      total += unread;
    }

    return { unreadCount: total };
  }
}

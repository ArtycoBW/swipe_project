import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params?: { type?: string; status?: string }) {
    const now = new Date();

    const events = await this.prisma.event.findMany({
      where: {
        ...(params?.type && { type: params.type as any }),
      },
      include: {
        organizer: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        participants: {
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
        },
        _count: {
          select: {
            participants: true,
          },
        },
      },
      orderBy: {
        startDate: 'asc',
      },
    });

    return events;
  }

  async findById(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        organizer: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
                role: true,
              },
            },
          },
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Мероприятие не найдено');
    }

    return event;
  }

  async create(userId: string, dto: CreateEventDto) {
    return this.prisma.event.create({
      data: {
        title: dto.title,
        description: dto.description,
        type: dto.type as any,
        location: dto.location,
        isOnline: dto.isOnline ?? false,
        externalUrl: dto.externalUrl,
        prize: dto.prize,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        maxParticipants: dto.maxParticipants,
        tags: dto.tags || [],
        organizerId: userId,
      },
      include: {
        organizer: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });
  }

  async update(userId: string, eventId: string, dto: UpdateEventDto) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Мероприятие не найдено');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenException('Вы не можете редактировать это мероприятие');
    }

    return this.prisma.event.update({
      where: { id: eventId },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.description && { description: dto.description }),
        ...(dto.type && { type: dto.type as any }),
        ...(dto.location !== undefined && { location: dto.location }),
        ...(dto.isOnline !== undefined && { isOnline: dto.isOnline }),
        ...(dto.externalUrl !== undefined && { externalUrl: dto.externalUrl }),
        ...(dto.prize !== undefined && { prize: dto.prize }),
        ...(dto.startDate && { startDate: new Date(dto.startDate) }),
        ...(dto.endDate && { endDate: new Date(dto.endDate) }),
        ...(dto.maxParticipants !== undefined && {
          maxParticipants: dto.maxParticipants,
        }),
        ...(dto.tags && { tags: dto.tags }),
      },
      include: {
        organizer: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        participants: true,
      },
    });
  }

  async delete(userId: string, eventId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Мероприятие не найдено');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenException('Вы не можете удалить это мероприятие');
    }

    await this.prisma.event.delete({
      where: { id: eventId },
    });

    return { message: 'Мероприятие удалено' };
  }

  async join(userId: string, eventId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        _count: {
          select: { participants: true },
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Мероприятие не найдено');
    }

    if (new Date(event.endDate) < new Date()) {
      throw new BadRequestException('Мероприятие уже завершено');
    }

    if (
      event.maxParticipants &&
      event._count.participants >= event.maxParticipants
    ) {
      throw new BadRequestException('Достигнуто максимальное количество участников');
    }

    const existing = await this.prisma.eventParticipant.findUnique({
      where: {
        eventId_userId: {
          eventId,
          userId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('Вы уже участвуете в этом мероприятии');
    }

    await this.prisma.eventParticipant.create({
      data: {
        eventId,
        userId,
      },
    });

    return { message: 'Вы присоединились к мероприятию' };
  }

  async leave(userId: string, eventId: string) {
    const participant = await this.prisma.eventParticipant.findUnique({
      where: {
        eventId_userId: {
          eventId,
          userId,
        },
      },
    });

    if (!participant) {
      throw new BadRequestException('Вы не участвуете в этом мероприятии');
    }

    await this.prisma.eventParticipant.delete({
      where: {
        eventId_userId: {
          eventId,
          userId,
        },
      },
    });

    return { message: 'Вы покинули мероприятие' };
  }
}

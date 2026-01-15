import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { KanbanService } from './kanban.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { TaskStatus, TaskPriority } from '@prisma/client';

@ApiTags('kanban')
@Controller('kanban')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class KanbanController {
  constructor(private kanbanService: KanbanService) {}

  @Get('team/:teamId')
  @ApiOperation({ summary: 'Получить задачи команды' })
  async getTasksByTeam(
    @Param('teamId') teamId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.kanbanService.getTasksByTeam(teamId, userId);
  }

  @Post('team/:teamId')
  @ApiOperation({ summary: 'Создать задачу' })
  async createTask(
    @Param('teamId') teamId: string,
    @CurrentUser('id') userId: string,
    @Body()
    dto: {
      title: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      assigneeId?: string;
      dueDate?: string;
    },
  ) {
    return this.kanbanService.createTask(teamId, userId, {
      ...dto,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });
  }

  @Put('task/:taskId')
  @ApiOperation({ summary: 'Обновить задачу' })
  async updateTask(
    @Param('taskId') taskId: string,
    @CurrentUser('id') userId: string,
    @Body()
    dto: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      assigneeId?: string;
      dueDate?: string;
      order?: number;
    },
  ) {
    return this.kanbanService.updateTask(taskId, userId, {
      ...dto,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });
  }

  @Delete('task/:taskId')
  @ApiOperation({ summary: 'Удалить задачу' })
  async deleteTask(
    @Param('taskId') taskId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.kanbanService.deleteTask(taskId, userId);
  }

  @Put('team/:teamId/reorder')
  @ApiOperation({ summary: 'Переупорядочить задачи' })
  async reorderTasks(
    @Param('teamId') teamId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: { tasks: { id: string; order: number; status: TaskStatus }[] },
  ) {
    return this.kanbanService.reorderTasks(teamId, userId, dto.tasks);
  }
}

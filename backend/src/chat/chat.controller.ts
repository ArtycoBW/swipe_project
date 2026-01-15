import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('chat')
@Controller('chat')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Get('rooms')
  @ApiOperation({ summary: 'Получить мои чаты' })
  async getMyChatRooms(@CurrentUser('id') userId: string) {
    return this.chatService.getMyChatRooms(userId);
  }

  @Get('rooms/:roomId/messages')
  @ApiOperation({ summary: 'Получить сообщения чата' })
  async getChatMessages(
    @Param('roomId') roomId: string,
    @CurrentUser('id') userId: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.chatService.getChatMessages(roomId, userId, limit || 50, offset || 0);
  }

  @Post('rooms/direct')
  @ApiOperation({ summary: 'Создать личный чат' })
  async createDirectChat(
    @CurrentUser('id') userId: string,
    @Body() dto: { userId: string },
  ) {
    return this.chatService.createDirectChat(userId, dto.userId);
  }

  @Get('unread')
  @ApiOperation({ summary: 'Количество непрочитанных сообщений' })
  async getUnreadCount(@CurrentUser('id') userId: string) {
    return this.chatService.getUnreadCount(userId);
  }
}

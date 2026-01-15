import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TeamsService } from './teams.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('teams')
@Controller('teams')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TeamsController {
  constructor(private teamsService: TeamsService) {}

  @Get('my')
  @ApiOperation({ summary: 'Получить мои команды' })
  async getMyTeams(@CurrentUser('id') userId: string) {
    return this.teamsService.getMyTeams(userId);
  }

  @Get('invites')
  @ApiOperation({ summary: 'Получить мои приглашения' })
  async getMyInvites(@CurrentUser('id') userId: string) {
    return this.teamsService.getMyInvites(userId);
  }

  @Get('project/:projectId')
  @ApiOperation({ summary: 'Получить команду проекта' })
  async getTeamByProject(@Param('projectId') projectId: string) {
    return this.teamsService.getTeamByProject(projectId);
  }

  @Post('project/:projectId/members')
  @ApiOperation({ summary: 'Добавить участника в команду' })
  async addMember(
    @Param('projectId') projectId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: { userId: string; role: string },
  ) {
    return this.teamsService.addMember(projectId, dto.userId, userId, dto.role);
  }

  @Post(':inviteId/respond')
  @ApiOperation({ summary: 'Ответить на приглашение' })
  async respondToInvite(
    @Param('inviteId') inviteId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: { accept: boolean },
  ) {
    return this.teamsService.respondToInvite(inviteId, userId, dto.accept);
  }

  @Delete('project/:projectId/members/:memberId')
  @ApiOperation({ summary: 'Удалить участника из команды' })
  async removeMember(
    @Param('projectId') projectId: string,
    @Param('memberId') memberId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.teamsService.removeMember(projectId, memberId, userId);
  }
}

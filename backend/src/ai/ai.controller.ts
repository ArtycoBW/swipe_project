import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('ai')
@Controller('ai')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AiController {
  constructor(private aiService: AiService) {}

  @Get('team/:teamId/analyze')
  @ApiOperation({ summary: 'Анализ баланса команды' })
  async analyzeTeamBalance(@Param('teamId') teamId: string) {
    return this.aiService.analyzeTeamBalance(teamId);
  }

  @Get('project/:projectId/predict')
  @ApiOperation({ summary: 'Предсказание успеха проекта' })
  async predictProjectSuccess(@Param('projectId') projectId: string) {
    return this.aiService.predictProjectSuccess(projectId);
  }

  @Get('project/:projectId/suggest')
  @ApiOperation({ summary: 'Рекомендации по участникам' })
  async suggestTeamMembers(@Param('projectId') projectId: string) {
    return this.aiService.suggestTeamMembers(projectId);
  }
}

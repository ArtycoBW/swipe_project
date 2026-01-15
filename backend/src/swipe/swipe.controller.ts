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
import { SwipeService } from './swipe.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { SwipeType } from '@prisma/client';

@ApiTags('swipe')
@Controller('swipe')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SwipeController {
  constructor(private swipeService: SwipeService) {}

  @Get('projects')
  @ApiOperation({ summary: 'Получить проекты для свайпа' })
  async getProjectsForSwipe(
    @CurrentUser('id') userId: string,
    @Query('limit') limit?: number,
  ) {
    return this.swipeService.getProjectsForSwipe(userId, limit || 10);
  }

  @Get('candidates/:projectId')
  @ApiOperation({ summary: 'Получить кандидатов для проекта' })
  async getCandidatesForProject(
    @Param('projectId') projectId: string,
    @CurrentUser('id') userId: string,
    @Query('limit') limit?: number,
  ) {
    return this.swipeService.getCandidatesForProject(projectId, userId, limit || 10);
  }

  @Post('project')
  @ApiOperation({ summary: 'Свайп по проекту' })
  async swipeProject(
    @CurrentUser('id') userId: string,
    @Body() dto: { projectId: string; type: SwipeType },
  ) {
    return this.swipeService.swipeProject(userId, dto.projectId, dto.type);
  }

  @Post('candidate')
  @ApiOperation({ summary: 'Свайп по кандидату (от проекта)' })
  async swipeCandidate(
    @CurrentUser('id') userId: string,
    @Body() dto: { projectId: string; candidateId: string; type: SwipeType },
  ) {
    return this.swipeService.swipeCandidate(dto.projectId, userId, dto.candidateId, dto.type);
  }

  @Get('matches')
  @ApiOperation({ summary: 'Получить мои матчи' })
  async getMyMatches(@CurrentUser('id') userId: string) {
    return this.swipeService.getMyMatches(userId);
  }
}

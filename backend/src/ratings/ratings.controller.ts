import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';

@ApiTags('Ratings')
@Controller('ratings')
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать или обновить оценку участника' })
  create(@Request() req: any, @Body() dto: CreateRatingDto) {
    return this.ratingsService.createOrUpdate(req.user.id, dto);
  }

  @Get('member/:userId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить свою оценку участника' })
  @ApiQuery({ name: 'projectId', required: false })
  getRatingForMember(
    @Request() req: any,
    @Param('userId') userId: string,
    @Query('projectId') projectId?: string,
  ) {
    return this.ratingsService.getRatingForMember(req.user.id, userId, projectId);
  }

  @Get('member/:userId/stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить статистику рейтинга участника' })
  getMemberStats(@Param('userId') userId: string) {
    return this.ratingsService.getMemberStats(userId);
  }

  @Get('member/:userId/detailed')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить детальную статистику рейтинга участника' })
  getMemberDetailedStats(@Param('userId') userId: string) {
    return this.ratingsService.getMemberDetailedStats(userId);
  }

  @Get('user/:userId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить все оценки пользователя' })
  getUserRatings(@Param('userId') userId: string) {
    return this.ratingsService.getUserRatings(userId);
  }
}

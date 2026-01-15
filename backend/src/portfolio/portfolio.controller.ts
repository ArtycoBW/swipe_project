import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PortfolioService } from './portfolio.service';
import { CreatePortfolioProjectDto } from './dto/create-portfolio-project.dto';
import { UpdatePortfolioProjectDto } from './dto/update-portfolio-project.dto';

@ApiTags('Portfolio')
@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Get(':userId')
  @ApiOperation({ summary: 'Получить портфолио пользователя' })
  @ApiQuery({ name: 'limit', required: false })
  getUserPortfolio(
    @Param('userId') userId: string,
    @Query('limit') limit?: string,
  ) {
    return this.portfolioService.getUserPortfolio(
      userId,
      limit ? parseInt(limit, 10) : undefined,
    );
  }

  @Get('project/:projectId')
  @ApiOperation({ summary: 'Получить проект портфолио по ID' })
  getProjectById(@Param('projectId') projectId: string) {
    return this.portfolioService.getProjectById(projectId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Добавить проект в портфолио' })
  create(@Request() req: any, @Body() dto: CreatePortfolioProjectDto) {
    return this.portfolioService.create(req.user.id, dto);
  }

  @Put(':projectId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить проект в портфолио' })
  update(
    @Request() req: any,
    @Param('projectId') projectId: string,
    @Body() dto: UpdatePortfolioProjectDto,
  ) {
    return this.portfolioService.update(req.user.id, projectId, dto);
  }

  @Delete(':projectId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить проект из портфолио' })
  delete(@Request() req: any, @Param('projectId') projectId: string) {
    return this.portfolioService.delete(req.user.id, projectId);
  }
}

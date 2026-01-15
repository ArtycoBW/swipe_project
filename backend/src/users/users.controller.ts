import {
  Controller,
  Get,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UpdateUserDto, UpdateSkillsDto } from './dto/update-user.dto';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить текущего пользователя' })
  async getMe(@CurrentUser('id') userId: string) {
    return this.usersService.findById(userId);
  }

  @Put('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить профиль' })
  async updateMe(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(userId, dto);
  }

  @Put('me/skills')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить навыки' })
  async updateSkills(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateSkillsDto,
  ) {
    return this.usersService.updateSkills(userId, dto.skills);
  }

  @Get('skills')
  @ApiOperation({ summary: 'Получить список всех навыков' })
  async getSkills() {
    return this.usersService.getSkills();
  }

  @Get('search')
  @ApiOperation({ summary: 'Поиск пользователей' })
  @ApiQuery({ name: 'query', required: false, description: 'Поиск по имени или био' })
  @ApiQuery({ name: 'role', required: false, description: 'Фильтр по роли' })
  @ApiQuery({ name: 'skills', required: false, description: 'Фильтр по навыкам (через запятую)' })
  @ApiQuery({ name: 'page', required: false, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', required: false, description: 'Количество на странице' })
  async search(
    @Query('query') query?: string,
    @Query('role') role?: string,
    @Query('skills') skills?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.usersService.search({
      query,
      role,
      skills: skills ? skills.split(',').map((s) => s.trim()) : undefined,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить пользователя по ID' })
  async getUser(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}

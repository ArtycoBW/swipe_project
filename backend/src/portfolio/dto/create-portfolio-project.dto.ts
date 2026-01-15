import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsOptional,
  IsArray,
  IsInt,
  IsUrl,
  Min,
} from 'class-validator';

export class CreatePortfolioProjectDto {
  @ApiProperty({ example: 'E-commerce Platform' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Разработал полнофункциональную платформу e-commerce' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ example: 'https://example.com/image.jpg' })
  @IsOptional()
  @IsUrl()
  image?: string;

  @ApiProperty({ example: 'Lead Developer' })
  @IsString()
  @IsNotEmpty()
  role: string;

  @ApiProperty({ example: '2024-01-15' })
  @IsDateString()
  completedAt: string;

  @ApiPropertyOptional({ example: 'https://github.com/user/project' })
  @IsOptional()
  @IsUrl()
  githubUrl?: string;

  @ApiPropertyOptional({ example: 'https://demo.example.com' })
  @IsOptional()
  @IsUrl()
  demoUrl?: string;

  @ApiPropertyOptional({ example: 'https://project.com' })
  @IsOptional()
  @IsUrl()
  otherUrl?: string;

  @ApiPropertyOptional({ example: ['React', 'Node.js', 'PostgreSQL'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ example: ['Увеличил конверсию на 30%', '10k+ пользователей'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  teamSize?: number;
}

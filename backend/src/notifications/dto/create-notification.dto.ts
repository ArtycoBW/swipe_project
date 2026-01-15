import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum, IsObject } from 'class-validator';
import { NotificationType } from '@prisma/client';

export class CreateNotificationDto {
  @ApiProperty({ enum: NotificationType })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty({ example: 'Новый матч!' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Проект "AI Startup" заинтересовался вами' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ example: 'user-id-here' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiPropertyOptional({ example: { projectId: 'xxx', fromUserId: 'yyy' } })
  @IsOptional()
  @IsObject()
  data?: Record<string, any>;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsOptional,
  IsBoolean,
  IsInt,
  IsArray,
  IsEnum,
  IsUrl,
  Min,
} from 'class-validator';

export enum EventType {
  HACKATHON = 'HACKATHON',
  MEETUP = 'MEETUP',
  WORKSHOP = 'WORKSHOP',
  CONFERENCE = 'CONFERENCE',
  COMPETITION = 'COMPETITION',
}

export class CreateEventDto {
  @ApiProperty({ example: 'Хакатон 2024' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Главный хакатон года для разработчиков' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ enum: EventType, example: EventType.HACKATHON })
  @IsEnum(EventType)
  type: EventType;

  @ApiPropertyOptional({ example: 'Москва, Технопарк' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isOnline?: boolean;

  @ApiPropertyOptional({ example: 'https://hackathon.ru' })
  @IsOptional()
  @IsUrl()
  externalUrl?: string;

  @ApiPropertyOptional({ example: '1 000 000 ₽' })
  @IsOptional()
  @IsString()
  prize?: string;

  @ApiProperty({ example: '2024-06-01T10:00:00Z' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2024-06-03T18:00:00Z' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ example: 100 })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxParticipants?: number;

  @ApiPropertyOptional({ example: ['AI', 'Web3', 'Fintech'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

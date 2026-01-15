import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  Max,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';

class RatingsDto {
  @ApiProperty({ example: 4, minimum: 0, maximum: 5 })
  @IsInt()
  @Min(0)
  @Max(5)
  communication: number;

  @ApiProperty({ example: 5, minimum: 0, maximum: 5 })
  @IsInt()
  @Min(0)
  @Max(5)
  skills: number;

  @ApiProperty({ example: 4, minimum: 0, maximum: 5 })
  @IsInt()
  @Min(0)
  @Max(5)
  teamwork: number;

  @ApiProperty({ example: 5, minimum: 0, maximum: 5 })
  @IsInt()
  @Min(0)
  @Max(5)
  reliability: number;

  @ApiProperty({ example: 3, minimum: 0, maximum: 5 })
  @IsInt()
  @Min(0)
  @Max(5)
  creativity: number;
}

export class CreateRatingDto {
  @ApiProperty({ example: 'user-id-here' })
  @IsString()
  @IsNotEmpty()
  targetUserId: string;

  @ApiPropertyOptional({ example: 'project-id-here' })
  @IsOptional()
  @IsString()
  projectId?: string;

  @ApiProperty({ type: RatingsDto })
  @IsObject()
  @ValidateNested()
  @Type(() => RatingsDto)
  ratings: RatingsDto;

  @ApiPropertyOptional({ example: 'Отличный командный игрок!' })
  @IsOptional()
  @IsString()
  comment?: string;
}

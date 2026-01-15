import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, Length, MinLength, IsOptional, IsEnum } from 'class-validator';
import { UserRole } from '@prisma/client';

export class RegisterRequestCodeDto {
  @ApiProperty({ example: 'user@example.com', description: 'Email для регистрации' })
  @IsEmail({}, { message: 'Некорректный email' })
  email: string;
}

export class RegisterVerifyCodeDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail({}, { message: 'Некорректный email' })
  email: string;

  @ApiProperty({ example: '123456', description: '6-значный код' })
  @IsString()
  @Length(6, 6, { message: 'Код должен содержать 6 цифр' })
  code: string;
}

export class RegisterCompleteDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail({}, { message: 'Некорректный email' })
  email: string;

  @ApiProperty({ example: 'MyPassword123', description: 'Пароль (минимум 6 символов)' })
  @IsString()
  @MinLength(6, { message: 'Пароль должен быть минимум 6 символов' })
  password: string;

  @ApiProperty({ example: 'Иван Иванов' })
  @IsString()
  @MinLength(2, { message: 'Имя должно быть минимум 2 символа' })
  name: string;

  @ApiPropertyOptional({ enum: UserRole })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}

export class LoginRequestCodeDto {
  @ApiProperty({ example: 'user@example.com', description: 'Email для входа' })
  @IsEmail({}, { message: 'Некорректный email' })
  email: string;
}

export class LoginVerifyCodeDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail({}, { message: 'Некорректный email' })
  email: string;

  @ApiProperty({ example: '123456', description: '6-значный код' })
  @IsString()
  @Length(6, 6, { message: 'Код должен содержать 6 цифр' })
  code: string;
}

export class LoginWithPasswordDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail({}, { message: 'Некорректный email' })
  email: string;

  @ApiProperty({ example: 'MyPassword123' })
  @IsString()
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Refresh токен' })
  @IsString()
  refreshToken: string;
}

export class AuthResponseDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  refreshToken: string;

  @ApiProperty()
  user: {
    id: string;
    email: string;
    name: string | null;
    isEmailVerified: boolean;
  };
}

export class MessageResponseDto {
  @ApiProperty()
  message: string;
}

export class VerifyResponseDto {
  @ApiProperty()
  message: string;

  @ApiProperty()
  verified: boolean;

  @ApiProperty()
  email: string;
}

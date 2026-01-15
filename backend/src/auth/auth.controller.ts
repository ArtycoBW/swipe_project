import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import {
  RegisterRequestCodeDto,
  RegisterVerifyCodeDto,
  RegisterCompleteDto,
  LoginRequestCodeDto,
  LoginVerifyCodeDto,
  LoginWithPasswordDto,
  RefreshTokenDto,
  AuthResponseDto,
  MessageResponseDto,
  VerifyResponseDto,
} from './dto/auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register/request-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Шаг 1: Запросить код для регистрации' })
  @ApiResponse({ status: 200, type: MessageResponseDto })
  async registerRequestCode(@Body() dto: RegisterRequestCodeDto) {
    return this.authService.registerRequestCode(dto);
  }

  @Post('register/verify-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Шаг 2: Подтвердить email при регистрации' })
  @ApiResponse({ status: 200, type: VerifyResponseDto })
  async registerVerifyCode(@Body() dto: RegisterVerifyCodeDto) {
    return this.authService.registerVerifyCode(dto);
  }

  @Post('register/complete')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Шаг 3: Завершить регистрацию с паролем и данными' })
  @ApiResponse({ status: 201, type: AuthResponseDto })
  async registerComplete(@Body() dto: RegisterCompleteDto) {
    return this.authService.registerComplete(dto);
  }

  @Post('login/request-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Шаг 1: Запросить код для входа' })
  @ApiResponse({ status: 200, type: MessageResponseDto })
  async loginRequestCode(@Body() dto: LoginRequestCodeDto) {
    return this.authService.loginRequestCode(dto);
  }

  @Post('login/verify-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Шаг 2: Подтвердить email при входе' })
  @ApiResponse({ status: 200, type: VerifyResponseDto })
  async loginVerifyCode(@Body() dto: LoginVerifyCodeDto) {
    return this.authService.loginVerifyCode(dto);
  }

  @Post('login/password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Шаг 3: Войти с паролем' })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  async loginWithPassword(@Body() dto: LoginWithPasswordDto) {
    return this.authService.loginWithPassword(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Обновить токены' })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  async refreshTokens(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshTokens(dto);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Выйти из системы' })
  @ApiResponse({ status: 200, type: MessageResponseDto })
  async logout(@CurrentUser('id') userId: string) {
    return this.authService.logout(userId);
  }
}

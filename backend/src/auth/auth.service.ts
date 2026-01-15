import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import {
  RegisterRequestCodeDto,
  RegisterVerifyCodeDto,
  RegisterCompleteDto,
  LoginRequestCodeDto,
  LoginVerifyCodeDto,
  LoginWithPasswordDto,
  RefreshTokenDto,
} from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}

  async registerRequestCode(dto: RegisterRequestCodeDto) {
    const { email } = dto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser && existingUser.password) {
      throw new ConflictException('Пользователь с таким email уже зарегистрирован');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await this.prisma.verificationCode.deleteMany({
      where: {
        email,
        used: false,
        type: 'REGISTER',
      },
    });

    await this.prisma.verificationCode.create({
      data: {
        email,
        code,
        type: 'REGISTER',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    const sent = await this.mailService.sendVerificationCode(email, code);

    if (!sent) {
      throw new BadRequestException('Не удалось отправить код на email');
    }

    return { message: 'Код отправлен на email' };
  }

  async registerVerifyCode(dto: RegisterVerifyCodeDto) {
    const { email, code } = dto;

    const verificationCode = await this.prisma.verificationCode.findFirst({
      where: {
        email,
        code,
        type: 'REGISTER',
        used: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!verificationCode) {
      throw new UnauthorizedException('Неверный или истекший код');
    }

    await this.prisma.verificationCode.update({
      where: { id: verificationCode.id },
      data: { used: true },
    });

    let user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          isEmailVerified: true,
        },
      });
    } else {
      user = await this.prisma.user.update({
        where: { email },
        data: { isEmailVerified: true },
      });
    }

    return {
      message: 'Email подтвержден',
      verified: true,
      email,
    };
  }

  async registerComplete(dto: RegisterCompleteDto) {
    const { email, password, name, role } = dto;

    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new BadRequestException('Сначала подтвердите email');
    }

    if (!user.isEmailVerified) {
      throw new BadRequestException('Email не подтвержден');
    }

    if (user.password) {
      throw new ConflictException('Пользователь уже зарегистрирован');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const updatedUser = await this.prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        name,
        role: role || 'DEVELOPER',
      },
    });

    const tokens = await this.generateTokens(updatedUser.id, updatedUser.email);

    return {
      ...tokens,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        isEmailVerified: updatedUser.isEmailVerified,
      },
    };
  }

  async loginRequestCode(dto: LoginRequestCodeDto) {
    const { email } = dto;

    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !user.password) {
      throw new BadRequestException('Пользователь не найден. Сначала зарегистрируйтесь');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await this.prisma.verificationCode.deleteMany({
      where: {
        email,
        used: false,
        type: 'LOGIN',
      },
    });

    await this.prisma.verificationCode.create({
      data: {
        email,
        code,
        type: 'LOGIN',
        userId: user.id,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    const sent = await this.mailService.sendVerificationCode(email, code);

    if (!sent) {
      throw new BadRequestException('Не удалось отправить код на email');
    }

    return { message: 'Код отправлен на email' };
  }

  async loginVerifyCode(dto: LoginVerifyCodeDto) {
    const { email, code } = dto;

    const verificationCode = await this.prisma.verificationCode.findFirst({
      where: {
        email,
        code,
        type: 'LOGIN',
        used: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!verificationCode) {
      throw new UnauthorizedException('Неверный или истекший код');
    }

    await this.prisma.verificationCode.update({
      where: { id: verificationCode.id },
      data: { used: true },
    });

    return {
      message: 'Код подтвержден',
      verified: true,
      email,
    };
  }

  async loginWithPassword(dto: LoginWithPasswordDto) {
    const { email, password } = dto;

    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !user.password) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    const tokens = await this.generateTokens(user.id, user.email);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }

  async refreshTokens(dto: RefreshTokenDto) {
    const { refreshToken } = dto;

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Невалидный refresh токен');
    }

    await this.prisma.refreshToken.delete({
      where: { id: storedToken.id },
    });

    const tokens = await this.generateTokens(
      storedToken.user.id,
      storedToken.user.email,
    );

    return {
      ...tokens,
      user: {
        id: storedToken.user.id,
        email: storedToken.user.email,
        name: storedToken.user.name,
        isEmailVerified: storedToken.user.isEmailVerified,
      },
    };
  }

  async logout(userId: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });

    return { message: 'Выход выполнен' };
  }

  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: '30m',
    });

    const refreshToken = randomBytes(64).toString('hex');

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId,
        expiresAt,
      },
    });

    return { accessToken, refreshToken };
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('Пользователь не найден');
    }

    return user;
  }
}

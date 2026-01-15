import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: Transporter;
  private readonly logger = new Logger(MailService.name);

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get('SMTP_PORT'),
      secure: false,
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASSWORD'),
      },
    });
  }

  async sendVerificationCode(email: string, code: string): Promise<boolean> {
    const smtpHost = this.configService.get('SMTP_HOST');

    if (!smtpHost) {
      this.logger.warn(`SMTP not configured. Verification code for ${email}: ${code}`);
      return true;
    }

    try {
      await this.transporter.sendMail({
        from: this.configService.get('SMTP_FROM'),
        to: email,
        subject: 'Код подтверждения - SwipeProject',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #6366f1;">SwipeProject</h1>
            <h2>Ваш код подтверждения</h2>
            <p style="font-size: 32px; font-weight: bold; color: #6366f1; letter-spacing: 4px;">
              ${code}
            </p>
            <p>Код действителен в течение 10 минут.</p>
            <p style="color: #666; font-size: 14px;">
              Если вы не запрашивали этот код, просто проигнорируйте это письмо.
            </p>
          </div>
        `,
      });

      this.logger.log(`Verification code sent to ${email}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${email}`, error);
      this.logger.warn(`Fallback: Verification code for ${email}: ${code}`);
      return true;
    }
  }
}

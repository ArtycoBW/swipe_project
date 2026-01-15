import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MailModule } from './mail/mail.module';
import { ProjectsModule } from './projects/projects.module';
import { TeamsModule } from './teams/teams.module';
import { SwipeModule } from './swipe/swipe.module';
import { ChatModule } from './chat/chat.module';
import { KanbanModule } from './kanban/kanban.module';
import { AiModule } from './ai/ai.module';
import { EventsModule } from './events/events.module';
import { RatingsModule } from './ratings/ratings.module';
import { PortfolioModule } from './portfolio/portfolio.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    MailModule,
    AuthModule,
    UsersModule,
    ProjectsModule,
    TeamsModule,
    SwipeModule,
    ChatModule,
    KanbanModule,
    AiModule,
    EventsModule,
    RatingsModule,
    PortfolioModule,
    NotificationsModule,
  ],
})
export class AppModule {}

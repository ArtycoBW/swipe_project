import { Module } from '@nestjs/common';
import { SwipeService } from './swipe.service';
import { SwipeController } from './swipe.controller';
import { TeamsModule } from '../teams/teams.module';
import { ChatModule } from '../chat/chat.module';

@Module({
  imports: [TeamsModule, ChatModule],
  controllers: [SwipeController],
  providers: [SwipeService],
  exports: [SwipeService],
})
export class SwipeModule {}

import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CoreModule } from './core/core.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { AiModule } from './ai/ai.module';
import { ConversationModule } from './conversation/conversation.module';
import { PlansModule } from './plans/plans.module';
import { RolesGuard } from './guard';
import { RateLimitGuard } from './core/rate-limit/rate-limit.guard';

@Module({
  imports: [CoreModule, UsersModule, AuthModule, AiModule, ConversationModule, PlansModule],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: RolesGuard
    },
    // {
    //   provide: APP_GUARD,
    //   useClass: RateLimitGuard
    // }
  ],
})
export class AppModule { }

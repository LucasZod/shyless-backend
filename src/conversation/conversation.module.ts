import { Module } from '@nestjs/common';
import { ConversationController } from './conversation.controller';
import { ConversationService } from './conversation.service';
import { PromptBuilderService } from './services/prompt-builder.service';
import { AnalyticsStorageService } from './services/analytics-storage.service';
import { CoreModule } from 'src/core/core.module';
import { AiModule } from 'src/ai/ai.module';

@Module({
  imports: [CoreModule, AiModule],
  controllers: [ConversationController],
  providers: [ConversationService, PromptBuilderService, AnalyticsStorageService],
  exports: [ConversationService]
})
export class ConversationModule {}

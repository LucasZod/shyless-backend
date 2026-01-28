import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { AiService } from 'src/ai/ai.service';
import { RealtimeService } from 'src/core/firebase/realtime.service';
import { PromptBuilderService } from './services/prompt-builder.service';
import { StartConversationDto, SendMessageDto, EndConversationDto } from './dtos/conversation.dto';
import { startConversation } from './use-cases/start-conversation';
import { sendMessage } from './use-cases/send-message';
import { streamMessage } from './use-cases/stream-message';
import { endConversation } from './use-cases/end-conversation';
import { getConversation } from './use-cases/get-conversation';
import { listConversations } from './use-cases/list-conversations';
import { analyzeConversation } from './use-cases/analyze-conversation';
import { getUserAnalytics } from './use-cases/get-user-analytics';
import { ConversationStatus } from '@prisma/client';

@Injectable()
export class ConversationService {
    constructor(
        private prisma: PrismaService,
        private aiService: AiService,
        private realtimeService: RealtimeService,
        private promptBuilder: PromptBuilderService
    ) { }

    start(userId: string, data: StartConversationDto) {
        return startConversation(userId, data, this.prisma);
    }

    sendMessage(conversationId: string, userId: string, data: SendMessageDto) {
        return sendMessage(conversationId, userId, data, this.prisma, this.aiService, this.promptBuilder);
    }

    streamMessage(conversationId: string, userId: string, data: SendMessageDto) {
        return streamMessage(conversationId, userId, data, this.prisma, this.aiService, this.realtimeService, this.promptBuilder);
    }

    end(conversationId: string, userId: string, data: EndConversationDto) {
        return endConversation(conversationId, userId, data, this.prisma);
    }

    findOne(conversationId: string, userId: string) {
        return getConversation(conversationId, userId, this.prisma);
    }

    findAll(userId: string, filters?: { status?: ConversationStatus; limit?: number; offset?: number }) {
        return listConversations(userId, this.prisma, filters);
    }

    analyzeConversation(conversationId: string, userId: string) {
        return analyzeConversation(conversationId, userId, this.prisma);
    }

    getUserAnalytics(userId: string) {
        return getUserAnalytics(userId, this.prisma);
    }
}

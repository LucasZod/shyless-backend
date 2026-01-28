import { Body, Controller, Delete, Get, Param, Post, Put, Query, Request } from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { StartConversationDto, SendMessageDto, EndConversationDto } from './dtos/conversation.dto';
import { ConversationStatus } from '@prisma/client';
import { RateLimit } from 'src/core/rate-limit/rate-limit.decorator';

@Controller('conversations')
export class ConversationController {
    constructor(private conversationService: ConversationService) { }

    @Post()
    @RateLimit('conversation')
    startConversation(@Request() req: any, @Body() data: StartConversationDto) {
        const userId = req.user.id;
        return this.conversationService.start(userId, data);
    }

    @Post(':id/messages')
    @RateLimit('message')
    sendMessage(
        @Request() req: any,
        @Param('id') conversationId: string,
        @Body() data: SendMessageDto,
        @Query('stream') stream?: string
    ) {
        const userId = req.user.id;
        const isStream = stream?.toLowerCase() === 'true';
        if (isStream) return this.conversationService.streamMessage(conversationId, userId, data);
        return this.conversationService.sendMessage(conversationId, userId, data);
    }

    @Put(':id/end')
    endConversation(
        @Request() req: any,
        @Param('id') conversationId: string,
        @Body() data: EndConversationDto
    ) {
        const userId = req.user.id;
        return this.conversationService.end(conversationId, userId, data);
    }

    @Get(':id')
    getConversation(@Request() req: any, @Param('id') conversationId: string) {
        const userId = req.user.id;
        return this.conversationService.findOne(conversationId, userId);
    }

    @Get()
    listConversations(
        @Request() req: any,
        @Query('status') status?: ConversationStatus,
        @Query('limit') limit?: string,
        @Query('offset') offset?: string
    ) {
        const userId = req.user.id;
        return this.conversationService.findAll(userId, {
            status,
            limit: limit ? parseInt(limit, 10) : undefined,
            offset: offset ? parseInt(offset, 10) : undefined
        });
    }

    @Get('analytics')
    getUserAnalytics(@Request() req: any) {
        const userId = req.user.id;
        return this.conversationService.getUserAnalytics(userId);
    }

    @Get(':id/analysis')
    getConversationAnalysis(@Request() req: any, @Param('id') conversationId: string) {
        const userId = req.user.id;
        return this.conversationService.analyzeConversation(conversationId, userId);
    }
}

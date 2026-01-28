import { PrismaService } from "src/core/database/prisma.service";
import { SendMessageDto, MessageDto } from "../dtos/conversation.dto";
import { CustomException } from "src/core/exception/exception";
import { AiService } from "src/ai/ai.service";
import { Prisma } from "@prisma/client";
import { parseMessages } from "src/helpers/parse-message";
import { PromptBuilderService } from "../services/prompt-builder.service";

export const sendMessage = async (
    conversationId: string,
    userId: string,
    data: SendMessageDto,
    prisma: PrismaService,
    aiService: AiService,
    promptBuilder?: PromptBuilderService
) => {

    const conversation = await prisma.conversation.findFirst({
        where: {
            id: conversationId,
            userId,
            deletedAt: null
        }
    });

    if (!conversation) {
        throw new CustomException('Conversation not found', 404);
    }

    if (conversation.status !== 'ACTIVE') {
        throw new CustomException('Conversation is not active', 400);
    }


    const messages: MessageDto[] = parseMessages(conversation.messages);


    const userMessage: MessageDto = {
        role: data.role || 'user',
        content: data.content,
        timestamp: new Date()
    };
    messages.push(userMessage);


    let aiMessages = messages.map(msg => ({
        role: msg.role,
        content: msg.content
    }));


    if (promptBuilder && messages.length <= 2) {
        const metadata = conversation.metadata as any;
        const systemPrompt = promptBuilder.buildSystemPrompt(conversation.mode, metadata);

        aiMessages = [
            { role: 'system', content: systemPrompt },
            ...aiMessages
        ];
    }


    const aiResponse = await aiService.chat({
        messages: aiMessages,
        model: 'gpt-4o-mini',
        temperature: 0.7
    });


    const assistantMessage: MessageDto = {
        role: 'assistant',
        content: aiResponse.content,
        timestamp: new Date()
    };
    messages.push(assistantMessage);


    const updatedConversation = await prisma.conversation.update({
        where: { id: conversationId },
        data: {
            messages: JSON.parse(JSON.stringify(messages)),
            updatedAt: new Date()
        }
    });

    return {
        conversation: updatedConversation,
        userMessage,
        assistantMessage,
        usage: aiResponse.usage
    };
};

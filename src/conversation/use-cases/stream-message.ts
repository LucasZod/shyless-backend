import { PrismaService } from "src/core/database/prisma.service";
import { SendMessageDto, MessageDto } from "../dtos/conversation.dto";
import { CustomException } from "src/core/exception/exception";
import { AiService } from "src/ai/ai.service";
import { RealtimeService } from "src/core/firebase/realtime.service";
import { parseMessages } from "src/helpers/parse-message";
import { StreamChunk } from "../dtos/streaming.dto";
import { PromptBuilderService } from "../services/prompt-builder.service";

export const streamMessage = async (
    conversationId: string,
    userId: string,
    data: SendMessageDto,
    prisma: PrismaService,
    aiService: AiService,
    realtimeService: RealtimeService,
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


    const streamPath = `streams/${userId}/${conversationId}`;

    try {

        await realtimeService.set(`${streamPath}/status`, {
            type: 'start',
            timestamp: new Date().toISOString(),
            conversationId
        });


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

        let fullContent = '';
        let tokenCount = 0;
        let tokenBuffer = '';
        let lastPushTime = Date.now();
        const BATCH_INTERVAL_MS = 50;


        const aiResponse = await aiService.chat({
            messages: aiMessages,
            model: 'gpt-4o-mini',
            temperature: 0.7,
            stream: true,
            onToken: (token: string) => {
                fullContent += token;
                tokenBuffer += token;
                tokenCount++;


                const now = Date.now();
                const shouldFlush = (now - lastPushTime) >= BATCH_INTERVAL_MS || tokenBuffer.length >= 10;

                if (shouldFlush) {
                    const batchToSend = tokenBuffer;
                    const indexToSend = tokenCount;
                    tokenBuffer = '';
                    lastPushTime = now;


                    realtimeService.push(`${streamPath}/tokens`, {
                        content: batchToSend,
                        index: indexToSend,
                        timestamp: new Date().toISOString()
                    }).catch(error => {
                        console.error('Error pushing token to Firebase:', error);
                    });
                }
            }
        });


        if (tokenBuffer.length > 0) {
            realtimeService.push(`${streamPath}/tokens`, {
                content: tokenBuffer,
                index: tokenCount,
                timestamp: new Date().toISOString()
            }).catch(error => {
                console.error('Error pushing final token batch to Firebase:', error);
            });
        }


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


        await realtimeService.set(`${streamPath}/status`, {
            type: 'end',
            timestamp: new Date().toISOString(),
            conversationId,
            totalTokens: tokenCount,
            usage: aiResponse.usage
        });


        setTimeout(() => {
            removeStreamData().catch(error => {
                console.error('Error cleaning up stream data:', error);
            });
        }, 5 * 60 * 1000);

        async function removeStreamData(): Promise<void> {
            try {
                await realtimeService.remove(streamPath);
            } catch (error) {
                throw new Error(`Failed to remove stream data at path ${streamPath}: ${error.message}`);
            }
        }

        return {
            conversation: updatedConversation,
            userMessage,
            assistantMessage,
            usage: aiResponse.usage,
            streamPath
        };

    } catch (error: any) {

        await realtimeService.set(`${streamPath}/status`, {
            type: 'error',
            timestamp: new Date().toISOString(),
            error: error.message || 'Unknown error'
        });

        throw error;
    }
};

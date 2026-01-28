import { PrismaService } from "src/core/database/prisma.service";
import { CustomException } from "src/core/exception/exception";
import { ConversationAnalysis } from "../dtos/analytics.dto";
import { parseMessages } from "src/helpers/parse-message";

export const analyzeConversation = async (
    conversationId: string,
    userId: string,
    prisma: PrismaService
): Promise<ConversationAnalysis> => {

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


    const messages = parseMessages(conversation.messages);


    const userMessages = messages.filter(m => m.role === 'user');
    const aiMessages = messages.filter(m => m.role === 'assistant');

    const duration = conversation.updatedAt.getTime() - conversation.createdAt.getTime();
    const durationInSeconds = Math.floor(duration / 1000);

    const averageMessageLength = messages.length > 0
        ? messages.reduce((sum, msg) => sum + msg.content.length, 0) / messages.length
        : 0;


    const totalTokensUsed = Math.ceil(
        messages.reduce((sum, msg) => sum + msg.content.length, 0) / 4
    );


    const engagement = determineEngagement(messages.length, durationInSeconds);


    const insights = generateInsights(
        conversation.mode,
        messages.length,
        userMessages.length,
        aiMessages.length,
        durationInSeconds
    );

    return {
        conversationId: conversation.id,
        mode: conversation.mode,
        metrics: {
            duration: durationInSeconds,
            messageCount: messages.length,
            userMessageCount: userMessages.length,
            aiMessageCount: aiMessages.length,
            totalTokensUsed
        },
        insights: {
            engagement,
            progressIndicators: insights.indicators,
            suggestions: insights.suggestions
        },
        timeline: {
            started: conversation.createdAt,
            ended: conversation.status !== 'ACTIVE' ? conversation.updatedAt : undefined,
            lastActivity: conversation.updatedAt
        }
    };
};

function determineEngagement(
    messageCount: number,
    duration: number
): 'low' | 'medium' | 'high' {
    const messagesPerMinute = messageCount / (duration / 60);

    if (messageCount < 5 || messagesPerMinute < 0.5) {
        return 'low';
    } else if (messageCount >= 15 && messagesPerMinute >= 1.5) {
        return 'high';
    }
    return 'medium';
}

function generateInsights(
    mode: string,
    totalMessages: number,
    userMessages: number,
    aiMessages: number,
    duration: number
): { indicators: string[]; suggestions: string[] } {
    const indicators: string[] = [];
    const suggestions: string[] = [];


    if (totalMessages >= 10) {
        indicators.push('Consistent engagement maintained');
    }

    if (userMessages > aiMessages) {
        indicators.push('Active participation from user');
    }

    const durationInMinutes = Math.floor(duration / 60);
    if (durationInMinutes >= 10) {
        indicators.push(`Sustained focus for ${durationInMinutes} minutes`);
    }


    switch (mode) {
        case 'INTERVIEW':
            if (totalMessages >= 8) {
                indicators.push('Multiple interview questions practiced');
            } else {
                suggestions.push('Practice more questions to build confidence');
            }
            if (userMessages >= 4) {
                indicators.push('Good practice of formulating answers');
            }
            break;

        case 'PRESENTATION':
            if (totalMessages >= 6) {
                indicators.push('Thorough presentation preparation');
            }
            if (duration >= 600) {
                indicators.push('Detailed work on presentation structure');
            } else {
                suggestions.push('Spend more time refining your presentation');
            }
            break;

        case 'CONVERSATION':
            if (totalMessages >= 12) {
                indicators.push('Extended conversation practice');
            } else {
                suggestions.push('Try to extend conversations for more practice');
            }
            if (userMessages >= aiMessages) {
                indicators.push('Proactive in maintaining conversation');
            } else {
                suggestions.push('Try to be more proactive in the conversation');
            }
            break;
    }


    if (totalMessages < 5) {
        suggestions.push('Consider having longer sessions for better results');
    }

    if (duration < 300) {
        suggestions.push('Longer practice sessions can help build fluency');
    }

    return { indicators, suggestions };
}

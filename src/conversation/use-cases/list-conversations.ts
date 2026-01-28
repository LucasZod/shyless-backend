import { PrismaService } from "src/core/database/prisma.service";
import { ConversationStatus } from "@prisma/client";
import { ConversationListItemDto, MessageDto } from "../dtos/conversation.dto";
import { parseMessages } from "src/helpers/parse-message";

export const listConversations = async (
    userId: string,
    prisma: PrismaService,
    filters?: {
        status?: ConversationStatus;
        limit?: number;
        offset?: number;
    }
) => {
    const { status, limit = 50, offset = 0 } = filters || {};

    const conversations = await prisma.conversation.findMany({
        where: {
            userId,
            deletedAt: null,
            ...(status && { status })
        },
        orderBy: {
            updatedAt: 'desc'
        },
        take: limit,
        skip: offset
    });

    const listItems: ConversationListItemDto[] = conversations.map(conv => {
        const messages = parseMessages(conv.messages);
        const lastMessage = messages.length > 0 ? messages[messages.length - 1] : undefined;

        return {
            id: conv.id,
            mode: conv.mode,
            status: conv.status,
            messageCount: messages.length,
            lastMessage,
            metadata: conv.metadata,
            createdAt: conv.createdAt,
            updatedAt: conv.updatedAt
        };
    });

    return listItems;
};

import { PrismaService } from "src/core/database/prisma.service";
import { EndConversationDto } from "../dtos/conversation.dto";
import { CustomException } from "src/core/exception/exception";

export const endConversation = async (
    conversationId: string,
    userId: string,
    data: EndConversationDto,
    prisma: PrismaService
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
        throw new CustomException('Conversation is already ended', 400);
    }


    const status = data.status || 'COMPLETED';
    const metadata = {
        ...(conversation.metadata as object || {}),
        endedAt: new Date(),
        ...(data.feedback && { feedback: data.feedback })
    };

    const updatedConversation = await prisma.conversation.update({
        where: { id: conversationId },
        data: {
            status,
            metadata,
            updatedAt: new Date()
        }
    });

    return updatedConversation;
};

import { PrismaService } from "src/core/database/prisma.service";
import { CustomException } from "src/core/exception/exception";

export const getConversation = async (
    conversationId: string,
    userId: string,
    prisma: PrismaService
) => {
    const conversation = await prisma.conversation.findFirst({
        where: {
            id: conversationId,
            userId,
            deletedAt: null
        },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            }
        }
    });

    if (!conversation) {
        throw new CustomException('Conversation not found', 404);
    }

    return conversation;
};

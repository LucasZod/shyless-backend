import { PrismaService } from "src/core/database/prisma.service";
import { StartConversationDto } from "../dtos/conversation.dto";
import { CustomException } from "src/core/exception/exception";

export const startConversation = async (
    userId: string,
    data: StartConversationDto,
    prisma: PrismaService
) => {

    const user = await prisma.user.findFirst({
        where: { id: userId, deletedAt: null },
        include: { plan: true }
    });

    if (!user) {
        throw new CustomException('User not found', 404);
    }


    const conversation = await prisma.conversation.create({
        data: {
            userId,
            mode: data.mode,
            metadata: data.metadata || {},
            messages: [],
            status: 'ACTIVE'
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

    return conversation;
};

import { PrismaService } from "src/core/database/prisma.service";
import { CustomException } from "src/core/exception/exception";

export const getPlan = async (id: string, prisma: PrismaService) => {
    const plan = await prisma.plan.findFirst({
        where: { id, deletedAt: null },
        include: {
            _count: {
                select: { users: true }
            }
        }
    });

    if (!plan) {
        throw new CustomException('Plan not found', 404);
    }

    return plan;
};

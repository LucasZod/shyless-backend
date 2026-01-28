import { PrismaService } from "src/core/database/prisma.service";

export const listPlans = async (prisma: PrismaService) => {
    const plans = await prisma.plan.findMany({
        where: { deletedAt: null },
        include: {
            _count: {
                select: { users: true }
            }
        },
        orderBy: {
            price: 'asc'
        }
    });

    return plans;
};

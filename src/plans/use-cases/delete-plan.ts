import { PrismaService } from "src/core/database/prisma.service";
import { CustomException } from "src/core/exception/exception";

export const deletePlan = async (id: string, prisma: PrismaService) => {
    const existingPlan = await prisma.plan.findFirst({
        where: { id, deletedAt: null }
    });

    if (!existingPlan) {
        throw new CustomException('Plan not found', 404);
    }

    const usersCount = await prisma.user.count({
        where: {
            planId: id,
            deletedAt: null
        }
    });

    if (usersCount > 0) {
        throw new CustomException(
            `Cannot delete plan. ${usersCount} user(s) are currently using this plan`,
            400
        );
    }

    await prisma.plan.delete({
        where: { id }
    });

    return { message: 'Plan deleted successfully' };
};

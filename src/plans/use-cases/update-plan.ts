import { PrismaService } from "src/core/database/prisma.service";
import { UpdatePlanDto } from "../dtos/plan.dto";
import { CustomException } from "src/core/exception/exception";

export const updatePlan = async (
    id: string,
    data: UpdatePlanDto,
    prisma: PrismaService
) => {

    const existingPlan = await prisma.plan.findFirst({
        where: { id, deletedAt: null }
    });

    if (!existingPlan) {
        throw new CustomException('Plan not found', 404);
    }


    if (data.name && data.name !== existingPlan.name) {
        const duplicateName = await prisma.plan.findFirst({
            where: {
                name: data.name,
                id: { not: id },
                deletedAt: null
            }
        });

        if (duplicateName) {
            throw new CustomException('Plan with this name already exists', 400);
        }
    }

    const updatedPlan = await prisma.plan.update({
        where: { id },
        data
    });

    return updatedPlan;
};

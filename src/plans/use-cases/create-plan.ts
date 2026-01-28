import { PrismaService } from "src/core/database/prisma.service";
import { CreatePlanDto } from "../dtos/plan.dto";
import { CustomException } from "src/core/exception/exception";

export const createPlan = async (data: CreatePlanDto, prisma: PrismaService) => {
    const { name, price, limits } = data;

    const existingPlan = await prisma.plan.findFirst({
        where: { name, deletedAt: null }
    });

    if (existingPlan) {
        throw new CustomException('Plan with this name already exists', 400);
    }

    const plan = await prisma.plan.create({
        data: {
            name,
            price,
            limits,
        }
    });

    return plan;
};

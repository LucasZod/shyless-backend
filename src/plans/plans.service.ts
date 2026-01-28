import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CacheService } from 'src/core/cache/cache.service';
import { CreatePlanDto, UpdatePlanDto } from './dtos/plan.dto';
import { createPlan } from './use-cases/create-plan';
import { updatePlan } from './use-cases/update-plan';
import { deletePlan } from './use-cases/delete-plan';
import { getPlan } from './use-cases/get-plan';
import { listPlans } from './use-cases/list-plans';

@Injectable()
export class PlansService {
    constructor(
        private prisma: PrismaService,
        @Inject(CacheService) private cache: CacheService
    ) { }

    async create(data: CreatePlanDto) {
        const plan = await createPlan(data, this.prisma);

        await this.cache.del('plans:all');
        return plan;
    }

    async update(id: string, data: UpdatePlanDto) {
        const plan = await updatePlan(id, data, this.prisma);

        await this.cache.del(`plan:${id}`);
        await this.cache.del('plans:all');
        return plan;
    }

    async delete(id: string) {
        const result = await deletePlan(id, this.prisma);

        await this.cache.del(`plan:${id}`);
        await this.cache.del('plans:all');
        return result;
    }

    async findOne(id: string) {
        return this.cache.getOrSet(
            `plan:${id}`,
            () => getPlan(id, this.prisma),
            { ttl: 3600 }
        );
    }

    async findAll() {
        return this.cache.getOrSet(
            'plans:all',
            () => listPlans(this.prisma),
            { ttl: 1800 }
        );
    }
}

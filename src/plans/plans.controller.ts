import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { PlansService } from './plans.service';
import { CreatePlanDto, UpdatePlanDto } from './dtos/plan.dto';
import { Open } from 'src/core/decorators/route.decorator';

@Controller('plans')
export class PlansController {
    constructor(private plansService: PlansService) { }

    @Open()
    @Post()
    createPlan(@Body() data: CreatePlanDto) {
        return this.plansService.create(data);
    }

    @Put(':id')
    updatePlan(@Param('id') id: string, @Body() data: UpdatePlanDto) {
        return this.plansService.update(id, data);
    }

    @Delete(':id')
    deletePlan(@Param('id') id: string) {
        return this.plansService.delete(id);
    }

    @Get(':id')
    @Open()
    getPlan(@Param('id') id: string) {
        return this.plansService.findOne(id);
    }

    @Get()
    @Open()
    listPlans() {
        return this.plansService.findAll();
    }
}

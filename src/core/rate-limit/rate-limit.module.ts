import { Module } from '@nestjs/common';
import { RateLimitService } from './rate-limit.service';
import { PlanRateLimiterService } from './plan-rate-limiter.service';
import { RateLimitGuard } from './rate-limit.guard';
import { RedisModule } from '../redis/redis.module';
import { DatabaseModule } from '../database/database.module';

@Module({
    imports: [RedisModule, DatabaseModule],
    providers: [RateLimitService, PlanRateLimiterService, RateLimitGuard],
    exports: [RateLimitService, PlanRateLimiterService, RateLimitGuard]
})
export class RateLimitModule {}

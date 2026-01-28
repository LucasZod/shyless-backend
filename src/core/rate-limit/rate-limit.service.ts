import { Injectable, Inject } from '@nestjs/common';
import { Redis } from 'ioredis';

export interface RateLimitConfig {
    points: number;
    duration: number;
    blockDuration?: number;
}

export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetAt: Date;
    retryAfter?: number;
}

@Injectable()
export class RateLimitService {
    constructor(@Inject('REDIS') private redis: Redis) { }

    async checkLimit(
        key: string,
        config: RateLimitConfig
    ): Promise<RateLimitResult> {
        const now = Date.now();
        const windowKey = `ratelimit:${key}`;
        const blockKey = `ratelimit:block:${key}`;


        const blockUntil = await this.redis.get(blockKey);
        if (blockUntil) {
            const blockTime = parseInt(blockUntil, 10);
            if (now < blockTime) {
                return {
                    allowed: false,
                    remaining: 0,
                    resetAt: new Date(blockTime),
                    retryAfter: Math.ceil((blockTime - now) / 1000)
                };
            } else {

                await this.redis.del(blockKey);
            }
        }


        const windowStart = now - (config.duration * 1000);


        await this.redis.zremrangebyscore(windowKey, 0, windowStart);


        const currentCount = await this.redis.zcard(windowKey);

        if (currentCount >= config.points) {

            if (config.blockDuration) {
                const blockUntil = now + (config.blockDuration * 1000);
                await this.redis.setex(blockKey, config.blockDuration, blockUntil.toString());
            }

            const oldestEntry = await this.redis.zrange(windowKey, 0, 0, 'WITHSCORES');
            const resetTime = oldestEntry.length > 0
                ? parseInt(oldestEntry[1], 10) + (config.duration * 1000)
                : now + (config.duration * 1000);

            return {
                allowed: false,
                remaining: 0,
                resetAt: new Date(resetTime),
                retryAfter: Math.ceil((resetTime - now) / 1000)
            };
        }


        await this.redis.zadd(windowKey, now, `${now}-${Math.random()}`);
        await this.redis.expire(windowKey, config.duration + 60);

        const resetTime = now + (config.duration * 1000);

        return {
            allowed: true,
            remaining: config.points - (currentCount + 1),
            resetAt: new Date(resetTime)
        };
    }

    async checkOnly(
        key: string,
        config: RateLimitConfig
    ): Promise<RateLimitResult> {
        const now = Date.now();
        const windowKey = `ratelimit:${key}`;
        const windowStart = now - (config.duration * 1000);


        await this.redis.zremrangebyscore(windowKey, 0, windowStart);


        const currentCount = await this.redis.zcard(windowKey);

        const resetTime = now + (config.duration * 1000);

        return {
            allowed: currentCount < config.points,
            remaining: Math.max(0, config.points - currentCount),
            resetAt: new Date(resetTime)
        };
    }

    async reset(key: string): Promise<void> {
        const windowKey = `ratelimit:${key}`;
        const blockKey = `ratelimit:block:${key}`;
        await this.redis.del(windowKey, blockKey);
    }

    async getStatus(key: string, config: RateLimitConfig): Promise<{
        current: number;
        limit: number;
        remaining: number;
        resetAt: Date;
    }> {
        const result = await this.checkOnly(key, config);
        return {
            current: config.points - result.remaining,
            limit: config.points,
            remaining: result.remaining,
            resetAt: result.resetAt
        };
    }
}

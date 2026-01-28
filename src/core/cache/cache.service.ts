import { Injectable, Inject } from '@nestjs/common';
import { Redis } from 'ioredis';

export interface CacheOptions {
    ttl?: number;
}

@Injectable()
export class CacheService {
    constructor(@Inject('REDIS') private redis: Redis) { }

    async get<T>(key: string): Promise<T | null> {
        const value = await this.redis.get(key);
        if (!value) return null;

        try {
            return JSON.parse(value) as T;
        } catch {
            return value as T;
        }
    }

    async set(key: string, value: any, options?: CacheOptions): Promise<void> {
        const serialized = typeof value === 'string' ? value : JSON.stringify(value);

        if (options?.ttl) {
            await this.redis.setex(key, options.ttl, serialized);
        } else {
            await this.redis.set(key, serialized);
        }
    }

    async del(key: string): Promise<void> {
        await this.redis.del(key);
    }

    async delPattern(pattern: string): Promise<void> {
        const keys = await this.redis.keys(pattern);
        if (keys.length > 0) {
            await this.redis.del(...keys);
        }
    }

    async exists(key: string): Promise<boolean> {
        const result = await this.redis.exists(key);
        return result === 1;
    }

    async getOrSet<T>(
        key: string,
        factory: () => Promise<T>,
        options?: CacheOptions
    ): Promise<T> {
        const cached = await this.get<T>(key);
        if (cached !== null) {
            return cached;
        }

        const value = await factory();
        await this.set(key, value, options);
        return value;
    }

    async increment(key: string, ttl?: number): Promise<number> {
        const value = await this.redis.incr(key);
        if (ttl && value === 1) {
            await this.redis.expire(key, ttl);
        }
        return value;
    }

    async decrement(key: string): Promise<number> {
        return await this.redis.decr(key);
    }

    async ttl(key: string): Promise<number> {
        return await this.redis.ttl(key);
    }

    async expire(key: string, seconds: number): Promise<void> {
        await this.redis.expire(key, seconds);
    }

    async clear(): Promise<void> {
        await this.redis.flushdb();
    }
}

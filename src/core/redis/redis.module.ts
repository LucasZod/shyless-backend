import { Module } from '@nestjs/common';
import Redis from 'ioredis';

@Module({
    providers: [
        {
            provide: 'REDIS',
            useFactory: () => new Redis({
                host: process.env.REDIS_HOST || 'localhost',
                port: parseInt(process.env.REDIS_PORT || '6379', 10),
            }),
        },
    ],
    exports: ['REDIS'],
})
export class RedisModule { }

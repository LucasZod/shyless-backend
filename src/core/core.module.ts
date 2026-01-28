import { Module } from '@nestjs/common';
import { FirebaseModule } from './firebase/firebase.module';
import { RedisModule } from './redis/redis.module';
import { DatabaseModule } from './database/database.module';
import { CacheModule } from './cache/cache.module';
import { RateLimitModule } from './rate-limit/rate-limit.module';

@Module({
  providers: [],
  imports: [FirebaseModule, RedisModule, DatabaseModule, CacheModule, RateLimitModule],
  exports: [FirebaseModule, RedisModule, DatabaseModule, CacheModule, RateLimitModule],
})
export class CoreModule { }

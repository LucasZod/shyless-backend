import { SetMetadata } from '@nestjs/common';
import { RateLimitType } from '../rate-limit/rate-limit.guard';
import { METADATA_KEY } from './fields-decorator';

export const RateLimit = (type: RateLimitType) => SetMetadata(METADATA_KEY.RATE_LIMIT_TYPE_KEY, type);

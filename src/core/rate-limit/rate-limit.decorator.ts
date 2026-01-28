import { SetMetadata } from '@nestjs/common';
import { RateLimitType } from './rate-limit.guard';
import { METADATA_KEY } from '../decorators/fields-decorator';

/**
 * Decorator to specify rate limit type for a route
 *
 * @param type - The type of rate limit to apply
 *
 * @example
 * ```typescript
 * @RateLimit('ai')
 * @Post('chat')
 * async chat() { ... }
 * ```
 */
export const RateLimit = (type: RateLimitType) => SetMetadata(METADATA_KEY.RATE_LIMIT_TYPE_KEY, type);

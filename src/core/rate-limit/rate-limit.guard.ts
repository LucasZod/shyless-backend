import { Injectable, CanActivate, ExecutionContext, HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PlanRateLimiterService } from './plan-rate-limiter.service';
import { CustomException } from '../exception/exception';
import { METADATA_KEY } from '../decorators/fields-decorator';

export type RateLimitType = 'ai' | 'conversation' | 'message' | 'global' | 'none';

@Injectable()
export class RateLimitGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private planRateLimiter: PlanRateLimiterService
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const rateLimitType = this.reflector.getAllAndOverride<RateLimitType>(
            METADATA_KEY.RATE_LIMIT_TYPE_KEY,
            [context.getHandler(), context.getClass()]
        );


        if (!rateLimitType || rateLimitType === 'none') {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.id) {
            throw new CustomException('Unauthorized', HttpStatus.UNAUTHORIZED);
        }


        const globalLimit = await this.planRateLimiter.checkGlobalApiLimit(user.id);
        if (!globalLimit.allowed) {
            throw new CustomException(
                'Too many requests. Please try again later.',
                HttpStatus.TOO_MANY_REQUESTS
            );
        }


        let result;
        switch (rateLimitType) {
            case 'ai': {

                const dailyLimit = await this.planRateLimiter.checkAiRequestLimit(user.id);
                if (!dailyLimit.allowed) {
                    throw new CustomException(
                        `Daily AI request limit exceeded. Resets at ${dailyLimit.resetAt.toISOString()}`,
                        HttpStatus.TOO_MANY_REQUESTS
                    );
                }

                const hourlyLimit = await this.planRateLimiter.checkAiRequestHourlyLimit(user.id);
                if (!hourlyLimit.allowed) {
                    throw new CustomException(
                        `Hourly AI request limit exceeded. Try again in ${hourlyLimit.retryAfter} seconds`,
                        HttpStatus.TOO_MANY_REQUESTS
                    );
                }
                result = hourlyLimit;
                break;
            }

            case 'conversation': {
                result = await this.planRateLimiter.checkConversationLimit(user.id);
                if (!result.allowed) {
                    throw new CustomException(
                        `Monthly conversation limit exceeded. Resets at ${result.resetAt.toISOString()}`,
                        HttpStatus.TOO_MANY_REQUESTS
                    );
                }
                break;
            }

            case 'message': {
                const conversationId = request.params.id || request.body.conversationId;
                if (!conversationId) {
                    throw new CustomException('Conversation ID required', HttpStatus.BAD_REQUEST);
                }

                result = await this.planRateLimiter.checkMessageLimit(conversationId, user.id);
                if (!result.allowed) {
                    throw new CustomException(
                        'Message limit for this conversation exceeded',
                        HttpStatus.TOO_MANY_REQUESTS
                    );
                }
                break;
            }

            case 'global':
                result = globalLimit;
                break;

            default:
                return true;
        }


        const response = context.switchToHttp().getResponse();
        if (result) {
            response.setHeader('X-RateLimit-Remaining', result.remaining.toString());
            response.setHeader('X-RateLimit-Reset', result.resetAt.toISOString());
        }

        return true;
    }
}

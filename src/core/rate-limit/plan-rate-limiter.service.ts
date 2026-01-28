import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { RateLimitService, RateLimitConfig, RateLimitResult } from './rate-limit.service';

export interface PlanLimits {
    maxConversationsPerMonth?: number;
    maxMessagesPerConversation?: number;
    maxAiRequestsPerDay?: number;
    maxAiRequestsPerHour?: number;
    features?: string[];
}


const DEFAULT_LIMITS: PlanLimits = {
    maxConversationsPerMonth: 10,
    maxMessagesPerConversation: 50,
    maxAiRequestsPerDay: 50,
    maxAiRequestsPerHour: 20,
    features: []
};

@Injectable()
export class PlanRateLimiterService {
    constructor(
        private prisma: PrismaService,
        private rateLimitService: RateLimitService
    ) { }

    async getUserLimits(userId: string): Promise<PlanLimits> {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { plan: true }
        });

        if (!user || !user.plan) {
            return DEFAULT_LIMITS;
        }

        const limits = user.plan.limits as PlanLimits;
        return {
            ...DEFAULT_LIMITS,
            ...limits
        };
    }

    async checkAiRequestLimit(userId: string): Promise<RateLimitResult> {
        const limits = await this.getUserLimits(userId);
        const maxRequests = limits.maxAiRequestsPerDay || DEFAULT_LIMITS.maxAiRequestsPerDay!;

        const config: RateLimitConfig = {
            points: maxRequests,
            duration: 86400,
            blockDuration: 3600
        };

        return await this.rateLimitService.checkLimit(`ai:day:${userId}`, config);
    }

    async checkAiRequestHourlyLimit(userId: string): Promise<RateLimitResult> {
        const limits = await this.getUserLimits(userId);
        const maxRequests = limits.maxAiRequestsPerHour || DEFAULT_LIMITS.maxAiRequestsPerHour!;

        const config: RateLimitConfig = {
            points: maxRequests,
            duration: 3600,
            blockDuration: 600
        };

        return await this.rateLimitService.checkLimit(`ai:hour:${userId}`, config);
    }

    async checkConversationLimit(userId: string): Promise<RateLimitResult> {
        const limits = await this.getUserLimits(userId);
        const maxConversations = limits.maxConversationsPerMonth || DEFAULT_LIMITS.maxConversationsPerMonth!;

        const config: RateLimitConfig = {
            points: maxConversations,
            duration: 2592000,
        };

        return await this.rateLimitService.checkLimit(`conversation:month:${userId}`, config);
    }

    async checkMessageLimit(conversationId: string, userId: string): Promise<RateLimitResult> {
        const limits = await this.getUserLimits(userId);
        const maxMessages = limits.maxMessagesPerConversation || DEFAULT_LIMITS.maxMessagesPerConversation!;

        const config: RateLimitConfig = {
            points: maxMessages,
            duration: 86400,
        };

        return await this.rateLimitService.checkLimit(`messages:${conversationId}`, config);
    }

    async checkGlobalApiLimit(userId: string): Promise<RateLimitResult> {
        const config: RateLimitConfig = {
            points: 100,
            duration: 60,
            blockDuration: 300
        };

        return await this.rateLimitService.checkLimit(`api:global:${userId}`, config);
    }

    async hasFeature(userId: string, feature: string): Promise<boolean> {
        const limits = await this.getUserLimits(userId);
        return limits.features?.includes(feature) || false;
    }

    async getUserUsage(userId: string) {
        const limits = await this.getUserLimits(userId);

        const [aiDay, aiHour, conversations] = await Promise.all([
            this.rateLimitService.getStatus(`ai:day:${userId}`, {
                points: limits.maxAiRequestsPerDay!,
                duration: 86400
            }),
            this.rateLimitService.getStatus(`ai:hour:${userId}`, {
                points: limits.maxAiRequestsPerHour!,
                duration: 3600
            }),
            this.rateLimitService.getStatus(`conversation:month:${userId}`, {
                points: limits.maxConversationsPerMonth!,
                duration: 2592000
            })
        ]);

        return {
            aiRequests: {
                daily: aiDay,
                hourly: aiHour
            },
            conversations: conversations,
            limits: limits
        };
    }
}

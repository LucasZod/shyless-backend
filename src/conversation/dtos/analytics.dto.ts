import { ConversationMode, ConversationStatus } from "@prisma/client";

export interface ConversationMetrics {
    id: string;
    mode: ConversationMode;
    status: ConversationStatus;
    duration: number;
    messageCount: number;
    userMessageCount: number;
    aiMessageCount: number;
    averageMessageLength: number;
    totalTokensUsed: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface ConversationAnalysis {
    conversationId: string;
    mode: ConversationMode;
    metrics: {
        duration: number;
        messageCount: number;
        userMessageCount: number;
        aiMessageCount: number;
        averageResponseTime?: number;
        totalTokensUsed: number;
    };
    insights: {
        engagement: 'low' | 'medium' | 'high';
        progressIndicators?: string[];
        suggestions?: string[];
    };
    timeline: {
        started: Date;
        ended?: Date;
        lastActivity: Date;
    };
}

export interface UserAnalytics {
    userId: string;
    summary: {
        totalConversations: number;
        activeConversations: number;
        completedConversations: number;
        totalMessages: number;
        totalTokensUsed: number;
    };
    byMode: {
        [key in ConversationMode]: {
            count: number;
            averageDuration: number;
            averageMessages: number;
            completionRate: number;
        };
    };
    recentActivity: {
        lastConversation?: Date;
        conversationsLast7Days: number;
        conversationsLast30Days: number;
    };
    progress: {
        streak?: number;
        milestones: Array<{
            type: string;
            achieved: boolean;
            achievedAt?: Date;
        }>;
    };
}

export interface PeriodAnalytics {
    period: 'day' | 'week' | 'month';
    startDate: Date;
    endDate: Date;
    metrics: {
        totalConversations: number;
        totalMessages: number;
        totalTokens: number;
        averageDuration: number;
        mostActiveMode: ConversationMode;
    };
    trends: {
        conversationsGrowth: number;
        engagementGrowth: number;
    };
}

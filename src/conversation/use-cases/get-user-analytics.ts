import { PrismaService } from "src/core/database/prisma.service";
import { UserAnalytics } from "../dtos/analytics.dto";
import { parseMessages } from "src/helpers/parse-message";
import { ConversationMode } from "@prisma/client";

export const getUserAnalytics = async (
    userId: string,
    prisma: PrismaService
): Promise<UserAnalytics> => {

    const conversations = await prisma.conversation.findMany({
        where: {
            userId,
            deletedAt: null
        },
        orderBy: {
            createdAt: 'desc'
        }
    });


    const totalConversations = conversations.length;
    const activeConversations = conversations.filter(c => c.status === 'ACTIVE').length;
    const completedConversations = conversations.filter(c => c.status === 'COMPLETED').length;

    let totalMessages = 0;
    let totalTokensUsed = 0;

    conversations.forEach(conv => {
        const messages = parseMessages(conv.messages);
        totalMessages += messages.length;

        totalTokensUsed += Math.ceil(
            messages.reduce((sum, msg) => sum + msg.content.length, 0) / 4
        );
    });


    const byMode = calculateByModeMetrics(conversations);


    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const conversationsLast7Days = conversations.filter(
        c => c.createdAt >= sevenDaysAgo
    ).length;

    const conversationsLast30Days = conversations.filter(
        c => c.createdAt >= thirtyDaysAgo
    ).length;

    const lastConversation = conversations.length > 0
        ? conversations[0].createdAt
        : undefined;


    const streak = calculateStreak(conversations);


    const milestones = calculateMilestones(
        totalConversations,
        completedConversations,
        totalMessages
    );

    return {
        userId,
        summary: {
            totalConversations,
            activeConversations,
            completedConversations,
            totalMessages,
            totalTokensUsed
        },
        byMode,
        recentActivity: {
            lastConversation,
            conversationsLast7Days,
            conversationsLast30Days
        },
        progress: {
            streak,
            milestones
        }
    };
};

function calculateByModeMetrics(conversations: any[]) {
    const modes: ConversationMode[] = ['INTERVIEW', 'PRESENTATION', 'CONVERSATION'];
    const result: any = {};

    modes.forEach(mode => {
        const modeConversations = conversations.filter(c => c.mode === mode);
        const completed = modeConversations.filter(c => c.status === 'COMPLETED').length;

        if (modeConversations.length === 0) {
            result[mode] = {
                count: 0,
                averageDuration: 0,
                averageMessages: 0,
                completionRate: 0
            };
            return;
        }

        const totalDuration = modeConversations.reduce((sum, conv) => {
            const duration = conv.updatedAt.getTime() - conv.createdAt.getTime();
            return sum + Math.floor(duration / 1000);
        }, 0);

        const totalMessages = modeConversations.reduce((sum, conv) => {
            const messages = parseMessages(conv.messages);
            return sum + messages.length;
        }, 0);

        result[mode] = {
            count: modeConversations.length,
            averageDuration: Math.floor(totalDuration / modeConversations.length),
            averageMessages: Math.floor(totalMessages / modeConversations.length),
            completionRate: modeConversations.length > 0
                ? (completed / modeConversations.length) * 100
                : 0
        };
    });

    return result;
}

function calculateStreak(conversations: any[]): number {
    if (conversations.length === 0) return 0;


    const sorted = [...conversations].sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );

    let streak = 0;
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const conv of sorted) {
        const convDate = new Date(conv.createdAt);
        convDate.setHours(0, 0, 0, 0);

        const diffDays = Math.floor(
            (currentDate.getTime() - convDate.getTime()) / (24 * 60 * 60 * 1000)
        );

        if (diffDays === streak || diffDays === streak + 1) {
            if (diffDays === streak + 1) {
                streak++;
            }
        } else {
            break;
        }
    }

    return streak;
}

function calculateMilestones(
    totalConversations: number,
    completedConversations: number,
    totalMessages: number
) {
    const milestones = [
        {
            type: 'first_conversation',
            achieved: totalConversations >= 1,
            achievedAt: undefined
        },
        {
            type: '5_conversations',
            achieved: totalConversations >= 5,
            achievedAt: undefined
        },
        {
            type: '10_conversations',
            achieved: totalConversations >= 10,
            achievedAt: undefined
        },
        {
            type: '5_completed',
            achieved: completedConversations >= 5,
            achievedAt: undefined
        },
        {
            type: '50_messages',
            achieved: totalMessages >= 50,
            achievedAt: undefined
        },
        {
            type: '100_messages',
            achieved: totalMessages >= 100,
            achievedAt: undefined
        }
    ];

    return milestones;
}

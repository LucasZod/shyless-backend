import { Injectable } from '@nestjs/common';
import { FirestoreService } from 'src/core/firebase/firestore.service';
import { ConversationAnalysis, UserAnalytics } from '../dtos/analytics.dto';

@Injectable()
export class AnalyticsStorageService {
    constructor(private firestoreService: FirestoreService) { }

    async storeConversationAnalysis(analysis: ConversationAnalysis): Promise<void> {
        const collection = 'conversation_analytics';
        const docId = analysis.conversationId;

        await this.firestoreService.set(collection, docId, {
            ...analysis,
            storedAt: new Date()
        });
    }

    async storeUserAnalytics(analytics: UserAnalytics): Promise<void> {
        const collection = 'user_analytics';
        const docId = analytics.userId;

        await this.firestoreService.set(collection, docId, {
            ...analytics,
            lastUpdated: new Date()
        });
    }

    async getConversationAnalysis(conversationId: string): Promise<ConversationAnalysis | null> {
        const collection = 'conversation_analytics';
        const doc = await this.firestoreService.get(collection, conversationId);
        return doc as ConversationAnalysis | null;
    }

    async getUserAnalytics(userId: string): Promise<UserAnalytics | null> {
        const collection = 'user_analytics';
        const doc = await this.firestoreService.get(collection, userId);
        return doc as UserAnalytics | null;
    }

    async queryByModeAndEngagement(
        userId: string,
        mode: string,
        engagement: 'low' | 'medium' | 'high'
    ) {
        const collection = 'conversation_analytics';

        return await this.firestoreService.query(collection, [
            { field: 'userId', operator: '==', value: userId },
            { field: 'mode', operator: '==', value: mode },
            { field: 'insights.engagement', operator: '==', value: engagement }
        ]);
    }

    async getUserRecentActivity(userId: string, limit: number = 10) {
        const collection = 'conversation_analytics';

        return await this.firestoreService.query(
            collection,
            [{ field: 'userId', operator: '==', value: userId }],
            { field: 'timeline.started', direction: 'desc' },
            limit
        );
    }
}

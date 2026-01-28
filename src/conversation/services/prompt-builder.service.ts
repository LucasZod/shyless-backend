import { Injectable } from '@nestjs/common';
import { ConversationMode } from '@prisma/client';
import { getInterviewPrompt, InterviewPromptConfig } from '../prompts/interview.prompt';
import { getPresentationPrompt, PresentationPromptConfig } from '../prompts/presentation.prompt';
import { getConversationPrompt, ConversationPromptConfig } from '../prompts/conversation.prompt';

export interface PromptMetadata {
    difficulty?: 'beginner' | 'intermediate' | 'advanced';
    language?: string;
    [key: string]: any;
}

@Injectable()
export class PromptBuilderService {
    buildSystemPrompt(mode: ConversationMode, metadata?: PromptMetadata): string {
        const language = metadata?.language || 'pt-BR';
        const difficulty = metadata?.difficulty || 'intermediate';

        switch (mode) {
            case 'INTERVIEW':
                return this.buildInterviewPrompt(language, difficulty, metadata);

            case 'PRESENTATION':
                return this.buildPresentationPrompt(language, difficulty, metadata);

            case 'CONVERSATION':
                return this.buildConversationPrompt(language, difficulty, metadata);

            default:
                return this.buildDefaultPrompt(language);
        }
    }

    private buildInterviewPrompt(
        language: string,
        difficulty: 'beginner' | 'intermediate' | 'advanced',
        metadata?: PromptMetadata
    ): string {
        const config: InterviewPromptConfig = {
            language,
            difficulty,
            jobRole: metadata?.jobRole,
            companyType: metadata?.companyType,
        };

        return getInterviewPrompt(config);
    }

    private buildPresentationPrompt(
        language: string,
        difficulty: 'beginner' | 'intermediate' | 'advanced',
        metadata?: PromptMetadata
    ): string {
        const config: PresentationPromptConfig = {
            language,
            difficulty,
            topic: metadata?.topic,
            audienceType: metadata?.audienceType,
            duration: metadata?.duration,
        };

        return getPresentationPrompt(config);
    }

    private buildConversationPrompt(
        language: string,
        difficulty: 'beginner' | 'intermediate' | 'advanced',
        metadata?: PromptMetadata
    ): string {
        const config: ConversationPromptConfig = {
            language,
            difficulty,
            targetLanguage: metadata?.targetLanguage || 'en-US',
            topic: metadata?.topic,
        };

        return getConversationPrompt(config);
    }

    private buildDefaultPrompt(language: string): string {
        const prompts: Record<string, string> = {
            'pt-BR': 'Você é um assistente prestativo que ajuda com apresentações, entrevistas e conversação. Responda de forma clara e objetiva.',
            'en-US': 'You are a helpful assistant that helps with presentations, interviews, and conversation. Answer clearly and objectively.',
            'es-ES': 'Eres un asistente útil que ayuda con presentaciones, entrevistas y conversación. Responde de manera clara y objetiva.',
        };

        return prompts[language] || prompts['pt-BR'];
    }

    validateMetadata(metadata: any): PromptMetadata {
        const validDifficulties = ['beginner', 'intermediate', 'advanced'];
        const validLanguages = ['pt-BR', 'en-US', 'es-ES'];

        return {
            difficulty: validDifficulties.includes(metadata?.difficulty)
                ? metadata.difficulty
                : 'intermediate',
            language: validLanguages.includes(metadata?.language)
                ? metadata.language
                : 'pt-BR',
            ...metadata,
        };
    }
}

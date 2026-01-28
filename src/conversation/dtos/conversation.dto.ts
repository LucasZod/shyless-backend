import { IsString, IsEnum, IsOptional, IsObject, IsArray } from 'class-validator';
import { ConversationMode, ConversationStatus } from '@prisma/client';

export class StartConversationDto {
    @IsEnum(ConversationMode)
    mode: ConversationMode;

    @IsOptional()
    @IsObject()
    metadata?: {
        topic?: string;
        difficulty?: 'beginner' | 'intermediate' | 'advanced';
        language?: string;
        [key: string]: any;
    };
}

export class SendMessageDto {
    @IsString()
    content: string;

    @IsOptional()
    @IsString()
    role?: 'user' | 'assistant' | 'system';
}

export class EndConversationDto {
    @IsOptional()
    @IsEnum(ConversationStatus)
    status?: ConversationStatus;

    @IsOptional()
    @IsObject()
    feedback?: {
        rating?: number;
        comments?: string;
        [key: string]: any;
    };
}

export type MessageDto = {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
};

export type ConversationResponseDto = {
    id: string;
    userId: string;
    mode: ConversationMode;
    messages: MessageDto[];
    status: ConversationStatus;
    metadata?: any;
    createdAt: Date;
    updatedAt: Date;
};

export type ConversationListItemDto = {
    id: string;
    mode: ConversationMode;
    status: ConversationStatus;
    messageCount: number;
    lastMessage?: MessageDto;
    metadata?: any;
    createdAt: Date;
    updatedAt: Date;
};

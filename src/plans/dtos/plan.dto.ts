import { IsString, IsInt, IsObject, IsOptional } from 'class-validator';

export class CreatePlanDto {
    @IsString()
    name: string;

    @IsInt()
    price: number;

    @IsObject()
    limits: {
        maxConversationsPerMonth?: number;
        maxMessagesPerConversation?: number;
        maxAiRequestsPerDay?: number;
        features?: string[];
    };
}

export class UpdatePlanDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsInt()
    price?: number;

    @IsOptional()
    @IsObject()
    limits?: {
        maxConversationsPerMonth?: number;
        maxMessagesPerConversation?: number;
        maxAiRequestsPerDay?: number;
        features?: string[];
    };
}

export type PlanResponseDto = {
    id: string;
    name: string;
    price: number;
    limits: {
        maxConversationsPerMonth?: number;
        maxMessagesPerConversation?: number;
        maxAiRequestsPerDay?: number;
        features?: string[];
    };
    createdAt?: Date;
    updatedAt?: Date;
};

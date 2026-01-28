import {
    IsArray,
    IsEnum,
    IsNumber,
    IsOptional,
    IsString,
    IsIn,
    Length,
    Max,
    Min,
    ValidateNested,
} from 'class-validator';

export enum AI_MODE {
    PRESENTATION = 'presentation',
    INTERVIEW = 'interview',
    ENGLISH_CONVERSATION = 'english_conversation',
}

export type AiRole = 'system' | 'user' | 'assistant';

export class AiMessageDto {
    @IsIn(['system', 'user', 'assistant'])
    role: AiRole;

    @IsString()
    content: string;
}

export class AiChatRequestDto {
    @IsArray()
    @ValidateNested({ each: true })
    messages: AiMessageDto[];

    @IsOptional()
    @IsString()
    model?: string;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(2)
    temperature?: number;

    @IsOptional()
    @IsNumber()
    @Min(16)
    @Max(4096)
    maxTokens?: number;

    @IsOptional()
    @IsEnum(AI_MODE)
    mode?: AI_MODE;

    @IsOptional()
    @IsString()
    @IsIn(['pt-BR', 'en-US', 'es-ES'])
    language?: string;

    stream?: boolean;
    onToken?: (token: string) => void | Promise<void>;
}

export interface AiResponse {
    content: string;
    role: 'assistant';
    model: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
}



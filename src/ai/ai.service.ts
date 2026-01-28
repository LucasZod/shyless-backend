import { Injectable } from '@nestjs/common';
import { AiChatRequestDto } from './dtos/ai.dto';
import { generateAiResponse } from './use-cases/generate-ai-response';
import OpenAI from 'openai';

@Injectable()
export class AiService {
    private readonly openai: OpenAI;

    constructor() {
        this.openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }

    chat(data: AiChatRequestDto) {
        return generateAiResponse(data, this.openai);
    }
}

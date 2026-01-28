import { Body, Controller, Post } from '@nestjs/common';
import { AiChatRequestDto } from './dtos/ai.dto';
import { AiService } from './ai.service';
import { RateLimit } from 'src/core/rate-limit/rate-limit.decorator';

@Controller('ai')
export class AiController {
    constructor(private readonly aiService: AiService) { }

    @Post('chat')
    @RateLimit('ai')
    async chat(@Body() dto: AiChatRequestDto) {
        const result = await this.aiService.chat(dto);
        return {
            content: result.content,
            role: result.role,
            model: result.model,
            usage: result.usage
        };
    }
}

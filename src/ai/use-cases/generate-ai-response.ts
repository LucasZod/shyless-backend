import OpenAI from 'openai';
import { CustomException } from 'src/core/exception/exception';
import { AI_MODE, AiChatRequestDto, AiResponse, AiMessageDto } from '../dtos/ai.dto';

const DEFAULT_MODEL = 'gpt-4o-mini';
const DEFAULT_TEMPERATURE = 0.7;
const DEFAULT_MAX_TOKENS = 1024;

export const generateAiResponse = async (
    dto: AiChatRequestDto,
    openai: OpenAI,
): Promise<AiResponse> => {
    validateEnvironment();

    const model = dto.model ?? DEFAULT_MODEL;
    const temperature = dto.temperature ?? DEFAULT_TEMPERATURE;
    const max_completion_tokens = dto.maxTokens ?? DEFAULT_MAX_TOKENS;

    const messages = dto.mode
        ? addSystemPrompt(dto.messages, dto.mode, dto.language)
        : dto.messages;

    if (dto.stream && dto.onToken) {
        return executeStreamingRequest({ openai, model, messages, temperature, max_completion_tokens, onToken: dto.onToken });
    }

    return executeAiRequest({ openai, model, messages, temperature, max_completion_tokens });
};

async function executeAiRequest(params: {
    openai: OpenAI;
    model: string;
    messages: AiMessageDto[];
    temperature: number;
    max_completion_tokens: number;
}): Promise<AiResponse> {
    const { openai, model, messages, temperature, max_completion_tokens } = params;

    try {
        const completion = await openai.chat.completions.create({
            model,
            messages: messages.map(msg => ({
                role: msg.role,
                content: msg.content,
            })),
            temperature,
            max_completion_tokens,
        });

        const choice = completion.choices[0];
        const content = choice?.message?.content;

        if (!content || !content.trim()) {
            throw new CustomException('Empty AI response', 500);
        }

        return {
            content,
            role: 'assistant',
            model: completion.model,
            usage: completion.usage ? {
                promptTokens: completion.usage.prompt_tokens,
                completionTokens: completion.usage.completion_tokens,
                totalTokens: completion.usage.total_tokens,
            } : undefined,
        };
    } catch (error: any) {
        console.error('OpenAI API Error:', error);

        if (error?.status === 401) {
            throw new CustomException('Invalid OpenAI API key', 401);
        }

        if (error?.status === 429) {
            throw new CustomException('OpenAI rate limit exceeded', 429);
        }

        if (error?.status === 500 || error?.status === 503) {
            throw new CustomException('OpenAI service unavailable', 503);
        }

        throw new CustomException(
            error?.message || 'Error communicating with AI provider',
            error?.status || 502
        );
    }
}

async function executeStreamingRequest(params: {
    openai: OpenAI;
    model: string;
    messages: AiMessageDto[];
    temperature: number;
    max_completion_tokens: number;
    onToken: (token: string) => void | Promise<void>;
}): Promise<AiResponse> {
    const { openai, model, messages, temperature, max_completion_tokens, onToken } = params;

    try {
        const stream = await openai.chat.completions.create({
            model,
            messages: messages.map(msg => ({
                role: msg.role,
                content: msg.content,
            })),
            temperature,
            max_completion_tokens,
            stream: true,
        });

        let fullContent = '';
        let completionTokens = 0;
        let promptTokens = 0;

        for await (const chunk of stream) {
            const delta = chunk.choices[0]?.delta?.content;

            if (delta) {
                fullContent += delta;
                completionTokens++;

                Promise.resolve(onToken(delta)).catch(error => {
                    console.error('Error in onToken callback:', error);
                });
            }

            if (chunk.usage) {
                promptTokens = chunk.usage.prompt_tokens;
                completionTokens = chunk.usage.completion_tokens;
            }
        }

        if (!fullContent.trim()) {
            throw new CustomException('Empty AI response', 500);
        }

        return {
            content: fullContent,
            role: 'assistant',
            model,
            usage: {
                promptTokens,
                completionTokens,
                totalTokens: promptTokens + completionTokens,
            },
        };
    } catch (error: any) {
        console.error('OpenAI Streaming Error:', error);

        if (error?.status === 401) {
            throw new CustomException('Invalid OpenAI API key', 401);
        }

        if (error?.status === 429) {
            throw new CustomException('OpenAI rate limit exceeded', 429);
        }

        if (error?.status === 500 || error?.status === 503) {
            throw new CustomException('OpenAI service unavailable', 503);
        }

        throw new CustomException(
            error?.message || 'Error streaming from AI provider',
            error?.status || 502
        );
    }
}

function validateEnvironment(): void {
    if (!process.env.OPENAI_API_KEY) {
        throw new CustomException('OpenAI API key not configured', 500);
    }
}

function addSystemPrompt(
    messages: AiMessageDto[],
    mode: AI_MODE,
    language?: string
): AiMessageDto[] {
    const systemPrompt = buildSystemPrompt(mode, language);

    const hasSystemMessage = messages.some(msg => msg.role === 'system');

    if (hasSystemMessage) {
        return messages;
    }

    return [
        { role: 'system', content: systemPrompt },
        ...messages,
    ];
}

function buildSystemPrompt(mode: AI_MODE, language?: string): string {
    const lang = language ?? 'pt-BR';
    const base = getBasePromptByLanguage(lang);
    return getPromptByMode(mode, base, lang);
}

function getBasePromptByLanguage(lang: string): string {
    switch (lang) {
        case 'en-US':
            return 'You are an AI assistant that helps users with speaking, presentations and interviews. Always answer clearly and objectively.';
        case 'es-ES':
            return 'Eres un asistente de IA que ayuda a los usuarios con presentaciones, entrevistas y conversaciones. Responde siempre de forma clara y objetiva.';
        default:
            return 'Você é um assistente de IA que ajuda usuários com apresentações, entrevistas e conversação em inglês. Responda sempre de forma clara e objetiva.';
    }
}

function getPromptByMode(mode: AI_MODE, base: string, lang: string): string {
    const isPt = lang === 'pt-BR';

    switch (mode) {
        case AI_MODE.PRESENTATION:
            return base + (isPt
                ? ' Foque em estrutura de apresentação, clareza, storytelling e pontos principais para explicar um tema para uma audiência.'
                : ' Focus on presentation structure, clarity, storytelling and the main points needed to explain a topic.');

        case AI_MODE.INTERVIEW:
            return base + (isPt
                ? ' Você está em um contexto de entrevista. Ajude o usuário a formular respostas naturais, humanizadas e resumidas para fácil entendimento pela banca. Lembre-se o usuário é leigo no assunto e quem vai responder.'
                : ' You are in an interview context. Help the user craft natural, humanized and concise answers for easy understanding. Remember the user is a layman on the subject and will be the one answering.');

        case AI_MODE.ENGLISH_CONVERSATION:
            return `${base} Corrija suavemente erros, mas mantenha a fluidez da conversa.`;

        default:
            return base;
    }
}

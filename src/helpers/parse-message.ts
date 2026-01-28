import { Prisma } from "@prisma/client";
import { MessageDto } from "src/conversation/dtos/conversation.dto";


function isMessageArray(value: Prisma.JsonValue): value is Array<{ role: string; content: string; timestamp: string }> {
    if (!Array.isArray(value)) return false;
    return value.every(item =>
        typeof item === 'object' &&
        item !== null &&
        'role' in item &&
        'content' in item &&
        'timestamp' in item &&
        typeof item.timestamp === 'string'
    );
}


export function parseMessages(jsonValue: Prisma.JsonValue): MessageDto[] {
    if (isMessageArray(jsonValue)) {
        return jsonValue.map(msg => ({
            role: msg.role as 'user' | 'assistant' | 'system',
            content: msg.content,
            timestamp: new Date(msg.timestamp)
        }));
    }
    return [];
}
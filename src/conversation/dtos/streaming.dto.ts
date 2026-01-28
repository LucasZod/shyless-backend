export interface StreamChunk {
    type: 'start' | 'token' | 'end' | 'error';
    content?: string;
    conversationId?: string;
    messageId?: string;
    timestamp: Date;
    error?: string;
}

export interface StreamConfig {
    conversationId: string;
    userId: string;
    firebasePath?: string;
}

export type StreamCallback = (chunk: StreamChunk) => void | Promise<void>;

/**
 * Message Types
 * Defines the structure for chat messages
 */

import { AIResponse } from './aiResponse';

export type MessageRole = 'user' | 'assistant';

export interface Message {
    id: string;
    role: MessageRole;
    content: string;
    images?: string[]; // Base64 strings or URIs
    document?: {
        uri: string;
        name: string;
        mimeType: string;
    };
    aiResponse?: AIResponse;
    timestamp: number;
    isLoading?: boolean;
}

export interface ChatConversation {
    id: string;
    title: string;
    messages: Message[];
    createdAt: number;
    updatedAt: number;
}

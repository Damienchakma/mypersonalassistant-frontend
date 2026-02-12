/**
 * Groq AI Service
 * Real AI integration with Groq API
 */

import axios from 'axios';
import { AIResponseParser } from '../ai/responseParser';
import { AIResponse } from '../models/aiResponse';
import { Message } from '../models/message';
import { useSettingsStore } from '../store/settingsStore';

import { API_ENDPOINTS, MODELS } from '../constants/api';

const MODEL_NAME = MODELS.LLM;

export interface AIServiceConfig {
    mode: 'api' | 'mock';
    baseUrl?: string;
    model?: string;
}

export class AIService {
    private config: AIServiceConfig;

    constructor(config: AIServiceConfig = { mode: 'api' }) {
        this.config = config;
    }

    /**
     * Send a query to Groq AI with conversation history and stream the response
     */
    async streamQuery(
        prompt: string,
        history: Message[] = [],
        images?: string[],
        onToken?: (token: string) => void
    ): Promise<AIResponse> {
        const { systemPrompt, temperature } = useSettingsStore.getState();

        if (this.config.mode === 'mock') {
            const { getMockResponse } = await import('../ai/mockResponses');
            const response = await getMockResponse(prompt);
            if (onToken) onToken(response.content);
            return response;
        }

        // Prune history to last 20 messages to keep it fast and within limits
        const prunedHistory = history.slice(-20);

        // Determine if we need a vision model based on current or previous messages
        const hasImagesInRequest = (images && images.length > 0) ||
            prunedHistory.some(msg => msg.images && msg.images.length > 0);

        const activeModel = hasImagesInRequest ? (MODELS as any).VISION : MODELS.LLM;

        const historyMessages: any[] = prunedHistory.map(msg => {
            const contentStr = String(msg.content || '');

            // If the active model is VISION and message has images, send as array
            if (hasImagesInRequest && msg.images && msg.images.length > 0) {
                return {
                    role: (msg.role === 'user' ? 'user' : 'assistant'),
                    content: [
                        { type: 'text', text: contentStr },
                        ...msg.images.map(img => ({
                            type: 'image_url',
                            image_url: { url: img }
                        }))
                    ]
                };
            }

            // Otherwise, strictly send as a string (Required for text-only models)
            return {
                role: (msg.role === 'user' ? 'user' : 'assistant'),
                content: contentStr
            };
        });

        const safePrompt = String(prompt || '');
        let userContent: any = safePrompt;

        // Build array content only for VISION requests
        if (hasImagesInRequest && images && images.length > 0) {
            userContent = [
                { type: 'text', text: safePrompt },
                ...images.map(img => ({
                    type: 'image_url',
                    image_url: { url: img }
                }))
            ];
        }

        try {
            const response = await axios.post(API_ENDPOINTS.CHAT, {
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt || 'You are a helpful assistant.'
                    },
                    ...historyMessages,
                    {
                        role: 'user',
                        content: userContent
                    }
                ],
                model: activeModel,
                temperature: temperature,
                stream: false,
            });

            const chatCompletion = response.data;
            const fullContent = chatCompletion.choices[0]?.message?.content || '';

            // Simulate the streaming reveal at a high-end, responsive speed

            // Parse as JSON if it's a structured response
            try {
                const parsed = AIResponseParser.parse(fullContent);
                if (parsed.success && parsed.data) {
                    return parsed.data;
                }
            } catch (e) {
                // Not JSON
            }

            return {
                type: 'general',
                title: '',
                content: fullContent,
                timestamp: Date.now(),
            };
        } catch (error) {
            console.error('Groq query error:', error);
            throw error;
        }
    }

    /**
     * Send a query to Groq AI with conversation history (Legacy)
     */
    async query(prompt: string, history: Message[] = [], images?: string[]): Promise<AIResponse> {
        return this.streamQuery(prompt, history, images);
    }

    async generateTitle(userQuery: string, aiResponse?: string): Promise<string> {
        const { temperature } = useSettingsStore.getState();

        try {
            const contextContent = aiResponse
                ? `User: ${userQuery}\nAI: ${aiResponse}`
                : userQuery;

            const response = await axios.post(API_ENDPOINTS.CHAT, {
                messages: [
                    {
                        role: 'system',
                        content: 'Generate a short, descriptive title (max 6 words) for this conversation snippet. The title should summarize the topic. Do not use quotes.'
                    },
                    {
                        role: 'user',
                        content: contextContent
                    }
                ],
                model: MODEL_NAME,
                temperature: temperature,
                max_tokens: 20
            });

            const chatCompletion = response.data;
            const title = chatCompletion.choices[0]?.message?.content?.trim() || 'New Chat';
            return title.replace(/^["']|["']$/g, '');
        } catch (error) {
            console.error('Failed to generate title:', error);
            return userQuery.slice(0, 30) + (userQuery.length > 30 ? '...' : '');
        }
    }

    /**
     * Send a query using intelligent web search (auto or forced) OR RAG (Chat with Docs)
     */
    async searchQuery(
        prompt: string,
        history: Message[] = [],
        forceSearch: boolean = false,
        useRAG: boolean = false,
        onToken?: (token: string) => void
    ): Promise<AIResponse & { searchPerformed?: boolean; searchQuery?: string; sources?: any[] }> {
        try {
            // Build conversation history for context
            const conversationHistory = history.slice(-20).map(msg => ({
                role: msg.role === 'user' ? 'user' : 'assistant',
                content: String(msg.content || '')
            }));

            // Use the main chat endpoint which handles both Search and RAG
            const response = await axios.post(API_ENDPOINTS.SEARCH, { // Note: Backend route is /api/chat
                message: prompt,
                conversationHistory,
                forceSearch, // For Web Search
                useRAG // For RAG
            });

            const { data } = response.data;

            if (onToken && data.response) {
                onToken(data.response);
            }

            return {
                type: 'general',
                title: '',
                content: data.response,
                timestamp: Date.now(),
                searchPerformed: data.searchPerformed,
                searchQuery: data.searchQuery,
                sources: data.sources || []
            };
        } catch (error) {
            console.error('Search/RAG query error:', error);
            throw error;
        }
    }

    /**
     * Upload a document for RAG indexing
     */
    async uploadDocument(fileUri: string, fileName: string, fileType: string): Promise<boolean> {
        try {
            const formData = new FormData();
            formData.append('file', {
                uri: fileUri,
                name: fileName,
                type: fileType,
            } as any);

            await axios.post(API_ENDPOINTS.DOCUMENTS, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            return true;
        } catch (error) {
            console.error('Document upload error:', error);
            return false;
        }
    }

    updateConfig(config: Partial<AIServiceConfig>) {
        this.config = { ...this.config, ...config };
    }
}

// Export a singleton instance
export const aiService = new AIService();

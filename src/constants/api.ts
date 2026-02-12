
export const MODELS = {
    LLM: 'llama-3.1-8b-instant',
    VISION: 'meta-llama/llama-4-maverick-17b-128e-instruct',
    STT: 'whisper-large-v3-turbo',
    TTS: 'canopylabs/orpheus-v1-english'
};

const BASE_URL = 'http://192.168.68.109:3000/api';

export const API_ENDPOINTS = {
    CHAT: `${BASE_URL}/groq/chat`,
    STT: `${BASE_URL}/groq/stt`,
    TTS: `${BASE_URL}/groq/tts`,
    SEARCH: `${BASE_URL}/chat`, // Chat with intelligent web search
    DOCUMENTS: `${BASE_URL}/documents/upload` // Upload documents for RAG
};

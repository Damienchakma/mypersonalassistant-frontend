/**
 * AI Response Types
 * Defines the structured JSON format for all AI responses
 */

export type AIResponseType = 'concept' | 'formula' | 'roadmap' | 'graph' | 'general';

export interface GraphDataPoint {
    x: number;
    y: number;
}

export interface GraphData {
    type: 'line' | 'bar' | 'scatter' | 'pie';
    xLabel?: string;
    yLabel?: string;
    title?: string;
    data: GraphDataPoint[];
}

export interface RoadmapNode {
    id: string;
    title: string;
    description: string;
    children?: string[];
    completed?: boolean;
    status?: 'not-started' | 'in-progress' | 'completed';
}

export interface Source {
    title: string;
    url: string;
    domain: string;
    favicon: string;
}

export interface AIResponse {
    type: AIResponseType;
    title: string;
    content: string;
    formulas?: string[];
    graph?: GraphData;
    roadmap?: RoadmapNode[];
    timestamp?: number;
    sources?: Source[];
    searchPerformed?: boolean;
    searchQuery?: string;
}

export interface ParsedAIResponse {
    success: boolean;
    data?: AIResponse;
    error?: string;
}

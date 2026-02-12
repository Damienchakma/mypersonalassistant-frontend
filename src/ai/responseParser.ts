/**
 * AI Response Parser
 * Validates and parses AI JSON responses
 */

import { AIResponse, ParsedAIResponse } from '../models/aiResponse';


export class AIResponseParser {
    /**
     * Parse and validate AI response
     */
    static parse(rawResponse: string): ParsedAIResponse {
        try {
            // Try to parse as JSON
            const data = JSON.parse(rawResponse) as AIResponse;

            // Validate required fields
            if (!data.type || !data.title || !data.content) {
                return {
                    success: false,
                    error: 'Missing required fields: type, title, or content',
                };
            }

            // Validate type
            const validTypes = ['concept', 'formula', 'roadmap', 'graph', 'general'];
            if (!validTypes.includes(data.type)) {
                return {
                    success: false,
                    error: `Invalid type: ${data.type}. Must be one of: ${validTypes.join(', ')}`,
                };
            }

            // Add timestamp if not present
            data.timestamp = data.timestamp || Date.now();

            return {
                success: true,
                data,
            };
        } catch (error) {
            return {
                success: false,
                error: `Failed to parse AI response: ${error instanceof Error ? error.message : 'Unknown error'}`,
            };
        }
    }

    /**
     * Extract text content from AI response
     */
    static extractContent(response: AIResponse): string {
        const showTitle = response.title && response.title !== 'Response' && response.title !== '';
        let content = showTitle ? `**${response.title}**\n\n${response.content}` : response.content;

        if (response.formulas && response.formulas.length > 0) {
            content += '\n\n**Formulas:**\n';
            response.formulas.forEach((formula) => {
                content += `\n• ${formula}`;
            });
        }

        return content;
    }

    /**
     * Check if response has visualizations
     */
    static hasVisualizations(response: AIResponse): boolean {
        return !!(response.graph || response.roadmap);
    }
}

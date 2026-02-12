/**
 * Mock AI Responses
 * Predefined responses for offline development and testing
 */

import { AIResponse } from '../models/aiResponse';


export const mockResponses: Record<string, AIResponse> = {
    physics: {
        type: 'concept',
        title: "Newton's Laws of Motion",
        content:
            "Newton's three laws of motion describe the relationship between a body and the forces acting upon it.\n\n1. **First Law (Inertia)**: An object at rest stays at rest, and an object in motion stays in motion with the same speed and direction unless acted upon by an external force.\n\n2. **Second Law (F=ma)**: The acceleration of an object depends on the mass of the object and the amount of force applied.\n\n3. **Third Law (Action-Reaction)**: For every action, there is an equal and opposite reaction.",
        formulas: ['F = ma', 'F₁₂ = -F₂₁', 'v = u + at', 's = ut + ½at²'],
        graph: {
            type: 'line',
            title: 'Velocity vs Time',
            xLabel: 'Time (s)',
            yLabel: 'Velocity (m/s)',
            data: [
                { x: 0, y: 0 },
                { x: 1, y: 10 },
                { x: 2, y: 20 },
                { x: 3, y: 30 },
                { x: 4, y: 40 },
                { x: 5, y: 50 },
            ],
        },
    },

    math: {
        type: 'formula',
        title: 'Quadratic Formula',
        content:
            'The quadratic formula is used to solve quadratic equations of the form ax² + bx + c = 0. The solutions are given by the formula below.\n\nThis formula provides two solutions (roots) for any quadratic equation. The discriminant (b² - 4ac) determines the nature of the roots:\n\n• If b² - 4ac > 0: Two distinct real roots\n• If b² - 4ac = 0: One repeated real root\n• If b² - 4ac < 0: Two complex roots',
        formulas: ['x = (-b ± √(b² - 4ac)) / 2a', 'Discriminant: Δ = b² - 4ac'],
    },

    roadmap: {
        type: 'roadmap',
        title: 'Machine Learning Learning Path',
        content:
            'A comprehensive roadmap to learn machine learning from scratch. Follow this path step-by-step to build a strong foundation in ML.',
        roadmap: [
            {
                id: '1',
                title: 'Mathematics Fundamentals',
                description: 'Linear algebra, calculus, probability and statistics',
                status: 'not-started',
                children: ['2', '3'],
            },
            {
                id: '2',
                title: 'Programming Skills',
                description: 'Python, NumPy, Pandas, Matplotlib',
                status: 'not-started',
                children: ['4'],
            },
            {
                id: '3',
                title: 'Statistics & Probability',
                description: 'Distributions, hypothesis testing, Bayesian thinking',
                status: 'not-started',
                children: ['4'],
            },
            {
                id: '4',
                title: 'Classical Machine Learning',
                description: 'Regression, classification, clustering algorithms',
                status: 'not-started',
                children: ['5'],
            },
            {
                id: '5',
                title: 'Deep Learning',
                description: 'Neural networks, CNNs, RNNs, Transformers',
                status: 'not-started',
                children: ['6'],
            },
            {
                id: '6',
                title: 'Specialized Topics',
                description: 'NLP, Computer Vision, Reinforcement Learning',
                status: 'not-started',
            },
        ],
    },

    chemistry: {
        type: 'concept',
        title: 'Periodic Table Trends',
        content:
            'The periodic table shows clear trends in element properties:\n\n**Atomic Radius**: Decreases left to right, increases top to bottom\n\n**Ionization Energy**: Increases left to right, decreases top to bottom\n\n**Electronegativity**: Increases left to right, decreases top to bottom\n\nThese trends are due to the changing effective nuclear charge and electron shielding as you move through the periodic table.',
        graph: {
            type: 'line',
            title: 'Atomic Radius Trend',
            xLabel: 'Atomic Number',
            yLabel: 'Atomic Radius (pm)',
            data: [
                { x: 1, y: 53 },
                { x: 3, y: 167 },
                { x: 11, y: 190 },
                { x: 19, y: 243 },
                { x: 37, y: 265 },
            ],
        },
    },

    default: {
        type: 'general',
        title: 'AI Knowledge Assistant',
        content:
            "Hello! I'm your AI knowledge assistant. I can help you with:\n\n• **Math**: Formulas, equations, problem-solving\n• **Science**: Physics, chemistry, biology concepts\n• **Learning Roadmaps**: Step-by-step learning paths\n• **Graphs**: Visual data representations\n\nTry asking me about Newton's laws, quadratic formulas, or machine learning!",
    },
};

/**
 * Get a mock response based on query keywords
 */
export function getMockResponse(query: string): AIResponse {
    const lowerQuery = query.toLowerCase();

    if (lowerQuery.includes('newton') || lowerQuery.includes('physics') || lowerQuery.includes('force')) {
        return mockResponses.physics;
    }

    if (lowerQuery.includes('quadratic') || lowerQuery.includes('formula') || lowerQuery.includes('math')) {
        return mockResponses.math;
    }

    if (lowerQuery.includes('machine learning') || lowerQuery.includes('roadmap') || lowerQuery.includes('learn')) {
        return mockResponses.roadmap;
    }

    if (lowerQuery.includes('chemistry') || lowerQuery.includes('periodic') || lowerQuery.includes('atom')) {
        return mockResponses.chemistry;
    }

    return mockResponses.default;
}

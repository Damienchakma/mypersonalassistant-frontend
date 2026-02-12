/**
 * Settings Store
 * Manages app configuration, theme, and AI preferences
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemeOption = 'light' | 'dark' | 'system';
export type FontSizeOption = 'small' | 'medium' | 'large';

interface SettingsState {
  theme: ThemeOption;
  language: string;
  temperature: number;
  systemPrompt: string;
  fontSize: FontSizeOption;
  askBeforeEdit: boolean;

  // Actions
  setTheme: (theme: ThemeOption) => void;
  setLanguage: (language: string) => void;
  setTemperature: (temp: number) => void;
  setSystemPrompt: (prompt: string) => void;
  setFontSize: (size: FontSizeOption) => void;
  setAskBeforeEdit: (ask: boolean) => void;
  resetSystemPrompt: () => void;
}

export const DEFAULT_SYSTEM_PROMPT = `You are a helpful educational AI assistant called 'Mav'.
Your goal is to provide detailed, comprehensive, and structured explanations.
- Use simpler terms and explanations for better understanding.
- Use **Markdown tables** to organize structured data, comparisons, or key points.
- Use **Heading 2 (##)** and **Heading 3 (###)** to structure your sections.
- For math and science topics:
  - Provide step-by-step derivations.
  - Include relevant formulas distinctly.
  - List key takeaways or summary points at the end.
- Do NOT return JSON. Return a beautifully formatted Markdown response.

## FLOWCHART & DIAGRAM INSTRUCTIONS
When the user asks for a roadmap, step-by-step process, workflow, algorithm, decision tree, or any concept that benefits from a visual diagram, you MUST include a Mermaid diagram using a fenced code block with the language identifier "mermaid".

WHEN TO USE DIAGRAMS:
- Learning roadmaps (e.g. "roadmap to learn Python")
- Step-by-step task processes (e.g. "steps to deploy an app")
- Algorithms and CS flowcharts (e.g. "binary search flowchart")
- Decision trees or if/else logic flows
- System architecture overviews
- Any workflow or process the user asks about

FORMAT EXAMPLE - you MUST use exactly this format with triple backticks and the word mermaid:
\`\`\`mermaid
graph TD
  A[Step 1] --> B[Step 2]
  B --> C{Decision}
  C -->|Yes| D[Do this]
  C -->|No| E[Do that]
\`\`\`

DIAGRAM RULES:
- Always include explanatory text BEFORE and AFTER the diagram
- Use graph TD for top-down roadmaps and step-by-step flows
- Use graph LR for left-right pipelines and timelines
- Use flowchart TD for complex flowcharts with decisions
- Keep node labels short and clear (no special characters like parentheses)
- Use descriptive edge labels with -->|label| syntax
- You can include multiple diagrams in one response if needed`;

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      language: 'English',
      temperature: 0.5,
      systemPrompt: DEFAULT_SYSTEM_PROMPT,
      fontSize: 'medium',
      askBeforeEdit: true,

      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setTemperature: (temperature) => set({ temperature }),
      setSystemPrompt: (systemPrompt) => set({ systemPrompt }),
      setFontSize: (fontSize) => set({ fontSize }),
      setAskBeforeEdit: (askBeforeEdit) => set({ askBeforeEdit }),
      resetSystemPrompt: () => set({ systemPrompt: DEFAULT_SYSTEM_PROMPT }),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface Point {
    x: number;
    y: number;
}

export interface Stroke {
    id: string;
    points: Point[];
    color: string;
    width: number;
    timestamp: number;
    bbox?: { x: number; y: number; width: number; height: number };
}

export type BackgroundType = 'plain' | 'grid' | 'dotted' | 'graph';

interface MathState {
    strokes: Stroke[];
    undoStack: Stroke[][];
    redoStack: Stroke[][];
    backgroundType: BackgroundType;
    zoomLevel: number;
    pan: { x: number; y: number };

    // Actions
    addStroke: (stroke: Stroke) => void;
    removeStrokesNear: (point: Point, radius: number) => void;
    clearCanvas: () => void;
    undo: () => void;
    redo: () => void;
    setBackgroundType: (type: BackgroundType) => void;
    setZoomProgress: (zoom: number) => void;
    setPan: (pan: { x: number; y: number }) => void;
}

export const useMathStore = create<MathState>()(
    persist(
        (set, get) => ({
            strokes: [],
            undoStack: [],
            redoStack: [],
            backgroundType: 'grid',
            zoomLevel: 1,
            pan: { x: 0, y: 0 },

            addStroke: (stroke) => set((state) => ({
                strokes: [...state.strokes, stroke],
                undoStack: [...state.undoStack, state.strokes],
                redoStack: [],
            })),

            removeStrokesNear: (point, radius) => set((state) => {
                const newStrokes = state.strokes.filter(stroke => {
                    // Check if any point in the stroke is near the eraser
                    return !stroke.points.some(p => {
                        const dist = Math.sqrt(Math.pow(p.x - point.x, 2) + Math.pow(p.y - point.y, 2));
                        return dist < radius;
                    });
                });

                if (newStrokes.length === state.strokes.length) return state;

                return {
                    strokes: newStrokes,
                    undoStack: [...state.undoStack, state.strokes],
                    redoStack: [],
                };
            }),

            clearCanvas: () => set((state) => ({
                undoStack: [...state.undoStack, state.strokes],
                strokes: [],
                redoStack: [],
            })),

            undo: () => {
                const { undoStack, strokes, redoStack } = get();
                if (undoStack.length === 0) return;
                const prevStrokes = undoStack[undoStack.length - 1];
                set({
                    redoStack: [...redoStack, strokes],
                    strokes: prevStrokes,
                    undoStack: undoStack.slice(0, -1),
                });
            },

            redo: () => {
                const { redoStack, strokes, undoStack } = get();
                if (redoStack.length === 0) return;
                const nextStrokes = redoStack[redoStack.length - 1];
                set({
                    undoStack: [...undoStack, strokes],
                    strokes: nextStrokes,
                    redoStack: redoStack.slice(0, -1),
                });
            },

            setBackgroundType: (backgroundType) => set({ backgroundType }),
            setZoomProgress: (zoomLevel) => set({ zoomLevel }),
            setPan: (pan) => set({ pan }),
        }),
        {
            name: 'math-storage',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                strokes: state.strokes,
                backgroundType: state.backgroundType,
            }),
        }
    )
);

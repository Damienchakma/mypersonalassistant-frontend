import {
    Canvas,
    Group,
    Line,
    Path,
    Points,
    Skia,
    useCanvasRef
} from '@shopify/react-native-skia';
import React, { useCallback, useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import {
    Gesture,
    GestureDetector
} from 'react-native-gesture-handler';
import {
    runOnJS,
    useDerivedValue,
    useSharedValue,
} from 'react-native-reanimated';
import { Point, Stroke, useMathStore } from '../store/mathStore';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Props {
    tool: 'pencil' | 'eraser' | 'lasso';
}

export function MathCanvas({ tool }: Props) {
    const { strokes, addStroke, removeStrokesNear, backgroundType } = useMathStore();
    const currentPoints = useSharedValue<Point[]>([]);
    const canvasRef = useCanvasRef();

    // Scale and Translation for Infinite Canvas
    const scale = useSharedValue(1);
    const savedScale = useSharedValue(1);
    const translationX = useSharedValue(0);
    const translationY = useSharedValue(0);
    const savedTranslationX = useSharedValue(0);
    const savedTranslationY = useSharedValue(0);

    // Derived path for the current active stroke
    const activePath = useDerivedValue(() => {
        const points = currentPoints.value;
        const path = Skia.Path.Make();
        if (points.length < 2) return path;

        path.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
            const xc = (points[i].x + (points[i - 1]?.x ?? points[i].x)) / 2;
            const yc = (points[i].y + (points[i - 1]?.y ?? points[i].y)) / 2;
            path.quadTo(points[i - 1].x, points[i - 1].y, xc, yc);
        }
        return path;
    });

    const onStrokeComplete = useCallback((points: Point[]) => {
        if (points.length < 2) return;

        const stroke: Stroke = {
            id: Math.random().toString(36).substring(7),
            points: points,
            color: '#000000',
            width: 2,
            timestamp: Date.now(),
        };
        addStroke(stroke);
    }, [addStroke]);

    const onEraserMove = useCallback((point: Point) => {
        removeStrokesNear(point, 20);
    }, [removeStrokesNear]);

    // Drawing/Eraser Gesture (One finger)
    const panGesture = Gesture.Pan()
        .minPointers(1)
        .maxPointers(1)
        .onStart((g) => {
            const x = (g.x - translationX.value) / scale.value;
            const y = (g.y - translationY.value) / scale.value;
            if (tool === 'pencil') {
                currentPoints.value = [{ x, y }];
            } else if (tool === 'eraser') {
                runOnJS(onEraserMove)({ x, y });
            }
        })
        .onUpdate((g) => {
            const x = (g.x - translationX.value) / scale.value;
            const y = (g.y - translationY.value) / scale.value;
            if (tool === 'pencil') {
                // Keep the array update on the UI thread
                const newPoints = currentPoints.value.concat({ x, y });
                currentPoints.value = newPoints;
            } else if (tool === 'eraser') {
                runOnJS(onEraserMove)({ x, y });
            }
        })
        .onEnd(() => {
            if (tool === 'pencil') {
                const points = [...currentPoints.value];
                currentPoints.value = [];
                runOnJS(onStrokeComplete)(points);
            }
        });

    // Navigation Gestures (Two fingers)
    const pinchGesture = Gesture.Pinch()
        .onUpdate((g) => {
            scale.value = savedScale.value * g.scale;
        })
        .onEnd(() => {
            savedScale.value = scale.value;
        });

    const dragGesture = Gesture.Pan()
        .minPointers(2)
        .onUpdate((g) => {
            translationX.value = savedTranslationX.value + g.translationX;
            translationY.value = savedTranslationY.value + g.translationY;
        })
        .onEnd(() => {
            savedTranslationX.value = translationX.value;
            savedTranslationY.value = translationY.value;
        });

    const composedGestures = Gesture.Race(panGesture, Gesture.Simultaneous(pinchGesture, dragGesture));

    // Convert stored stroke points to SkPath
    const strokePaths = useMemo(() => {
        return strokes.map((stroke) => {
            const path = Skia.Path.Make();
            if (stroke.points.length > 0) {
                path.moveTo(stroke.points[0].x, stroke.points[0].y);
                for (let i = 1; i < stroke.points.length; i++) {
                    const xc = (stroke.points[i].x + stroke.points[i - 1].x) / 2;
                    const yc = (stroke.points[i].y + stroke.points[i - 1].y) / 2;
                    path.quadTo(stroke.points[i - 1].x, stroke.points[i - 1].y, xc, yc);
                }
            }
            return { id: stroke.id, path, color: stroke.color, width: stroke.width };
        });
    }, [strokes]);

    // Rendering Background Pattern
    const BackgroundPattern = () => {
        const gridSize = 40 * scale.value;
        const startX = translationX.value % gridSize;
        const startY = translationY.value % gridSize;
        const columns = Math.ceil(SCREEN_WIDTH / gridSize) + 1;
        const rows = Math.ceil(SCREEN_HEIGHT / gridSize) + 1;

        if (backgroundType === 'plain') return null;

        if (backgroundType === 'dotted') {
            const dots: any[] = [];
            for (let i = 0; i < columns; i++) {
                for (let j = 0; j < rows; j++) {
                    dots.push(Skia.Point(startX + i * gridSize, startY + j * gridSize));
                }
            }
            return <Points points={dots} mode="points" color="rgba(0,0,0,0.1)" strokeWidth={2} />;
        }

        return (
            <Group>
                {[...Array(columns)].map((_, i) => (
                    <Line
                        key={`v-${i}`}
                        p1={Skia.Point(startX + i * gridSize, 0)}
                        p2={Skia.Point(startX + i * gridSize, SCREEN_HEIGHT)}
                        color={backgroundType === 'graph' ? "rgba(0,100,255,0.05)" : "rgba(0,0,0,0.05)"}
                        strokeWidth={1}
                    />
                ))}
                {[...Array(rows)].map((_, i) => (
                    <Line
                        key={`h-${i}`}
                        p1={Skia.Point(0, startY + i * gridSize)}
                        p2={Skia.Point(SCREEN_WIDTH, startY + i * gridSize)}
                        color={backgroundType === 'graph' ? "rgba(0,100,255,0.05)" : "rgba(0,0,0,0.05)"}
                        strokeWidth={1}
                    />
                ))}
            </Group>
        );
    };

    return (
        <View style={styles.container}>
            <GestureDetector gesture={composedGestures}>
                <View style={styles.container}>
                    <Canvas style={styles.canvas} ref={canvasRef}>
                        <BackgroundPattern />
                        <Group transform={[{ translateX: translationX.value }, { translateY: translationY.value }, { scale: scale.value }]}>
                            {strokePaths.map((s) => (
                                <Path
                                    key={s.id}
                                    path={s.path}
                                    color={s.color}
                                    style="stroke"
                                    strokeWidth={s.width}
                                    strokeCap="round"
                                    strokeJoin="round"
                                />
                            ))}
                            <Path
                                path={activePath}
                                color="#000000"
                                style="stroke"
                                strokeWidth={2}
                                strokeCap="round"
                                strokeJoin="round"
                            />
                        </Group>
                    </Canvas>
                </View>
            </GestureDetector>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    canvas: {
        flex: 1,
    },
});

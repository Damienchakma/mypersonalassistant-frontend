import { Ionicons } from '@expo/vector-icons';
import * as ImageManipulator from 'expo-image-manipulator';
import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    Image,
    Modal,
    PanResponder,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Svg, { Defs, Mask, Path, Rect } from 'react-native-svg';
import ViewShot from 'react-native-view-shot';
import { BorderRadius, Spacing } from '../constants';
import { useTheme } from '../hooks/useTheme';

interface ImageEditorProps {
    visible: boolean;
    imageUri: string | null;
    initialMode: 'draw' | 'crop';
    onClose: () => void;
    onSave: (editedUri: string) => void;
}

interface DrawPath {
    segments: string[];
    color: string;
}

const COLORS = ['#FF3B30', '#FFCC00', '#4CD964', '#007AFF', '#5856D6', '#FFFFFF', '#000000'];
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function ImageEditor({ visible, imageUri, initialMode, onClose, onSave }: ImageEditorProps) {
    const { colors } = useTheme();
    const viewShotRef = useRef<ViewShot>(null);

    const [mode, setMode] = useState<'draw' | 'crop'>(initialMode);
    const [paths, setPaths] = useState<DrawPath[]>([]);
    const [currentPath, setCurrentPath] = useState<string[]>([]);
    const [currentColor, setCurrentColor] = useState(COLORS[0]);
    const [isSaving, setIsSaving] = useState(false);

    // Crop state
    const [cropRect, setCropRect] = useState({
        x: 50,
        y: 100,
        width: SCREEN_WIDTH - 100,
        height: SCREEN_WIDTH - 100
    });

    // Refs to avoid stale closures in PanResponder
    const modeRef = useRef(mode);
    const cropRectRef = useRef(cropRect);
    const currentColorRef = useRef(currentColor);
    const currentPathRef = useRef<string[]>([]);
    const activeHandle = useRef<string | null>(null);
    const startPos = useRef({ x: 0, y: 0, rect: { ...cropRect } });

    const topBarOffset = Platform.OS === 'ios' ? 100 : 70;

    useEffect(() => { modeRef.current = mode; }, [mode]);
    useEffect(() => { cropRectRef.current = cropRect; }, [cropRect]);
    useEffect(() => { currentColorRef.current = currentColor; }, [currentColor]);

    useEffect(() => {
        if (visible) {
            setMode(initialMode);
            setPaths([]);
            setCurrentPath([]);
            currentPathRef.current = [];
        }
    }, [visible, initialMode]);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: (evt, gestureState) => {
                const { locationX, locationY } = evt.nativeEvent;

                if (modeRef.current === 'draw') {
                    const startPoint = `M${locationX},${locationY}`;
                    currentPathRef.current = [startPoint];
                    setCurrentPath([startPoint]);
                } else {
                    const { x, y, width, height } = cropRectRef.current;
                    const handleSize = 40;
                    const surfaceY = locationY + topBarOffset; // Adjust back to screen-relative Y comparison

                    // Hit testing for handles
                    if (Math.abs(locationX - x) < handleSize && Math.abs(locationY - (y - topBarOffset)) < handleSize) {
                        activeHandle.current = 'tl';
                    } else if (Math.abs(locationX - (x + width)) < handleSize && Math.abs(locationY - (y - topBarOffset)) < handleSize) {
                        activeHandle.current = 'tr';
                    } else if (Math.abs(locationX - x) < handleSize && Math.abs(locationY - (y + height - topBarOffset)) < handleSize) {
                        activeHandle.current = 'bl';
                    } else if (Math.abs(locationX - (x + width)) < handleSize && Math.abs(locationY - (y + height - topBarOffset)) < handleSize) {
                        activeHandle.current = 'br';
                    } else {
                        activeHandle.current = null;
                    }
                    startPos.current = { x: locationX, y: locationY, rect: { ...cropRectRef.current } };
                }
            },
            onPanResponderMove: (evt, gestureState) => {
                const { locationX, locationY } = evt.nativeEvent;

                if (modeRef.current === 'draw') {
                    const nextPoint = `L${locationX},${locationY}`;
                    currentPathRef.current.push(nextPoint);
                    // Update state less frequently or use a smooth path
                    setCurrentPath([...currentPathRef.current]);
                } else {
                    const { dx, dy } = gestureState;
                    const { rect } = startPos.current;
                    const minSize = 50;

                    if (!activeHandle.current) {
                        const newRect = {
                            ...rect,
                            x: Math.max(0, Math.min(SCREEN_WIDTH - rect.width, rect.x + dx)),
                            y: Math.max(topBarOffset, Math.min(SCREEN_HEIGHT - 170 - rect.height, rect.y + dy))
                        };
                        setCropRect(newRect);
                    } else {
                        let newRect = { ...rect };
                        const handle = activeHandle.current;

                        if (handle === 'tl') {
                            const newX = Math.max(0, Math.min(rect.x + rect.width - minSize, rect.x + dx));
                            const newY = Math.max(topBarOffset, Math.min(rect.y + rect.height - minSize, rect.y + dy));
                            newRect.width = rect.width - (newX - rect.x);
                            newRect.height = rect.height - (newY - rect.y);
                            newRect.x = newX;
                            newRect.y = newY;
                        } else if (handle === 'tr') {
                            newRect.width = Math.max(minSize, Math.min(SCREEN_WIDTH - rect.x, rect.width + dx));
                            const newY = Math.max(topBarOffset, Math.min(rect.y + rect.height - minSize, rect.y + dy));
                            newRect.height = rect.height - (newY - rect.y);
                            newRect.y = newY;
                        } else if (handle === 'bl') {
                            const newX = Math.max(0, Math.min(rect.x + rect.width - minSize, rect.x + dx));
                            newRect.width = rect.width - (newX - rect.x);
                            newRect.x = newX;
                            newRect.height = Math.max(minSize, Math.min(SCREEN_HEIGHT - 170 - rect.y, rect.height + dy));
                        } else if (handle === 'br') {
                            newRect.width = Math.max(minSize, Math.min(SCREEN_WIDTH - rect.x, rect.width + dx));
                            newRect.height = Math.max(minSize, Math.min(SCREEN_HEIGHT - 170 - rect.y, rect.height + dy));
                        }
                        setCropRect(newRect);
                    }
                }
            },
            onPanResponderRelease: () => {
                if (modeRef.current === 'draw' && currentPathRef.current.length > 1) {
                    const newPath = { segments: [...currentPathRef.current], color: currentColorRef.current };
                    setPaths(prev => [...prev, newPath]);
                }
                setCurrentPath([]);
                currentPathRef.current = [];
                activeHandle.current = null;
            },
        })
    ).current;

    const handleUndo = () => {
        setPaths(prev => prev.slice(0, -1));
    };

    const handleClear = () => {
        setPaths([]);
        setCurrentPath([]);
        currentPathRef.current = [];
    };

    const handleSave = async () => {
        if (!imageUri) return;
        setIsSaving(true);
        try {
            if (!viewShotRef.current) return;
            const drawingsUri = await (viewShotRef.current as any).capture();
            const imgResult = await ImageManipulator.manipulateAsync(drawingsUri, [], {});

            const { x, y, width, height } = cropRect;
            const offset = Platform.OS === 'ios' ? 100 : 70;

            const cropped = await ImageManipulator.manipulateAsync(
                drawingsUri,
                [{
                    crop: {
                        originX: (x / SCREEN_WIDTH) * imgResult.width,
                        originY: ((y - offset) / (SCREEN_HEIGHT - (offset + 100))) * imgResult.height,
                        width: (width / SCREEN_WIDTH) * imgResult.width,
                        height: (height / (SCREEN_HEIGHT - (offset + 100))) * imgResult.height,
                    }
                }],
                { format: ImageManipulator.SaveFormat.JPEG }
            );

            onSave(cropped.uri);
            onClose();
        } catch (error) {
            console.error('Failed to save image:', error);
        } finally {
            setIsSaving(false);
        }
    };

    if (!imageUri) return null;

    return (
        <Modal visible={visible} animationType="slide" transparent={false}>
            <View style={[styles.container, { backgroundColor: '#000' }]}>
                {/* Top Bar */}
                <View style={styles.topBar}>
                    <TouchableOpacity onPress={onClose} style={styles.iconButton}>
                        <Ionicons name="close" size={28} color="#FFF" />
                    </TouchableOpacity>

                    <View style={styles.modeSwitcher}>
                        <TouchableOpacity
                            style={[styles.modeButton, mode === 'draw' && styles.activeMode]}
                            onPress={() => setMode('draw')}
                        >
                            <Ionicons name="create" size={20} color="#FFF" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modeButton, mode === 'crop' && styles.activeMode]}
                            onPress={() => setMode('crop')}
                        >
                            <Ionicons name="crop" size={20} color="#FFF" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.topActions}>
                        {mode === 'draw' && (
                            <>
                                <TouchableOpacity onPress={handleUndo} disabled={paths.length === 0} style={styles.iconButton}>
                                    <Ionicons name="arrow-undo" size={24} color={paths.length === 0 ? '#666' : '#FFF'} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleClear} disabled={paths.length === 0} style={styles.iconButton}>
                                    <Ionicons name="trash-outline" size={24} color={paths.length === 0 ? '#666' : '#FFF'} />
                                </TouchableOpacity>
                            </>
                        )}
                        <TouchableOpacity onPress={handleSave} style={styles.saveButton} disabled={isSaving}>
                            <Text style={styles.saveText}>{isSaving ? 'Saving...' : 'Done'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Editor Surface */}
                <View style={styles.editorSurface}>
                    <ViewShot ref={viewShotRef} options={{ format: 'jpg', quality: 0.8 }} style={styles.captureContainer}>
                        <Image source={{ uri: imageUri }} style={styles.image} resizeMode="contain" />

                        {/* Drawing Layer */}
                        <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
                            {paths.map((path, index) => (
                                <Path
                                    key={`path-${index}`}
                                    d={path.segments.join(' ')}
                                    stroke={path.color}
                                    strokeWidth={4}
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            ))}
                            {currentPath.length > 0 && (
                                <Path
                                    d={currentPath.join(' ')}
                                    stroke={currentColor}
                                    strokeWidth={4}
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            )}
                        </Svg>
                    </ViewShot>

                    {/* Crop Overlay */}
                    <View
                        style={[StyleSheet.absoluteFill, { opacity: mode === 'crop' ? 1 : 0.2 }]}
                        pointerEvents="none"
                    >
                        <Svg style={StyleSheet.absoluteFill}>
                            <Defs>
                                <Mask id="crop-mask">
                                    <Rect width="100%" height="100%" fill="white" />
                                    <Rect
                                        x={cropRect.x}
                                        y={cropRect.y - topBarOffset}
                                        width={cropRect.width}
                                        height={cropRect.height}
                                        fill="black"
                                    />
                                </Mask>
                            </Defs>
                            <Rect width="100%" height="100%" fill="rgba(0,0,0,0.7)" mask="url(#crop-mask)" />
                            <Rect
                                x={cropRect.x}
                                y={cropRect.y - topBarOffset}
                                width={cropRect.width}
                                height={cropRect.height}
                                stroke="white"
                                strokeWidth={2}
                                fill="none"
                            />
                            {/* Handles */}
                            {mode === 'crop' && (
                                <>
                                    <Rect x={cropRect.x - 10} y={cropRect.y - topBarOffset - 10} width={20} height={20} fill="white" />
                                    <Rect x={cropRect.x + cropRect.width - 10} y={cropRect.y - topBarOffset - 10} width={20} height={20} fill="white" />
                                    <Rect x={cropRect.x - 10} y={cropRect.y + cropRect.height - topBarOffset - 10} width={20} height={20} fill="white" />
                                    <Rect x={cropRect.x + cropRect.width - 10} y={cropRect.y + cropRect.height - topBarOffset - 10} width={20} height={20} fill="white" />
                                </>
                            )}
                        </Svg>
                    </View>

                    {/* Gesture Layer - This View handles ALL interactions to avoid coordinate issues */}
                    <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />
                </View>

                {/* Bottom Bar */}
                <View style={styles.bottomBar}>
                    {mode === 'draw' ? (
                        <View style={styles.colorPicker}>
                            {COLORS.map((color) => (
                                <TouchableOpacity
                                    key={color}
                                    onPress={() => setCurrentColor(color)}
                                    style={[
                                        styles.colorOption,
                                        { backgroundColor: color },
                                        currentColor === color && styles.activeColor
                                    ]}
                                />
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.infoText}>Drag corners to resize • Drag center to move</Text>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        height: Platform.OS === 'ios' ? 100 : 70,
        backgroundColor: '#000',
    },
    modeSwitcher: {
        flexDirection: 'row',
        backgroundColor: '#333',
        borderRadius: BorderRadius.full,
        padding: 4,
        gap: 4,
    },
    modeButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeMode: { backgroundColor: '#555' },
    topActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    iconButton: { padding: Spacing.sm },
    saveButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
    },
    saveText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
    editorSurface: {
        flex: 1,
        backgroundColor: '#111',
    },
    captureContainer: { flex: 1 },
    image: { width: '100%', height: '100%' },
    bottomBar: {
        paddingBottom: Platform.OS === 'ios' ? 40 : 20,
        paddingTop: 20,
        alignItems: 'center',
        backgroundColor: '#000',
    },
    colorPicker: {
        flexDirection: 'row',
        gap: Spacing.md,
        paddingHorizontal: Spacing.xl,
    },
    colorOption: {
        width: 32,
        height: 32,
        borderRadius: 16,
    },
    activeColor: { borderColor: '#FFF', borderWidth: 2 },
    infoText: { color: '#888', fontSize: 14, fontWeight: '500' },
});

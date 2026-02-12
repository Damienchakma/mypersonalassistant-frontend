import { Ionicons } from '@expo/vector-icons';
import * as NavigationBar from 'expo-navigation-bar';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { MathCanvas } from '../src/components/MathCanvas';
import { BorderRadius, Spacing, Typography } from '../src/constants';
import { useTheme } from '../src/hooks/useTheme';
import { BackgroundType, useMathStore } from '../src/store/mathStore';

export default function MathNotesScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const {
        undo,
        redo,
        clearCanvas,
        backgroundType,
        setBackgroundType,
        strokes
    } = useMathStore();

    const [activeTool, setActiveTool] = useState<'pencil' | 'eraser' | 'lasso'>('pencil');

    useEffect(() => {
        if (Platform.OS === 'android') {
            // Hide navigation bar on Android
            NavigationBar.setVisibilityAsync('hidden');
            NavigationBar.setBehaviorAsync('inset-touch');

            return () => {
                // Restore navigation bar when leaving
                NavigationBar.setVisibilityAsync('visible');
            };
        }
    }, []);

    const backgrounds: { type: BackgroundType; icon: any }[] = [
        { type: 'plain', icon: 'square-outline' },
        { type: 'grid', icon: 'grid-outline' },
        { type: 'dotted', icon: 'ellipsis-horizontal-outline' },
        { type: 'graph', icon: 'apps-outline' },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar hidden={true} />
            {/* Toolbar */}
            <View style={[styles.toolbar, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
                <View style={styles.toolbarLeft}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                        <Ionicons name="chevron-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => router.push('/(tabs)')}
                        style={[styles.chatButton, { backgroundColor: colors.primary + '15' }]}
                    >
                        <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.primary} />
                        <Text style={[styles.chatButtonText, { color: colors.primary }]}>Chat</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.toolbarCenter}>
                    <TouchableOpacity
                        style={[styles.toolButton, activeTool === 'pencil' && { backgroundColor: colors.surfaceElevated }]}
                        onPress={() => setActiveTool('pencil')}
                    >
                        <Ionicons name="pencil" size={20} color={activeTool === 'pencil' ? colors.primary : colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.toolButton, activeTool === 'eraser' && { backgroundColor: colors.surfaceElevated }]}
                        onPress={() => setActiveTool('eraser')}
                    >
                        <Ionicons name="eraser-outline" size={20} color={activeTool === 'eraser' ? colors.primary : colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.toolButton, activeTool === 'lasso' && { backgroundColor: colors.surfaceElevated }]}
                        onPress={() => setActiveTool('lasso')}
                    >
                        <Ionicons name="color-filter-outline" size={20} color={activeTool === 'lasso' ? colors.primary : colors.textSecondary} />
                    </TouchableOpacity>
                </View>

                <View style={styles.toolbarRight}>
                    <TouchableOpacity onPress={undo} style={styles.iconButton}>
                        <Ionicons name="arrow-undo-outline" size={22} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={redo} style={styles.iconButton}>
                        <Ionicons name="arrow-redo-outline" size={22} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => clearCanvas()} style={styles.iconButton}>
                        <Ionicons name="trash-outline" size={22} color={colors.error} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Canvas Area */}
            <View style={styles.canvasContainer}>
                <MathCanvas tool={activeTool} />
            </View>

            {/* Bottom Controls */}
            <View style={[styles.bottomBar, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
                <View style={styles.backgroundSelector}>
                    {backgrounds.map((bg) => (
                        <TouchableOpacity
                            key={bg.type}
                            onPress={() => setBackgroundType(bg.type)}
                            style={[
                                styles.bgButton,
                                backgroundType === bg.type && { borderColor: colors.primary, borderWidth: 2 }
                            ]}
                        >
                            <Ionicons name={bg.icon} size={18} color={backgroundType === bg.type ? colors.primary : colors.textSecondary} />
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.stats}>
                    <Text style={{ color: colors.textTertiary, fontSize: 12 }}>
                        {strokes.length} Strokes
                    </Text>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    toolbar: {
        height: 60,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.md,
        borderBottomWidth: 1,
        ...Platform.select({
            ios: { paddingTop: 0 },
            android: { paddingTop: 0 },
        }),
    },
    toolbarLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    toolbarCenter: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: BorderRadius.lg,
        padding: 4,
    },
    toolbarRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    chatButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 6,
        borderRadius: BorderRadius.full,
        gap: 6,
    },
    chatButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    title: {
        ...Typography.subtitle,
        fontSize: 18,
    },
    iconButton: {
        padding: Spacing.xs,
    },
    toolButton: {
        width: 40,
        height: 40,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    canvasContainer: {
        flex: 1,
        overflow: 'hidden',
    },
    bottomBar: {
        height: 60,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg,
        borderTopWidth: 1,
    },
    backgroundSelector: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    bgButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.03)',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    stats: {
        paddingHorizontal: Spacing.sm,
    }
});

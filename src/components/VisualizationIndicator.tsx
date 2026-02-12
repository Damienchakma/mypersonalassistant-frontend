/**
 * VisualizationIndicator Component - Modern Design
 * Sleek badges for graphs and roadmaps
 */

import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BorderRadius, Spacing, Typography } from '../constants';
import { useTheme } from '../hooks/useTheme';
import { GraphData, RoadmapNode } from '../models/aiResponse';

interface VisualizationIndicatorProps {
    graph?: GraphData;
    roadmap?: RoadmapNode[];
    onPress?: () => void;
}

export function VisualizationIndicator({
    graph,
    roadmap,
    onPress,
}: VisualizationIndicatorProps) {
    const { colors } = useTheme();

    if (!graph && !roadmap) return null;

    return (
        <View style={styles.container}>
            {graph && (
                <TouchableOpacity
                    style={[styles.badge, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                    onPress={onPress}
                    activeOpacity={0.7}
                >
                    <Text style={styles.icon}>📊</Text>
                    <Text style={[styles.text, { color: colors.primary }]}>
                        {graph.title || `${(graph.type || 'graph').charAt(0).toUpperCase() + (graph.type || 'graph').slice(1)} Chart`}
                    </Text>
                </TouchableOpacity>
            )}

            {roadmap && (
                <TouchableOpacity
                    style={[styles.badge, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                    onPress={onPress}
                    activeOpacity={0.7}
                >
                    <Text style={styles.icon}>🗺️</Text>
                    <Text style={[styles.text, { color: colors.success }]}>
                        Learning Roadmap · {roadmap.length} steps
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: Spacing.md,
        gap: Spacing.sm,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        gap: Spacing.sm,
    },
    icon: {
        fontSize: 16,
    },
    text: {
        ...Typography.body,
        fontSize: 14,
        fontWeight: '500',
    },
});

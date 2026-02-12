import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Image,
    LayoutAnimation,
    Linking,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    UIManager,
    View
} from 'react-native';
import { BorderRadius, Spacing, Typography } from '../constants';
import { useTheme } from '../hooks/useTheme';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

export interface Source {
    title: string;
    url: string;
    domain: string;
    favicon: string;
}

interface SourcesCardProps {
    sources: Source[];
}

export function SourcesCard({ sources }: SourcesCardProps) {
    const { colors } = useTheme();
    const [isExpanded, setIsExpanded] = useState(false);

    if (!sources || sources.length === 0) {
        return null;
    }

    const handleToggle = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsExpanded(!isExpanded);
    };

    const handleSourcePress = (url: string) => {
        Linking.openURL(url).catch(err => console.error('Failed to open URL:', err));
    };

    return (
        <View style={styles.container}>
            {/* Collapsed: Flat bar with source count */}
            <TouchableOpacity
                style={[styles.collapsedBar, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={handleToggle}
                activeOpacity={0.7}
            >
                <View style={styles.barLeft}>
                    <Ionicons name="globe-outline" size={16} color={colors.primary} />
                    <Text style={[styles.barText, { color: colors.text }]}>
                        Sources
                    </Text>
                    <View style={[styles.countBadge, { backgroundColor: colors.primary + '20' }]}>
                        <Text style={[styles.countText, { color: colors.primary }]}>
                            {sources.length}
                        </Text>
                    </View>
                </View>
                <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={colors.textSecondary}
                />
            </TouchableOpacity>

            {/* Expanded: Show all sources */}
            {isExpanded && (
                <View style={[styles.expandedContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    {sources.map((source, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.sourceItem, { borderBottomColor: colors.border }]}
                            onPress={() => handleSourcePress(source.url)}
                            activeOpacity={0.7}
                        >
                            <Image
                                source={{ uri: source.favicon }}
                                style={styles.favicon}
                                defaultSource={{ uri: 'https://www.google.com/favicon.ico' }}
                            />
                            <View style={styles.sourceInfo}>
                                <Text
                                    style={[styles.sourceTitle, { color: colors.text }]}
                                    numberOfLines={1}
                                >
                                    {source.title}
                                </Text>
                                <Text style={[styles.sourceDomain, { color: colors.textTertiary }]}>
                                    {source.domain}
                                </Text>
                            </View>
                            <Ionicons name="open-outline" size={16} color={colors.textTertiary} />
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: Spacing.md,
    },
    collapsedBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
    },
    barLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    barText: {
        ...Typography.body,
        fontSize: 14,
        fontWeight: '500',
    },
    countBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    countText: {
        ...Typography.caption,
        fontSize: 12,
        fontWeight: '600',
    },
    expandedContent: {
        marginTop: 4,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        overflow: 'hidden',
    },
    sourceItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderBottomWidth: 1,
        gap: Spacing.sm,
    },
    favicon: {
        width: 20,
        height: 20,
        borderRadius: 4,
    },
    sourceInfo: {
        flex: 1,
    },
    sourceTitle: {
        ...Typography.body,
        fontSize: 13,
        fontWeight: '500',
    },
    sourceDomain: {
        ...Typography.caption,
        fontSize: 11,
    },
});

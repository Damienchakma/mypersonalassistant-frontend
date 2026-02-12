import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { BorderRadius, Spacing, Typography } from '../constants';
import { useTheme } from '../hooks/useTheme';

interface PromptsModalProps {
    visible: boolean;
    onClose: () => void;
    onSelectPrompt: (prompt: string) => void;
}

interface PromptTemplate {
    id: string;
    category: string;
    icon: string;
    title: string;
    prompt: string;
}

const PROMPT_TEMPLATES: PromptTemplate[] = [
    {
        id: '1',
        category: 'Learning',
        icon: 'school-outline',
        title: 'Explain like I\'m 5',
        prompt: 'Explain the concept of {topic} in simple terms that a 5-year-old would understand.',
    },
    {
        id: '2',
        category: 'Learning',
        icon: 'book-outline',
        title: 'Deep Dive',
        prompt: 'Provide a comprehensive explanation of {topic}, including key concepts, applications, and examples.',
    },
    {
        id: '3',
        category: 'Coding',
        icon: 'code-slash-outline',
        title: 'Code Review',
        prompt: 'Review this code and suggest improvements for readability, performance, and best practices:\n\n```\n{code}\n```',
    },
    {
        id: '4',
        category: 'Coding',
        icon: 'bug-outline',
        title: 'Debug Help',
        prompt: 'Help me debug this error:\n\n```\n{error}\n```\n\nExplain what\'s wrong and how to fix it.',
    },
    {
        id: '5',
        category: 'Writing',
        icon: 'create-outline',
        title: 'Improve Writing',
        prompt: 'Improve the clarity and professionalism of this text:\n\n"{text}"',
    },
    {
        id: '6',
        category: 'Analysis',
        icon: 'analytics-outline',
        title: 'Pros & Cons',
        prompt: 'Analyze the pros and cons of {topic}. Provide a balanced perspective.',
    },
];

export function PromptsModal({ visible, onClose, onSelectPrompt }: PromptsModalProps) {
    const { colors } = useTheme();
    const [selectedCategory, setSelectedCategory] = useState<string>('All');

    const categories = ['All', ...Array.from(new Set(PROMPT_TEMPLATES.map(p => p.category)))];

    const filteredPrompts = selectedCategory === 'All'
        ? PROMPT_TEMPLATES
        : PROMPT_TEMPLATES.filter(p => p.category === selectedCategory);

    return (
        <Modal
            visible={visible}
            animationType="fade"
            transparent
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable style={[styles.modalContent, { backgroundColor: colors.surface }]} onPress={(e) => e.stopPropagation()}>
                    {/* Header */}
                    <View style={[styles.header, { borderBottomColor: colors.border }]}>
                        <View style={styles.headerLeft}>
                            <Ionicons name="flash" size={24} color={colors.primary} />
                            <Text style={[styles.title, { color: colors.text }]}>Prompt Templates</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Categories */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.categoriesContainer}
                        contentContainerStyle={styles.categoriesContent}
                    >
                        {categories.map(cat => (
                            <TouchableOpacity
                                key={cat}
                                style={[
                                    styles.categoryChip,
                                    {
                                        backgroundColor: selectedCategory === cat ? colors.primary : colors.surfaceElevated,
                                        borderColor: colors.border,
                                    },
                                ]}
                                onPress={() => setSelectedCategory(cat)}
                            >
                                <Text
                                    style={[
                                        styles.categoryText,
                                        { color: selectedCategory === cat ? '#fff' : colors.text },
                                    ]}
                                >
                                    {cat}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {/* Prompts List */}
                    <ScrollView
                        key={selectedCategory}
                        style={styles.promptsList}
                        showsVerticalScrollIndicator={false}
                    >
                        {filteredPrompts.length === 0 ? (
                            <Text style={[styles.promptText, { color: colors.textSecondary, textAlign: 'center', paddingVertical: Spacing.xl }]}>
                                No templates in this category
                            </Text>
                        ) : (
                            filteredPrompts.map(prompt => (
                                <TouchableOpacity
                                    key={prompt.id}
                                    style={[styles.promptCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                                    onPress={() => {
                                        onSelectPrompt(prompt.prompt);
                                        onClose();
                                    }}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.promptHeader}>
                                        <Ionicons name={prompt.icon as any} size={20} color={colors.primary} />
                                        <Text style={[styles.promptTitle, { color: colors.text }]}>{prompt.title}</Text>
                                    </View>
                                    <Text style={[styles.promptText, { color: colors.textSecondary }]} numberOfLines={2}>
                                        {prompt.prompt}
                                    </Text>
                                </TouchableOpacity>
                            ))
                        )}
                    </ScrollView>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: Platform.OS === 'web' ? 600 : '90%',
        maxHeight: '80%',
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: Spacing.lg,
        borderBottomWidth: 1,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    title: {
        ...Typography.title,
        fontSize: 20,
        fontWeight: '700',
    },
    closeButton: {
        padding: Spacing.xs,
    },
    categoriesContainer: {
        borderBottomWidth: 1,
        borderBottomColor: '#2f2f2f',
    },
    categoriesContent: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.sm,
    },
    categoryChip: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
    },
    categoryText: {
        ...Typography.small,
        fontSize: 14,
        fontWeight: '600',
    },
    promptsList: {
        padding: Spacing.lg,
    },
    promptCard: {
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        marginBottom: Spacing.md,
        ...Platform.select({
            web: {
                cursor: 'pointer',
            } as any,
        }),
    },
    promptHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.sm,
    },
    promptTitle: {
        ...Typography.subtitle,
        fontSize: 16,
        fontWeight: '600',
    },
    promptText: {
        ...Typography.body,
        fontSize: 14,
        lineHeight: 20,
    },
});

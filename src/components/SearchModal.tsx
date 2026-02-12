import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { BorderRadius, Spacing, Typography } from '../constants';
import { useTheme } from '../hooks/useTheme';
import { ChatConversation } from '../models/message';
import { useChatStore } from '../store/chatStore';

interface SearchModalProps {
    visible: boolean;
    onClose: () => void;
}

export function SearchModal({ visible, onClose }: SearchModalProps) {
    const { colors } = useTheme();
    const { conversations, loadConversation } = useChatStore();
    const [searchQuery, setSearchQuery] = useState('');

    const searchResults = conversations.filter(conv => {
        const query = searchQuery.toLowerCase();
        // Search in title
        if (conv.title.toLowerCase().includes(query)) return true;
        // Search in messages
        return conv.messages.some(msg => msg.content.toLowerCase().includes(query));
    });

    const handleSelectConversation = (conv: ChatConversation) => {
        loadConversation(conv.id);
        onClose();
        setSearchQuery('');
    };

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
                            <Ionicons name="search" size={24} color={colors.primary} />
                            <Text style={[styles.title, { color: colors.text }]}>Search Chats</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Search Input */}
                    <View style={styles.searchContainer}>
                        <View style={[styles.searchBox, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
                            <Ionicons name="search-outline" size={20} color={colors.textSecondary} />
                            <TextInput
                                style={[styles.searchInput, { color: colors.text }]}
                                placeholder="Search conversations..."
                                placeholderTextColor={colors.textTertiary}
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                autoFocus
                            />
                            {searchQuery.length > 0 && (
                                <TouchableOpacity onPress={() => setSearchQuery('')}>
                                    <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {/* Results */}
                    <ScrollView style={styles.resultsList} showsVerticalScrollIndicator={false}>
                        {searchQuery.length === 0 ? (
                            <View style={styles.emptyState}>
                                <Ionicons name="search-outline" size={48} color={colors.textTertiary} />
                                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                                    Type to search across all conversations
                                </Text>
                            </View>
                        ) : searchResults.length === 0 ? (
                            <View style={styles.emptyState}>
                                <Ionicons name="document-text-outline" size={48} color={colors.textTertiary} />
                                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                                    No conversations found
                                </Text>
                            </View>
                        ) : (
                            searchResults.map(conv => {
                                const matchingMessage = conv.messages.find(msg =>
                                    msg.content.toLowerCase().includes(searchQuery.toLowerCase())
                                );
                                return (
                                    <TouchableOpacity
                                        key={conv.id}
                                        style={[styles.resultCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                                        onPress={() => handleSelectConversation(conv)}
                                        activeOpacity={0.7}
                                    >
                                        <View style={styles.resultHeader}>
                                            <Ionicons name="chatbubble-outline" size={18} color={colors.primary} />
                                            <Text style={[styles.resultTitle, { color: colors.text }]} numberOfLines={1}>
                                                {conv.title}
                                            </Text>
                                        </View>
                                        {matchingMessage && (
                                            <Text style={[styles.resultSnippet, { color: colors.textSecondary }]} numberOfLines={2}>
                                                {matchingMessage.content}
                                            </Text>
                                        )}
                                        <Text style={[styles.resultDate, { color: colors.textTertiary }]}>
                                            {new Date(conv.updatedAt).toLocaleDateString()}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })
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
    searchContainer: {
        padding: Spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: '#2f2f2f',
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        gap: Spacing.sm,
    },
    searchInput: {
        flex: 1,
        ...Typography.body,
        fontSize: 16,
        padding: 0,
        ...Platform.select({
            web: {
                outlineStyle: 'none',
            } as any,
        }),
    },
    resultsList: {
        padding: Spacing.lg,
    },
    resultCard: {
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
    resultHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.sm,
    },
    resultTitle: {
        ...Typography.subtitle,
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
    },
    resultSnippet: {
        ...Typography.body,
        fontSize: 14,
        lineHeight: 20,
        marginBottom: Spacing.xs,
    },
    resultDate: {
        ...Typography.caption,
        fontSize: 12,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.xl * 2,
        gap: Spacing.md,
    },
    emptyText: {
        ...Typography.body,
        fontSize: 14,
        textAlign: 'center',
    },
});

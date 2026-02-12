import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { BorderRadius, Spacing, Typography } from '../constants';
import { LANGUAGES } from '../constants/languages';
import { getTranslation, TranslationKey } from '../constants/translations';
import { useTheme } from '../hooks/useTheme';
import { useChatStore } from '../store/chatStore';
import { useSettingsStore } from '../store/settingsStore';
import { useUserStore } from '../store/userStore';
import { groupConversationsByDate } from '../utils/dateUtils';
import { PromptsModal } from './PromptsModal';
import { SearchModal } from './SearchModal';

export function Sidebar() {
    const router = useRouter();
    const { colors } = useTheme();
    const { profile } = useUserStore();
    const { language } = useSettingsStore(); // Get language
    const chatStore = useChatStore();
    const conversations = chatStore.conversations || [];
    const {
        currentConversation,
        createNewConversation,
        loadConversation,
        toggleSidebar,
        isIncognito,
        deleteConversation
    } = chatStore;

    // Helper for translations
    const langCode = LANGUAGES.find(l => l.name === language)?.code || 'en';
    const t = (key: TranslationKey) => getTranslation(langCode, key);

    const [showPromptsModal, setShowPromptsModal] = useState(false);
    const [showSearchModal, setShowSearchModal] = useState(false);

    const menuItems = [
        { id: 'math', icon: 'brush-outline', label: t('math_notes'), onPress: () => router.push('/math-notes') },
        { id: 'prompts', icon: 'flash-outline', label: t('prompts'), onPress: () => setShowPromptsModal(true) },
        { id: 'docs', icon: 'document-text-outline', label: t('documents'), onPress: () => { } },
        { id: 'search', icon: 'search-outline', label: t('search'), onPress: () => setShowSearchModal(true) },
        { id: 'settings', icon: 'settings-outline', label: t('settings_title'), onPress: () => router.push('/settings') },
    ];

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.headerTop}>
                <View style={styles.appBadge}>
                    <Ionicons name="sparkles" size={18} color={colors.primary} />
                    <Text style={[styles.appName, { color: colors.text }]}>PersonalAssistant</Text>
                </View>

                {Platform.OS !== 'web' && (
                    <TouchableOpacity onPress={toggleSidebar} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color={colors.textSecondary} />
                    </TouchableOpacity>
                )}
            </View>

            <TouchableOpacity
                style={[styles.newChatButton, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                onPress={createNewConversation}
                activeOpacity={0.8}
            >
                <Ionicons name="add" size={20} color={colors.text} />
                <Text style={[styles.newChatText, { color: colors.text }]}>{t('new_chat')}</Text>
            </TouchableOpacity>
        </View>
    );

    const renderMenuItem = (item: { id: string; icon: any; label: string; onPress: () => void }) => (
        <TouchableOpacity key={item.id} style={styles.menuItem} activeOpacity={0.7} onPress={item.onPress}>
            <Ionicons name={item.icon} size={20} color={colors.textSecondary} />
            <Text style={[styles.menuText, { color: colors.textSecondary }]}>{item.label}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.surface, borderRightColor: colors.border }]}>
            {renderHeader()}

            <View style={styles.menu}>
                {menuItems.map(renderMenuItem)}
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <View style={[styles.historySection, isIncognito && { opacity: 0.5 }]}>
                <View style={styles.historyHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>History</Text>
                    {isIncognito && (
                        <View style={[styles.incognitoBadge, { backgroundColor: colors.surfaceElevated }]}>
                            <Ionicons name="eye-off" size={12} color={colors.textSecondary} />
                            <Text style={[styles.incognitoText, { color: colors.textSecondary }]}>Hidden</Text>
                        </View>
                    )}
                </View>
                <ScrollView style={styles.history} showsVerticalScrollIndicator={false}>
                    {conversations.length === 0 ? (
                        <View style={styles.emptyHistory}>
                            <Text style={[styles.emptyHistoryText, { color: colors.textTertiary }]}>
                                No conversations yet
                            </Text>
                        </View>
                    ) : (
                        (() => {
                            const groupedConvs = groupConversationsByDate(conversations);
                            return Object.entries(groupedConvs).map(([group, convs]) => {
                                if (convs.length === 0) return null;
                                return (
                                    <View key={group}>
                                        <Text style={[styles.dateGroupTitle, { color: colors.textTertiary }]}>
                                            {group}
                                        </Text>
                                        {convs.map((conversation) => (
                                            <View key={conversation.id} style={styles.conversationWrapper}>
                                                <TouchableOpacity
                                                    style={[
                                                        styles.conversationItem,
                                                        currentConversation?.id === conversation.id && {
                                                            backgroundColor: colors.surfaceElevated,
                                                        },
                                                    ]}
                                                    onPress={() => loadConversation(conversation.id)}
                                                    activeOpacity={0.7}
                                                    disabled={isIncognito}
                                                >
                                                    <Ionicons
                                                        name="chatbubble-outline"
                                                        size={16}
                                                        color={currentConversation?.id === conversation.id ? colors.text : colors.textSecondary}
                                                    />
                                                    <Text
                                                        style={[
                                                            styles.conversationTitle,
                                                            { color: currentConversation?.id === conversation.id ? colors.text : colors.textSecondary }
                                                        ]}
                                                        numberOfLines={2}
                                                    >
                                                        {conversation.title || 'New Chat'}
                                                    </Text>
                                                </TouchableOpacity>
                                                {/* Delete Button */}
                                                <TouchableOpacity
                                                    style={styles.deleteButton}
                                                    onPress={(e) => {
                                                        e.stopPropagation();
                                                        deleteConversation(conversation.id);
                                                    }}
                                                >
                                                    <Ionicons name="trash-outline" size={14} color={colors.textTertiary} />
                                                </TouchableOpacity>
                                            </View>
                                        ))}
                                    </View>
                                );
                            });
                        })()
                    )}
                </ScrollView>
            </View>

            <View style={[styles.footer, { borderTopColor: colors.borderLight }]}>
                {/* User Profile */}
                <TouchableOpacity style={styles.footerItem}>
                    <View style={[styles.avatar, { backgroundColor: colors.border }]}>
                        <Ionicons name="person" size={16} color={colors.textSecondary} />
                    </View>
                    <Text style={[styles.userName, { color: colors.textSecondary }]}>
                        {profile.name || 'User'}
                    </Text>
                </TouchableOpacity>
            </View>

            <PromptsModal
                visible={showPromptsModal}
                onClose={() => setShowPromptsModal(false)}
                onSelectPrompt={(prompt) => {
                    // TODO: Insert into message input
                    console.log('Selected prompt:', prompt);
                }}
            />

            <SearchModal
                visible={showSearchModal}
                onClose={() => setShowSearchModal(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: 260,
        height: '100%',
        borderRightWidth: 1,
    },
    header: {
        padding: Spacing.lg,
        paddingBottom: Spacing.md,
        paddingTop: Platform.OS === 'ios' ? 60 : Spacing.lg,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    appBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingHorizontal: Spacing.xs,
    },
    closeButton: {
        padding: Spacing.xs,
    },
    appName: {
        ...Typography.subtitle,
        fontSize: 16,
        fontWeight: '700',
    },
    newChatButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        gap: Spacing.sm,
        ...Platform.select({
            web: {
                cursor: 'pointer',
            } as any,
        }),
    },
    newChatText: {
        ...Typography.small,
        fontWeight: '600',
    },
    menu: {
        paddingHorizontal: Spacing.md,
        gap: 2,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.sm,
        gap: Spacing.md,
        ...Platform.select({
            web: {
                cursor: 'pointer',
            } as any,
        }),
    },
    menuText: {
        ...Typography.body,
        fontSize: 14,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        marginVertical: Spacing.md,
        marginHorizontal: Spacing.lg,
    },
    historySection: {
        flex: 1,
        paddingHorizontal: Spacing.md,
    },
    sectionTitle: {
        ...Typography.caption,
        textTransform: 'uppercase',
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.5,
        paddingHorizontal: Spacing.md,
        marginTop: Spacing.md,
        marginBottom: Spacing.sm,
    },
    dateGroupTitle: {
        ...Typography.caption,
        fontSize: 11,
        fontWeight: '700',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        marginTop: Spacing.sm,
    },
    history: {
        flex: 1,
    },
    emptyHistory: {
        padding: Spacing.xl,
        alignItems: 'center',
    },
    emptyHistoryText: {
        ...Typography.caption,
        textAlign: 'center',
    },
    footer: {
        padding: Spacing.lg,
        borderTopWidth: 1,
        gap: Spacing.sm,
    },
    footerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        paddingVertical: 8,
        paddingHorizontal: 8,
        borderRadius: BorderRadius.md,
        ...Platform.select({
            web: {
                cursor: 'pointer',
            } as any,
        }),
    },
    footerText: {
        ...Typography.body,
        fontSize: 14,
        fontWeight: '500',
    },
    userProfile: {
        // Keeping for backward compatibility if styled elsewhere, but unused now
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    userName: {
        ...Typography.body,
        fontSize: 14,
        fontWeight: '500',
    },
    conversationWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: Spacing.xs,
        marginBottom: 2,
    },
    conversationItem: {
        flex: 1,
        flexDirection: 'row',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.sm,
        gap: Spacing.sm,
        alignItems: 'flex-start', // Top align for multi-line
        ...Platform.select({
            web: {
                cursor: 'pointer',
            } as any,
        }),
    },
    conversationTitle: {
        ...Typography.body,
        fontSize: 14,
        flex: 1,
        lineHeight: 20,
    },
    deleteButton: {
        padding: Spacing.sm,
        opacity: 0.6,
        ...Platform.select({
            web: {
                cursor: 'pointer',
            } as any,
        }),
    },
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingRight: Spacing.md,
    },
    incognitoBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    incognitoText: {
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
});

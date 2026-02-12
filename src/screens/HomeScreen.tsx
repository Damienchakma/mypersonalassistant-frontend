import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { ChatMessage, MessageInput, Sidebar, TypingAnimation, VoiceInteractionModal } from '../components';
import { BorderRadius, Spacing, Typography } from '../constants';
import { useTheme } from '../hooks/useTheme';
import { Message } from '../models/message';
import { aiService } from '../services/aiService';
import { useChatStore } from '../store/chatStore';
import { useUserStore } from '../store/userStore';

export default function HomeScreen() {
    const flatListRef = useRef<FlatList>(null);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const { colors, isDark } = useTheme();
    const { profile } = useUserStore();

    const {
        currentConversation,
        addMessage,
        isLoading,
        setLoading,
        error,
        setError,
        isSidebarOpen,
        toggleSidebar,
        isIncognito,
        toggleIncognito
    } = useChatStore();

    const [isVoiceVisible, setVoiceVisible] = useState(false);
    const messages = currentConversation?.messages || [];

    // Fade in animation
    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
        }).start();
    }, []);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        if (messages.length > 0) {
            flatListRef.current?.scrollToEnd({ animated: true });
        }
    }, [messages.length]);


    const handleSend = async (text: string, images?: string[], options?: { webSearch?: boolean; useRAG?: boolean; document?: any }) => {
        if (!text.trim() && (!images || images.length === 0) && !options?.document) return;

        setError(null);
        let userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: text,
            images: images,
            timestamp: Date.now(),
        };

        // If document is present, maybe append to content or handle specially?
        // For now, we rely on the backend RAG context, but UI should show it.
        if (options?.document) {
            userMessage.content += `\n\n[Attached: ${options.document.name}]`;
            userMessage.document = options.document;
        }

        const isNewConversation = messages.length === 0;
        addMessage(userMessage);
        setLoading(true);

        try {
            // 1. Upload Document if present
            if (options?.document) {
                const success = await aiService.uploadDocument(
                    options.document.uri,
                    options.document.name,
                    options.document.mimeType
                );
                if (!success) {
                    throw new Error("Failed to upload document.");
                }
            }

            let aiResponse;

            // 2. Decide Query Type

            // Check if there is any document in the conversation history
            const hasDocumentContext = messages.some(m => m.document) || !!options?.document;

            if (options?.webSearch) {
                // Web Search (Explicit override)
                aiResponse = await aiService.searchQuery(text, messages, true, false);
            } else if (hasDocumentContext || options?.useRAG) {
                // RAG Query (If doc attached now or previously, OR explicitly RAG)
                console.log("Using RAG Flow - Context Available:", hasDocumentContext);
                aiResponse = await aiService.searchQuery(text, messages, false, true);
            } else {
                // Standard LLM Query
                aiResponse = await aiService.streamQuery(text, messages, images);
            }

            const assistantMessage: Message = {
                id: Date.now().toString(),
                role: 'assistant',
                content: aiResponse.content,
                aiResponse,
                timestamp: Date.now(),
            };

            addMessage(assistantMessage);
            setLoading(false);

            // Generate AI title for new conversations
            if (isNewConversation && !useChatStore.getState().isIncognito) {
                setTimeout(async () => {
                    const title = await aiService.generateTitle(text, aiResponse.content);
                    const state = useChatStore.getState();
                    if (state.currentConversation?.id) {
                        state.updateConversationTitle(state.currentConversation.id, title);
                    }
                }, 100);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to get AI response');
            console.error('AI query error:', err);
            setLoading(false);
        }
    };

    const renderEmpty = () => (
        <Animated.View style={[styles.emptyContainer, { opacity: fadeAnim }]}>
            <View style={styles.emptyIconContainer}>
                <View style={[styles.logoBadge, { backgroundColor: colors.primary }]}>
                    <Ionicons name="sparkles" size={32} color={colors.background} />
                </View>
            </View>
            <Text style={[styles.welcomeTitle, { color: colors.text }]}>
                {profile.name ? `Hi ${profile.name}!` : 'Hello!'}
            </Text>
            <Text style={[styles.welcomeSubtitle, { color: colors.textSecondary }]}>
                {profile.interests ? `Ready to explore ${profile.interests.split(',')[0]} today?` : "I'm here to help you learn."}
            </Text>
            <TypingAnimation />
        </Animated.View>
    );

    const renderLoadingIndicator = () => {
        if (!isLoading) return null;

        return (
            <View style={styles.loadingContainer}>
                <View style={[styles.loadingBubble, { backgroundColor: colors.surfaceElevated }]}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Mav is thinking...</Text>
                </View>
            </View>
        );
    };

    const renderError = () => {
        if (!error) return null;

        return (
            <View style={[styles.errorContainer, { backgroundColor: colors.surfaceElevated, borderColor: colors.error }]}>
                <Ionicons name="alert-circle-outline" size={20} color={colors.error} />
                <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
                <TouchableOpacity
                    style={[styles.dismissButton, { borderColor: colors.border }]}
                    onPress={() => setError(null)}
                >
                    <Text style={[styles.dismissButtonText, { color: colors.textSecondary }]}>Dismiss</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            {/* Two-column layout */}
            <View style={styles.layout}>
                {/* Sidebar - Side-by-side on Web, Overlay on mobile */}
                {(Platform.OS === 'web' && isSidebarOpen) && <Sidebar />}
                {(Platform.OS !== 'web' && isSidebarOpen) && (
                    <View style={styles.mobileSidebarOverlay}>
                        <TouchableOpacity
                            style={styles.overlayClose}
                            activeOpacity={1}
                            onPress={toggleSidebar}
                        />
                        <View style={styles.mobileSidebarContainer}>
                            <Sidebar />
                        </View>
                    </View>
                )}

                {/* Main Chat Area */}
                <KeyboardAvoidingView
                    style={[styles.mainContent, { borderLeftColor: colors.border }]}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
                >
                    {/* Header */}
                    <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                        <View style={styles.headerContent}>
                            <View style={styles.headerLeft}>
                                <TouchableOpacity
                                    style={[styles.iconButton, { backgroundColor: colors.surfaceElevated, borderRadius: BorderRadius.md }]}
                                    onPress={toggleSidebar}
                                >
                                    <Ionicons name="menu-outline" size={24} color={colors.text} />
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.modelSelector}>
                                    <Text style={[styles.modelText, { color: colors.text }]}>Mav</Text>
                                    <Ionicons name="chevron-down" size={14} color={colors.textTertiary} />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.headerRight}>
                                {/* Incognito Toggle */}
                                <TouchableOpacity
                                    style={[
                                        styles.actionButton,
                                        isIncognito && { backgroundColor: colors.surfaceElevated, borderColor: colors.primary, borderWidth: 1, borderRadius: 8 }
                                    ]}
                                    onPress={toggleIncognito}
                                >
                                    <Ionicons
                                        name={isIncognito ? "eye-off" : "eye-outline"}
                                        size={20}
                                        color={isIncognito ? colors.primary : colors.textSecondary}
                                    />
                                </TouchableOpacity>

                                {/* Voice Interaction Trigger */}
                                <TouchableOpacity
                                    style={styles.actionButton}
                                    onPress={() => setVoiceVisible(true)}
                                >
                                    <Ionicons
                                        name="mic-outline"
                                        size={24}
                                        color={colors.textSecondary}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    {/* Messages */}
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => <ChatMessage message={item} />}
                        contentContainerStyle={styles.messagesList}
                        ListEmptyComponent={renderEmpty}
                        ListFooterComponent={
                            <View style={styles.footerSpacing}>
                                {renderLoadingIndicator()}
                                {renderError()}
                            </View>
                        }
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        maintainVisibleContentPosition={{
                            minIndexForVisible: 0,
                            autoscrollToTopThreshold: 10,
                        }}
                        onContentSizeChange={() => {
                            // Only scroll if we were already at bottom or it's a new message
                            // For now, removing the aggressive auto-scroll that triggers on expansion
                            // We will handle scrolling via useEffect
                        }}
                    />

                    {/* Input */}
                    <MessageInput onSend={handleSend} disabled={isLoading} placeholder="Message PersonalAssistant..." />
                </KeyboardAvoidingView>

                {/* Voice Interaction Modal */}
                <VoiceInteractionModal
                    visible={isVoiceVisible}
                    onClose={() => setVoiceVisible(false)}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    layout: {
        flex: 1,
        flexDirection: 'row',
    },
    mainContent: {
        flex: 1,
        borderLeftWidth: 1,
    },
    header: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        paddingBottom: Spacing.md,
        borderBottomWidth: 1,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: 44,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    iconButton: {
        padding: Spacing.xs,
        marginRight: Spacing.xs,
    },
    modelSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        paddingHorizontal: Spacing.md,
        paddingVertical: 6,
        borderRadius: BorderRadius.md,
    },
    modelText: {
        ...Typography.subtitle,
        fontSize: 16,
        fontWeight: '600',
    },
    actionButton: {
        padding: Spacing.sm,
    },
    messagesList: {
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.xl,
        flexGrow: 1,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: Spacing.xl,
        paddingVertical: 100,
    },
    emptyIconContainer: {
        marginBottom: Spacing.xl,
    },
    logoBadge: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    welcomeTitle: {
        ...Typography.title,
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
    },
    welcomeSubtitle: {
        ...Typography.body,
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 24,
    },
    loadingContainer: {
        width: '100%',
        alignItems: 'center',
        paddingVertical: Spacing.md,
    },
    loadingBubble: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.xl,
        gap: Spacing.md,
    },
    loadingText: {
        ...Typography.body,
        fontSize: 14,
    },
    footerSpacing: {
        paddingBottom: 40,
    },
    errorContainer: {
        marginHorizontal: Spacing.xl,
        marginVertical: Spacing.md,
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    errorText: {
        flex: 1,
        ...Typography.caption,
        fontSize: 13,
    },
    dismissButton: {
        paddingHorizontal: Spacing.md,
        paddingVertical: 4,
        borderRadius: BorderRadius.sm,
        borderWidth: 1,
    },
    dismissButtonText: {
        ...Typography.small,
        fontSize: 12,
    },
    mobileSidebarOverlay: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 1000,
        backgroundColor: 'transparent',
    },
    overlayClose: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    mobileSidebarContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: 260,
        height: '100%',
        backgroundColor: '#171717', // Dark background for drawer
        shadowColor: '#000',
        shadowOffset: { width: 4, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 10,
    },
});

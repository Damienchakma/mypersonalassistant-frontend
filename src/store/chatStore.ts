/**
 * Chat Store - Zustand
 * Manages chat messages, conversations, and UI state
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { ChatConversation, Message } from '../models/message';

interface ChatState {
    // Current conversation
    currentConversation: ChatConversation | null;

    // All conversations
    conversations: ChatConversation[];

    // UI state
    isLoading: boolean;
    error: string | null;
    isSidebarOpen: boolean;
    isIncognito: boolean;

    // Actions
    addMessage: (message: Message) => void;
    updateConversationTitle: (conversationId: string, newTitle: string) => void;
    updateMessage: (messageId: string, updates: Partial<Message>) => void;
    appendMessageToken: (messageId: string, token: string) => void;
    deleteConversation: (conversationId: string) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    createNewConversation: () => void;
    loadConversation: (conversationId: string) => void;
    clearCurrentConversation: () => void;
    toggleSidebar: () => void;
    toggleIncognito: () => void;
    setSidebarOpen: (isOpen: boolean) => void;
}

export const useChatStore = create<ChatState>()(
    persist(
        (set, get) => ({
            currentConversation: null,
            conversations: [],
            isLoading: false,
            error: null,
            isSidebarOpen: true,
            isIncognito: false,

            addMessage: (message: Message) => {
                const { currentConversation, isIncognito } = get();

                if (!currentConversation) {
                    // Create temporary title from message content
                    const tempTitle = message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '');

                    const newConversation: ChatConversation = {
                        id: Date.now().toString(),
                        title: tempTitle,
                        messages: [message],
                        createdAt: Date.now(),
                        updatedAt: Date.now(),
                    };

                    // In Incognito, we only set currentConversation, don't add to history
                    if (isIncognito) {
                        set({ currentConversation: newConversation });
                    } else {
                        set({
                            currentConversation: newConversation,
                            conversations: [newConversation, ...get().conversations],
                        });
                    }
                } else {
                    // Add message to existing conversation
                    const updatedConversation = {
                        ...currentConversation,
                        messages: [...currentConversation.messages, message],
                        updatedAt: Date.now(),
                    };

                    if (isIncognito) {
                        set({ currentConversation: updatedConversation });
                    } else {
                        set({
                            currentConversation: updatedConversation,
                            conversations: get().conversations.map((conv) =>
                                conv.id === updatedConversation.id ? updatedConversation : conv
                            ),
                        });
                    }
                }
            },

            updateConversationTitle: (conversationId: string, newTitle: string) => {
                const { conversations, currentConversation } = get();

                const updatedConversations = conversations.map(c =>
                    c.id === conversationId ? { ...c, title: newTitle } : c
                );

                // Also update current conversation if it matches
                const updatedCurrent = currentConversation?.id === conversationId
                    ? { ...currentConversation, title: newTitle }
                    : currentConversation;

                set({
                    conversations: updatedConversations,
                    currentConversation: updatedCurrent
                });
            },

            updateMessage: (messageId: string, updates: Partial<Message>) => {
                const { currentConversation, isIncognito } = get();
                if (!currentConversation) return;

                const updatedConversation = {
                    ...currentConversation,
                    messages: currentConversation.messages.map((msg) =>
                        msg.id === messageId ? { ...msg, ...updates } : msg
                    ),
                    updatedAt: Date.now(),
                };

                if (isIncognito) {
                    set({ currentConversation: updatedConversation });
                } else {
                    set({
                        currentConversation: updatedConversation,
                        conversations: get().conversations.map((conv) =>
                            conv.id === updatedConversation.id ? updatedConversation : conv
                        ),
                    });
                }
            },

            appendMessageToken: (messageId: string, token: string) => {
                const { currentConversation, isIncognito } = get();
                if (!currentConversation) return;

                const updatedConversation = {
                    ...currentConversation,
                    messages: currentConversation.messages.map((msg) =>
                        msg.id === messageId ? { ...msg, content: msg.content + token } : msg
                    ),
                    updatedAt: Date.now(),
                };

                if (isIncognito) {
                    set({ currentConversation: updatedConversation });
                } else {
                    set({
                        currentConversation: updatedConversation,
                        conversations: get().conversations.map((conv) =>
                            conv.id === updatedConversation.id ? updatedConversation : conv
                        ),
                    });
                }
            },

            deleteConversation: (conversationId: string) => {
                const { conversations, currentConversation } = get();

                const updatedConversations = conversations.filter(c => c.id !== conversationId);

                set({ conversations: updatedConversations });

                // If deleted chat is active, clear it
                if (currentConversation?.id === conversationId) {
                    set({ currentConversation: null });
                }
            },

            setLoading: (loading: boolean) => set({ isLoading: loading }),

            setError: (error: string | null) => set({ error }),

            createNewConversation: () => {
                set({
                    currentConversation: null,
                    error: null,
                });
            },

            toggleIncognito: () => {
                set(state => ({
                    isIncognito: !state.isIncognito,
                    currentConversation: null // Reset chat when switching modes
                }));
            },

            loadConversation: (conversationId: string) => {
                const conversation = get().conversations.find((conv) => conv.id === conversationId);
                if (conversation) {
                    // Ensure incognito is off when loading a saved chat
                    set({
                        currentConversation: conversation,
                        error: null,
                        isIncognito: false
                    });
                }
            },

            clearCurrentConversation: () => {
                set({ currentConversation: null, error: null });
            },

            toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

            setSidebarOpen: (isOpen: boolean) => set({ isSidebarOpen: isOpen }),
        }),
        {
            name: 'chat-storage',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                conversations: state.conversations,
                currentConversation: state.currentConversation
            }),
        }
    )
);

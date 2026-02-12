/**
 * Simple Test Home Screen
 * Demonstrates the architecture with a working AI query example
 */

import React, { useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Message } from '../models/message';
import { aiService } from '../services/aiService';
import { useChatStore } from '../store/chatStore';

export default function TestHomeScreen() {
    const [inputText, setInputText] = useState('');
    const { currentConversation, addMessage, updateMessage, isLoading, setLoading } = useChatStore();

    const handleSend = async () => {
        if (!inputText.trim()) return;

        // Create user message
        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: inputText,
            timestamp: Date.now(),
        };

        // Add user message to store
        addMessage(userMessage);
        setInputText('');
        setLoading(true);

        try {
            // Get AI response
            const aiResponse = await aiService.query(inputText);

            // Create assistant message
            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `${aiResponse.title}\n\n${aiResponse.content}`,
                aiResponse,
                timestamp: Date.now(),
            };

            // Add assistant message to store
            addMessage(assistantMessage);
        } catch (error) {
            console.error('AI query error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>AI Knowledge Assistant</Text>
            <Text style={styles.subtitle}>Phase 1: Architecture Demo</Text>

            <ScrollView style={styles.messagesContainer}>
                {currentConversation?.messages.map((message) => (
                    <View
                        key={message.id}
                        style={[
                            styles.messageBubble,
                            message.role === 'user' ? styles.userBubble : styles.assistantBubble,
                        ]}
                    >
                        <Text style={styles.messageRole}>{message.role === 'user' ? 'You' : 'AI'}</Text>
                        <Text style={styles.messageText}>{message.content}</Text>

                        {message.aiResponse?.formulas && message.aiResponse.formulas.length > 0 && (
                            <View style={styles.formulasContainer}>
                                <Text style={styles.formulasTitle}>Formulas:</Text>
                                {message.aiResponse.formulas.map((formula, index) => (
                                    <Text key={index} style={styles.formulaText}>
                                        • {formula}
                                    </Text>
                                ))}
                            </View>
                        )}

                        {message.aiResponse?.graph && (
                            <View style={styles.graphIndicator}>
                                <Text style={styles.graphText}>📊 Graph: {message.aiResponse.graph.type}</Text>
                            </View>
                        )}

                        {message.aiResponse?.roadmap && (
                            <View style={styles.roadmapIndicator}>
                                <Text style={styles.roadmapText}>
                                    🗺️ Roadmap: {message.aiResponse.roadmap.length} steps
                                </Text>
                            </View>
                        )}
                    </View>
                ))}

                {isLoading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="#007AFF" />
                        <Text style={styles.loadingText}>AI is thinking...</Text>
                    </View>
                )}
            </ScrollView>

            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    value={inputText}
                    onChangeText={setInputText}
                    placeholder="Ask about physics, math, or ML..."
                    multiline
                    editable={!isLoading}
                />
                <TouchableOpacity
                    style={[styles.sendButton, isLoading && styles.sendButtonDisabled]}
                    onPress={handleSend}
                    disabled={isLoading || !inputText.trim()}
                >
                    <Text style={styles.sendButtonText}>Send</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        paddingTop: 60,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#000',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        textAlign: 'center',
        color: '#6B7280',
        marginBottom: 20,
    },
    messagesContainer: {
        flex: 1,
        paddingHorizontal: 16,
    },
    messageBubble: {
        marginBottom: 16,
        padding: 12,
        borderRadius: 12,
        maxWidth: '85%',
    },
    userBubble: {
        backgroundColor: '#007AFF',
        alignSelf: 'flex-end',
    },
    assistantBubble: {
        backgroundColor: '#F3F4F6',
        alignSelf: 'flex-start',
    },
    messageRole: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 4,
        opacity: 0.7,
    },
    messageText: {
        fontSize: 16,
        lineHeight: 22,
    },
    formulasContainer: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.1)',
    },
    formulasTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 6,
    },
    formulaText: {
        fontSize: 14,
        fontFamily: 'monospace',
        marginBottom: 4,
    },
    graphIndicator: {
        marginTop: 8,
        padding: 8,
        backgroundColor: 'rgba(0, 122, 255, 0.1)',
        borderRadius: 6,
    },
    graphText: {
        fontSize: 14,
        color: '#007AFF',
    },
    roadmapIndicator: {
        marginTop: 8,
        padding: 8,
        backgroundColor: 'rgba(52, 199, 89, 0.1)',
        borderRadius: 6,
    },
    roadmapText: {
        fontSize: 14,
        color: '#34C759',
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    loadingText: {
        marginLeft: 8,
        fontSize: 14,
        color: '#6B7280',
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        backgroundColor: '#FFFFFF',
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 8,
        fontSize: 16,
        maxHeight: 100,
        marginRight: 8,
    },
    sendButton: {
        backgroundColor: '#007AFF',
        borderRadius: 20,
        paddingHorizontal: 20,
        paddingVertical: 10,
        justifyContent: 'center',
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
    sendButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});

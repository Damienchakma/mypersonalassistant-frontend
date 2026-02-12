import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { BorderRadius, Spacing, Typography } from '../constants';
import { useTheme } from '../hooks/useTheme';
import { Message } from '../models/message';
import { CodeBlock } from './CodeBlock';
import { MermaidRenderer } from './MermaidRenderer';
import { SourcesCard } from './SourcesCard';
interface ChatMessageProps {
    message: Message;
    onVisualizationPress?: () => void;
}

export function ChatMessage({ message, onVisualizationPress }: ChatMessageProps) {
    const { colors } = useTheme();
    const isUser = message.role === 'user';
    const hasAIResponse = !!message.aiResponse;

    const renderRules = {
        fence: (node: any) => {
            const { content } = node;
            // react-native-markdown-display may use different property names
            const lang = (node.sourceInfo || node.info || node.language || '').trim().toLowerCase();

            // Check language identifier OR detect mermaid syntax from content
            const mermaidKeywords = ['graph ', 'graph\n', 'flowchart ', 'flowchart\n', 'sequencediagram', 'gantt', 'classDiagram', 'stateDiagram', 'erDiagram', 'pie ', 'pie\n', 'mindmap'];
            const contentTrimmed = (content || '').trim().toLowerCase();
            const isMermaid = lang === 'mermaid' || mermaidKeywords.some(kw => contentTrimmed.startsWith(kw.toLowerCase()));

            if (isMermaid) {
                return <MermaidRenderer key={node.key} chart={content.trim()} />;
            }
            return (
                <CodeBlock
                    key={node.key}
                    code={content.trim()}
                    language={lang || undefined}
                />
            );
        },
        table: (node: any, children: any, parent: any, styles: any) => {
            return (
                <React.Fragment key={node.key}>
                    <ScrollView horizontal={true} showsHorizontalScrollIndicator={true} style={{ marginVertical: 8 }}>
                        <View style={[styles.table, { minWidth: 300 }]}>
                            {children}
                        </View>
                    </ScrollView>
                </React.Fragment>
            );
        },
    };

    return (
        <View style={[styles.container, isUser ? styles.userContainer : styles.assistantContainer]}>
            <View style={styles.messageWrapper}>
                {/* Avatar */}
                <View style={[styles.avatar, { backgroundColor: isUser ? colors.surfaceElevated : colors.primary }]}>
                    <Ionicons
                        name={isUser ? "person" : "sparkles"}
                        size={isUser ? 16 : 14}
                        color={isUser ? colors.textSecondary : colors.background}
                    />
                </View>

                <View style={styles.contentArea}>
                    {!isUser && (
                        <Text style={[styles.roleLabel, { color: colors.text }]}>
                            PersonalAssistant
                        </Text>
                    )}

                    <View style={[styles.bubble, isUser && { backgroundColor: colors.userMessage }]}>
                        {/* Images */}
                        {message.images && message.images.length > 0 && (
                            <View style={styles.imageContainer}>
                                {message.images.map((img, i) => (
                                    <Image
                                        key={i}
                                        source={{ uri: img }}
                                        style={styles.messageImage}
                                        resizeMode="cover"
                                    />
                                ))}
                            </View>
                        )}

                        {hasAIResponse && message.aiResponse?.title && (
                            <Text style={[styles.title, { color: colors.text }]}>
                                {message.aiResponse.title}
                            </Text>
                        )}

                        {/* File Attachment */}
                        {(message.document || message.content.includes('[Attached: ')) && (
                            <View style={[styles.fileAttachment, { backgroundColor: isUser ? 'rgba(255,255,255,0.1)' : colors.surfaceElevated, borderColor: isUser ? 'rgba(255,255,255,0.2)' : colors.border }]}>
                                <View style={[styles.fileIcon, { backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : colors.primary + '10' }]}>
                                    <Ionicons name="document-text" size={20} color={isUser ? '#fff' : colors.primary} />
                                </View>
                                <View style={styles.fileInfo}>
                                    <Text style={[styles.fileName, { color: isUser ? '#fff' : colors.text }]} numberOfLines={1}>
                                        {message.document?.name || message.content.match(/\[Attached: (.*?)\]/)?.[1] || 'Document'}
                                    </Text>
                                    <Text style={[styles.fileType, { color: isUser ? 'rgba(255,255,255,0.7)' : colors.textSecondary }]}>
                                        PDF Request
                                    </Text>
                                </View>
                            </View>
                        )}

                        <Markdown
                            rules={renderRules}
                            style={{
                                body: { color: isUser ? '#fff' : colors.text, fontSize: 16, lineHeight: 24 },
                                heading1: { color: isUser ? '#fff' : colors.text, fontSize: 24, fontWeight: 'bold', marginVertical: 8 },
                                heading2: { color: isUser ? '#fff' : colors.text, fontSize: 20, fontWeight: 'bold', marginVertical: 8 },
                                heading3: { color: isUser ? '#fff' : colors.text, fontSize: 18, fontWeight: 'bold', marginVertical: 6 },
                                paragraph: { color: isUser ? '#fff' : colors.text, fontSize: 16, marginVertical: 4 },
                                list_item: { color: isUser ? '#fff' : colors.text, fontSize: 16, marginVertical: 2 },
                                bullet_list: { color: isUser ? '#fff' : colors.text },
                                ordered_list: { color: isUser ? '#fff' : colors.text },
                                table: {
                                    borderWidth: 1,
                                    borderColor: isUser ? 'rgba(255,255,255,0.2)' : colors.border,
                                    borderRadius: 8,
                                    marginVertical: 8,
                                    overflow: 'hidden'
                                },
                                tr: { borderBottomWidth: 1, borderColor: isUser ? 'rgba(255,255,255,0.2)' : colors.border },
                                td: { padding: 12, color: isUser ? '#fff' : colors.text, fontSize: 16, minWidth: 100 },
                                th: { padding: 12, fontWeight: 'bold', backgroundColor: isUser ? 'rgba(255,255,255,0.1)' : colors.surfaceElevated, color: isUser ? '#fff' : colors.text, fontSize: 16, minWidth: 100 },
                                code_inline: { backgroundColor: isUser ? 'rgba(255,255,255,0.15)' : colors.surfaceElevated, color: isUser ? '#fff' : colors.primary, borderRadius: 4, paddingHorizontal: 4, fontSize: 14 },
                                fence: { marginVertical: 0 }, // Handled by CodeBlock
                            }}
                        >
                            {/* Remove the attached text from display content */}
                            {message.content.replace(/\n\n\[Attached: .*?\]/, '')}
                        </Markdown>

                        {/* Sources from web search */}
                        {hasAIResponse && message.aiResponse?.sources && message.aiResponse.sources.length > 0 && (
                            <SourcesCard sources={message.aiResponse.sources} />
                        )}
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingVertical: Spacing.xl,
        paddingHorizontal: Spacing.lg,
    },
    userContainer: {
        alignItems: 'flex-end',
    },
    assistantContainer: {
        alignItems: 'flex-start',
    },
    messageWrapper: {
        flexDirection: 'row',
        maxWidth: '92%',
        gap: Spacing.md,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
    },
    contentArea: {
        flex: 1,
    },
    roleLabel: {
        ...Typography.small,
        fontWeight: '700',
        marginBottom: 4,
    },
    bubble: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 2,
        borderRadius: BorderRadius.md,
    },
    imageContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 8,
    },
    messageImage: {
        width: 200,
        height: 200,
        borderRadius: 8,
        backgroundColor: '#eee',
    },
    title: {
        ...Typography.subtitle,
        fontSize: 18,
        fontWeight: '700',
        marginBottom: Spacing.sm,
    },
    content: {
        ...Typography.body,
        lineHeight: 24,
    },
    richContent: {
        marginTop: Spacing.md,
        gap: Spacing.md,
    },
    table: {
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        overflow: 'hidden',
    },
    fileAttachment: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 1,
        gap: 10,
        maxWidth: '100%',
    },
    fileIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fileInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    fileName: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    fileType: {
        fontSize: 12,
    },
});

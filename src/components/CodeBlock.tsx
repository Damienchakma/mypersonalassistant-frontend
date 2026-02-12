import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BorderRadius, Spacing } from '../constants';
import { useTheme } from '../hooks/useTheme';

interface CodeBlockProps {
    code: string;
    language?: string;
}

export function CodeBlock({ code, language }: CodeBlockProps) {
    const { colors } = useTheme();
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        await Clipboard.setStringAsync(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <View style={[styles.container, { backgroundColor: '#1E1E1E', borderColor: colors.border }]}>
            <View style={styles.header}>
                <Text style={styles.languageText}>{language || 'code'}</Text>
                <TouchableOpacity
                    style={styles.copyButton}
                    onPress={handleCopy}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name={copied ? "checkmark-outline" : "copy-outline"}
                        size={16}
                        color={copied ? '#4CAF50' : '#A0A0A0'}
                    />
                    <Text style={[styles.copyText, { color: copied ? '#4CAF50' : '#A0A0A0' }]}>
                        {copied ? 'Copied!' : 'Copy'}
                    </Text>
                </TouchableOpacity>
            </View>
            <View style={styles.codeWrapper}>
                <Text style={styles.codeText} selectable>{code}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: 8,
        backgroundColor: '#2D2D2D',
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    languageText: {
        fontSize: 12,
        color: '#A0A0A0',
        fontWeight: '600',
        textTransform: 'lowercase',
    },
    copyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    copyText: {
        fontSize: 12,
        fontWeight: '500',
    },
    codeWrapper: {
        padding: Spacing.md,
    },
    codeText: {
        color: '#D4D4D4',
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        fontSize: 14,
        lineHeight: 20,
    },
});

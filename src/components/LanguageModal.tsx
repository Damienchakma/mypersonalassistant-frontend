import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    FlatList,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { BorderRadius, Spacing, Typography } from '../constants';
import { LANGUAGES } from '../constants/languages';
import { useTheme } from '../hooks/useTheme';

interface LanguageModalProps {
    visible: boolean;
    onClose: () => void;
    onSelectLanguage: (language: string) => void;
    currentLanguage: string;
}

export function LanguageModal({ visible, onClose, onSelectLanguage, currentLanguage }: LanguageModalProps) {
    const { colors, isDark } = useTheme();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredLanguages = LANGUAGES.filter(lang =>
        lang.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderItem = ({ item }: { item: typeof LANGUAGES[0] }) => {
        const isSelected = item.name === currentLanguage;
        return (
            <TouchableOpacity
                style={[
                    styles.item,
                    { borderBottomColor: colors.borderLight },
                    isSelected && { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }
                ]}
                onPress={() => {
                    onSelectLanguage(item.name);
                    onClose();
                }}
            >
                <Text style={[
                    styles.itemText,
                    { color: colors.text },
                    isSelected && { fontWeight: '700', color: colors.primary }
                ]}>
                    {item.name}
                </Text>
                {isSelected && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                )}
            </TouchableOpacity>
        );
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <View style={[styles.modalContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={[styles.header, { borderBottomColor: colors.borderLight }]}>
                        <Text style={[styles.title, { color: colors.text }]}>Select Language</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <View style={[styles.searchContainer, { borderBottomColor: colors.borderLight }]}>
                        <Ionicons name="search" size={20} color={colors.textTertiary} />
                        <TextInput
                            style={[styles.searchInput, { color: colors.text }]}
                            placeholder="Search languages..."
                            placeholderTextColor={colors.textTertiary}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoFocus
                        />
                    </View>

                    <FlatList
                        data={filteredLanguages}
                        keyExtractor={(item) => item.code}
                        renderItem={renderItem}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                    />
                </View>
            </TouchableOpacity>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.xl,
    },
    modalContent: {
        width: '100%',
        maxWidth: 400,
        maxHeight: '80%',
        borderRadius: BorderRadius.xl,
        borderWidth: 1,
        overflow: 'hidden',
        ...Platform.select({
            web: {
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            },
            default: {
                elevation: 10,
            },
        }),
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: Spacing.lg,
        borderBottomWidth: 1,
    },
    title: {
        ...Typography.subtitle,
        fontSize: 18,
        fontWeight: '600',
    },
    closeButton: {
        padding: Spacing.xs,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
        gap: Spacing.sm,
        borderBottomWidth: 1,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        padding: Spacing.sm,
    },
    listContent: {
        paddingVertical: Spacing.xs,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderBottomWidth: 1,
    },
    itemText: {
        ...Typography.body,
        fontSize: 16,
    },
});

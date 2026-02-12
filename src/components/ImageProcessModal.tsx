import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BorderRadius, Spacing, Typography } from '../constants';
import { useTheme } from '../hooks/useTheme';

interface ImageProcessModalProps {
    visible: boolean;
    onClose: () => void;
    onEdit: () => void;
    onCrop: () => void;
    onSend: () => void;
}

export function ImageProcessModal({ visible, onClose, onEdit, onCrop, onSend }: ImageProcessModalProps) {
    const { colors } = useTheme();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <TouchableOpacity
                    style={styles.background}
                    onPress={onClose}
                    activeOpacity={1}
                />
                <View style={[styles.content, { backgroundColor: colors.surfaceElevated }]}>
                    <Text style={[styles.title, { color: colors.text }]}>Image Options</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>How would you like to proceed with this photo?</Text>

                    <View style={styles.optionsContainer}>
                        <TouchableOpacity style={[styles.option, { borderColor: colors.border }]} onPress={onEdit}>
                            <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
                                <Ionicons name="create-outline" size={24} color={colors.primary} />
                            </View>
                            <View style={styles.optionText}>
                                <Text style={[styles.optionTitle, { color: colors.text }]}>Edit & Annotate</Text>
                                <Text style={[styles.optionSubtitle, { color: colors.textSecondary }]}>Draw, highlight, and add notes</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.option, { borderColor: colors.border }]} onPress={onCrop}>
                            <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
                                <Ionicons name="crop-outline" size={24} color={colors.primary} />
                            </View>
                            <View style={styles.optionText}>
                                <Text style={[styles.optionTitle, { color: colors.text }]}>Crop</Text>
                                <Text style={[styles.optionSubtitle, { color: colors.textSecondary }]}>Adjust image area and size</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.option, { borderColor: 'transparent' }]} onPress={onSend}>
                            <View style={[styles.iconContainer, { backgroundColor: colors.textSecondary + '15' }]}>
                                <Ionicons name="send-outline" size={24} color={colors.textSecondary} />
                            </View>
                            <View style={styles.optionText}>
                                <Text style={[styles.optionTitle, { color: colors.text }]}>Send Original</Text>
                                <Text style={[styles.optionSubtitle, { color: colors.textSecondary }]}>Skip all editing and send as is</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={[styles.cancelButton, { backgroundColor: colors.surface }]}
                        onPress={onClose}
                    >
                        <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    background: {
        ...StyleSheet.absoluteFillObject,
    },
    content: {
        width: '90%',
        maxWidth: 400,
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    title: {
        ...Typography.subtitle,
        fontSize: 22,
        fontWeight: '700',
        marginBottom: 8,
    },
    subtitle: {
        ...Typography.body,
        fontSize: 14,
        marginBottom: Spacing.xl,
        lineHeight: 20,
    },
    optionsContainer: {
        gap: Spacing.md,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    optionText: {
        flex: 1,
        gap: 2,
    },
    optionTitle: {
        ...Typography.body,
        fontSize: 16,
        fontWeight: '600',
    },
    optionSubtitle: {
        ...Typography.caption,
        fontSize: 12,
    },
    cancelButton: {
        marginTop: Spacing.xl,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
    },
    cancelText: {
        ...Typography.body,
        fontSize: 16,
        fontWeight: '600',
    },
});

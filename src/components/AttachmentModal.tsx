import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Modal,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { BorderRadius, Spacing, Typography } from '../constants';
import { useTheme } from '../hooks/useTheme';

interface AttachmentModalProps {
    visible: boolean;
    onClose: () => void;
    onCamera: () => void;
    onGallery: () => void;
    onDocument?: () => void;
}

export function AttachmentModal({ visible, onClose, onCamera, onGallery, onDocument }: AttachmentModalProps) {
    const { colors } = useTheme();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <View style={[styles.content, { backgroundColor: colors.surface }]}>
                            <View style={[styles.handle, { backgroundColor: colors.border }]} />

                            <Text style={[styles.title, { color: colors.text }]}>Add Attachment</Text>

                            <View style={styles.options}>
                                <TouchableOpacity
                                    style={[styles.option, { backgroundColor: colors.surfaceElevated }]}
                                    onPress={() => {
                                        onCamera();
                                        onClose();
                                    }}
                                >
                                    <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
                                        <Ionicons name="camera" size={24} color={colors.primary} />
                                    </View>
                                    <Text style={[styles.optionText, { color: colors.text }]}>Camera</Text>
                                    <Text style={[styles.optionSubtext, { color: colors.textSecondary }]}>Take a new photo</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.option, { backgroundColor: colors.surfaceElevated }]}
                                    onPress={() => {
                                        onGallery();
                                        onClose();
                                    }}
                                >
                                    <View style={[styles.iconContainer, { backgroundColor: '#FF950015' }]}>
                                        <Ionicons name="images" size={24} color="#FF9500" />
                                    </View>
                                    <Text style={[styles.optionText, { color: colors.text }]}>Gallery</Text>
                                    <Text style={[styles.optionSubtext, { color: colors.textSecondary }]}>Choose from your library</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.option, { backgroundColor: colors.surfaceElevated }]}
                                    onPress={() => {
                                        onDocument && onDocument();
                                        onClose();
                                    }}
                                >
                                    <View style={[styles.iconContainer, { backgroundColor: '#5856D615' }]}>
                                        <Ionicons name="document-text" size={24} color="#5856D6" />
                                    </View>
                                    <Text style={[styles.optionText, { color: colors.text }]}>Document</Text>
                                    <Text style={[styles.optionSubtext, { color: colors.textSecondary }]}>Upload PDF or Text</Text>
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity
                                style={[styles.cancelButton, { backgroundColor: colors.borderLight }]}
                                onPress={onClose}
                            >
                                <Text style={[styles.cancelText, { color: colors.text }]}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'flex-end',
    },
    content: {
        borderTopLeftRadius: BorderRadius.xl,
        borderTopRightRadius: BorderRadius.xl,
        padding: Spacing.xl,
        paddingBottom: Platform.OS === 'ios' ? 40 : Spacing.xl,
        alignItems: 'center',
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        marginBottom: Spacing.lg,
    },
    title: {
        ...Typography.subtitle,
        fontWeight: '700',
        marginBottom: Spacing.xl,
    },
    options: {
        width: '100%',
        gap: Spacing.md,
        marginBottom: Spacing.xl,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        width: '100%',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.lg,
    },
    optionText: {
        ...Typography.body,
        fontWeight: '600',
        flex: 1,
    },
    optionSubtext: {
        ...Typography.small,
        opacity: 0.7,
    },
    cancelButton: {
        width: '100%',
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
    },
    cancelText: {
        ...Typography.body,
        fontWeight: '600',
    },
});

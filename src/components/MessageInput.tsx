import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Keyboard,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { Spacing, Typography, BorderRadius } from '../constants';
import { useTheme } from '../hooks/useTheme';
import { voiceService, VoiceServiceObserver } from '../services/voiceService';
import { useSettingsStore } from '../store/settingsStore';
import { AttachmentModal } from './AttachmentModal';
import { ImageEditor } from './ImageEditor';
import { ImageProcessModal } from './ImageProcessModal';

interface MessageInputProps {
    onSend: (text: string, images?: string[], options?: { webSearch?: boolean; useRAG?: boolean; document?: any }) => void;
    disabled?: boolean;
    placeholder?: string;
}

export function MessageInput({ onSend, disabled, placeholder }: MessageInputProps) {
    const [text, setText] = useState('');
    const [images, setImages] = useState<string[]>([]);
    const [selectedDoc, setSelectedDoc] = useState<{ uri: string; name: string; mimeType: string } | null>(null);
    const [showAttachmentModal, setShowAttachmentModal] = useState(false);
    const [editingImage, setEditingImage] = useState<{ uri: string, mode: 'draw' | 'crop' } | null>(null);
    const [pendingProcessImage, setPendingProcessImage] = useState<string | null>(null);
    const [isDictating, setIsDictating] = useState(false);
    const [webSearchEnabled, setWebSearchEnabled] = useState(false);
    const [ragEnabled, setRagEnabled] = useState(false);

    const { colors } = useTheme();
    const { askBeforeEdit } = useSettingsStore();

    useEffect(() => {
        const observer: VoiceServiceObserver = {
            onDictationResult: (result) => {
                setText(prev => prev + (prev ? ' ' : '') + result);
                setIsDictating(false);
            },
            onError: (err) => {
                console.error('Dictation Error:', err);
                setIsDictating(false);
                Alert.alert('Dictation Error', err);
            }
        };

        voiceService.addObserver(observer);
        return () => voiceService.removeObserver(observer);
    }, []);

    const toggleDictation = async () => {
        if (isDictating) {
            setIsDictating(false);
            await voiceService.stopDictation();
        } else {
            setIsDictating(true);
            await voiceService.initialize();
            await voiceService.startDictation();
        }
    };

    const handleSend = () => {
        if ((text.trim() || images.length > 0 || selectedDoc) && !disabled) {
            onSend(text.trim(), images, {
                webSearch: webSearchEnabled,
                useRAG: !!selectedDoc || ragEnabled,
                document: selectedDoc
            });
            setText('');
            setImages([]);
            setSelectedDoc(null);
            Keyboard.dismiss();
        }
    };

    const handleAttachment = () => {
        setShowAttachmentModal(true);
    };

    const processImage = async (uri: string) => {
        try {
            const base64 = await FileSystem.readAsStringAsync(uri, {
                encoding: 'base64',
            });
            const type = uri.split('.').pop() || 'jpg';
            return `data:image/${type};base64,${base64}`;
        } catch (e) {
            console.error('Error reading image:', e);
            return uri;
        }
    };

    const handleSelectionResult = async (uri: string) => {
        if (askBeforeEdit) {
            setPendingProcessImage(uri);
        } else {
            const base64Image = await processImage(uri);
            setImages(prev => [...prev, base64Image]);
        }
    };

    const takePhoto = async () => {
        setShowAttachmentModal(false);
        try {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission needed', 'Camera permission is required to take photos.');
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: false,
                quality: 0.8,
            });

            if (!result.canceled) {
                await handleSelectionResult(result.assets[0].uri);
            }
        } catch (e) {
            Alert.alert('Error', 'Failed to take photo');
        }
    };

    const pickImages = async (forCrop = false) => {
        setShowAttachmentModal(false);
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: forCrop,
                allowsMultipleSelection: false,
                quality: 0.8,
            });

            if (!result.canceled) {
                if (forCrop) {
                    const base64Image = await processImage(result.assets[0].uri);
                    setImages(prev => [...prev, base64Image]);
                } else {
                    await handleSelectionResult(result.assets[0].uri);
                }
            }
        } catch (e) {
            Alert.alert('Error', 'Failed to pick image');
        }
    };

    const pickDocument = async () => {
        setShowAttachmentModal(false);
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['application/pdf', 'text/plain'],
                copyToCacheDirectory: true
            });

            if (result.canceled) return;

            const asset = result.assets[0];
            setSelectedDoc({
                uri: asset.uri,
                name: asset.name,
                mimeType: asset.mimeType || 'application/octet-stream'
            });
            setRagEnabled(true); // Auto-enable RAG when doc is picked
        } catch (err) {
            Alert.alert('Error', 'Failed to pick document');
        }
    };

    const handleEditorSave = async (uri: string) => {
        const base64Image = await processImage(uri);
        setImages(prev => [...prev, base64Image]);
        setEditingImage(null);
    };

    const handleProcessChoice = async (choice: 'edit' | 'crop' | 'send') => {
        const uri = pendingProcessImage;
        if (!uri) return;

        switch (choice) {
            case 'edit':
                setPendingProcessImage(null);
                setEditingImage({ uri, mode: 'draw' });
                break;
            case 'crop':
                setPendingProcessImage(null);
                setEditingImage({ uri, mode: 'crop' });
                break;
            case 'send':
                setPendingProcessImage(null);
                const base64Image = await processImage(uri);
                setImages(prev => [...prev, base64Image]);
                break;
        }
    };

    const removeImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <View style={[styles.container, { backgroundColor: 'transparent' }]}>
            {(images.length > 0 || selectedDoc) && (
                <View style={styles.imagePreviewContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                        {/* Document Preview */}
                        {selectedDoc && (
                            <View style={[styles.docPreview, { backgroundColor: colors.surfaceElevated }]}>
                                <Ionicons name="document-text" size={24} color={colors.primary} />
                                <Text style={[styles.docName, { color: colors.text }]} numberOfLines={1}>
                                    {selectedDoc.name}
                                </Text>
                                <TouchableOpacity
                                    style={[styles.removeImageButton, { backgroundColor: colors.surface }]}
                                    onPress={() => { setSelectedDoc(null); setRagEnabled(false); }}
                                    activeOpacity={0.8}
                                >
                                    <Ionicons name="close" size={14} color={colors.text} />
                                </TouchableOpacity>
                            </View>
                        )}

                        {images.map((img, index) => (
                            <View key={index} style={styles.imagePreview}>
                                <Image source={{ uri: img }} style={styles.previewImage} />
                                <TouchableOpacity
                                    style={[styles.removeImageButton, { backgroundColor: colors.surface }]}
                                    onPress={() => removeImage(index)}
                                    activeOpacity={0.8}
                                >
                                    <Ionicons name="close" size={14} color={colors.text} />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            )}

            <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceElevated, borderColor: isDictating ? colors.primary : colors.border }]}>
                <TouchableOpacity
                    style={styles.attachButton}
                    activeOpacity={0.7}
                    onPress={handleAttachment}
                    disabled={disabled}
                >
                    {/* Replaced camera icon with Plus sign as requested */}
                    <Ionicons name="add" size={32} color={colors.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.searchToggle, { backgroundColor: webSearchEnabled ? colors.primary + '20' : 'transparent' }]}
                    onPress={() => {
                        const newState = !webSearchEnabled;
                        setWebSearchEnabled(newState);
                        if (newState) setRagEnabled(false);
                    }}
                    activeOpacity={0.7}
                    disabled={disabled}
                >
                    <Ionicons
                        name={webSearchEnabled ? "globe" : "globe-outline"}
                        size={20}
                        color={webSearchEnabled ? colors.primary : colors.textSecondary}
                    />
                </TouchableOpacity>


                <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder={isDictating ? "Listening..." : (placeholder || "Ask anything...")}
                    placeholderTextColor={isDictating ? colors.primary : colors.textTertiary}
                    value={text}
                    onChangeText={setText}
                    multiline
                    maxLength={2000}
                    editable={!disabled && !isDictating}
                />

                <View style={styles.inputActions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={toggleDictation}
                        disabled={disabled}
                        activeOpacity={0.7}
                    >
                        {isDictating ? (
                            <ActivityIndicator size="small" color={colors.primary} />
                        ) : (
                            <Ionicons name="mic-outline" size={24} color={colors.textSecondary} />
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.sendButton,
                            { backgroundColor: (text.trim() || images.length > 0 || selectedDoc) ? colors.primary : colors.border },
                        ]}
                        onPress={handleSend}
                        disabled={(!text.trim() && images.length === 0 && !selectedDoc) || disabled}
                        activeOpacity={0.8}
                    >
                        {disabled ? (
                            <ActivityIndicator size="small" color={colors.background} />
                        ) : (
                            <Ionicons
                                name="arrow-up"
                                size={18}
                                color={(text.trim() || images.length > 0 || selectedDoc) ? colors.background : colors.textTertiary}
                            />
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            <AttachmentModal
                visible={showAttachmentModal}
                onClose={() => setShowAttachmentModal(false)}
                onCamera={takePhoto}
                onGallery={() => pickImages(false)}
                onDocument={pickDocument}
            />

            <ImageProcessModal
                visible={!!pendingProcessImage}
                onClose={() => setPendingProcessImage(null)}
                onEdit={() => handleProcessChoice('edit')}
                onCrop={() => handleProcessChoice('crop')}
                onSend={() => handleProcessChoice('send')}
            />

            <ImageEditor
                visible={!!editingImage}
                imageUri={editingImage?.uri || null}
                initialMode={editingImage?.mode || 'draw'}
                onClose={() => setEditingImage(null)}
                onSave={handleEditorSave}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingHorizontal: Spacing.xl,
        paddingBottom: 24,
        paddingTop: Spacing.md,
        alignItems: 'center',
    },
    imagePreviewContainer: {
        width: '100%',
        marginBottom: Spacing.md,
    },
    scrollContent: {
        paddingHorizontal: Spacing.xs,
        paddingTop: 10,
    },
    imagePreview: {
        marginRight: Spacing.md,
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    docPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.sm,
        paddingRight: Spacing.xl,
        borderRadius: BorderRadius.lg,
        marginRight: Spacing.md,
        height: 56,
        gap: 12,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    docName: {
        ...Typography.body,
        fontSize: 14,
        fontWeight: '500',
        maxWidth: 160,
    },
    previewImage: {
        width: 70,
        height: 70,
        borderRadius: 12,
        backgroundColor: '#f0f0f0',
    },
    removeImageButton: {
        position: 'absolute',
        top: -8,
        right: -8,
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
        elevation: 4,
        borderWidth: 2, // Added border to make it pop against image
        borderColor: '#fff',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        width: '100%',
        maxWidth: 768,
        minHeight: 56,
        borderRadius: 28, // More rounded, pill-shape
        paddingHorizontal: Spacing.md,
        paddingVertical: 10,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        ...Platform.select({
            web: {
                borderWidth: 1,
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)', // Subtle web shadow
            } as any,
        }),
    },
    attachButton: {
        width: 40,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 4,
        marginBottom: 2, // Align with input text
    },
    searchToggle: {
        width: 40,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 18,
        marginRight: 4,
        marginBottom: 2,
    },
    input: {
        flex: 1,
        ...Typography.body,
        fontSize: 16,
        lineHeight: 24,
        paddingTop: 8,
        paddingBottom: 8,
        paddingHorizontal: 8,
        maxHeight: 200,
        ...Platform.select({
            web: {
                outlineStyle: 'none',
                borderWidth: 0,
            } as any,
        }),
    },
    inputActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingBottom: 4, // Align with bottom
        paddingRight: 2,
    },
    actionButton: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 18,
    },
    sendButton: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
});

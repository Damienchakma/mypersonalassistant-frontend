import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    Modal,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, {
    Extrapolate,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { voiceService, VoiceServiceObserver } from '../services/voiceService';
import { useChatStore } from '../store/chatStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface VoiceInteractionModalProps {
    visible: boolean;
    onClose: () => void;
}

export function VoiceInteractionModal({ visible, onClose }: VoiceInteractionModalProps) {
    const [status, setStatus] = useState<'listening' | 'recognizing' | 'thinking' | 'speaking' | 'paused'>('listening');
    const [transcript, setTranscript] = useState('');
    const volume = useSharedValue(0);
    const shakeX = useSharedValue(0);
    const shakeY = useSharedValue(0);

    // Use refs to avoid re-triggering useEffect on status changes
    const statusRef = useRef(status);
    useEffect(() => { statusRef.current = status; }, [status]);

    const addMessage = useChatStore(state => state.addMessage);

    useEffect(() => {
        if (visible) {
            console.log('VoiceInteractionModal: Modal became visible, starting service');
            voiceService.initialize();

            const observer: VoiceServiceObserver = {
                onVolumeChange: (vol) => {
                    volume.value = withTiming(vol, { duration: 100 });

                    if (vol > 0.15 && (statusRef.current === 'listening' || statusRef.current === 'speaking')) {
                        shakeX.value = withSequence(
                            withTiming(Math.random() * 8 - 4, { duration: 50 }),
                            withTiming(0, { duration: 50 })
                        );
                        shakeY.value = withSequence(
                            withTiming(Math.random() * 8 - 4, { duration: 50 }),
                            withTiming(0, { duration: 50 })
                        );
                    }
                },
                onTranscriptionStart: () => {
                    setStatus('recognizing');
                    setTranscript('Recognizing...');
                },
                onTranscriptionEnd: (text) => {
                    setTranscript(text);
                },
                onFinalTranscript: (text) => {
                    setStatus('thinking');
                    addMessage({
                        id: Date.now().toString(),
                        role: 'user',
                        content: text,
                        timestamp: Date.now(),
                    });
                },
                onAIResponseStart: () => {
                    setStatus('speaking');
                },
                onAIResponseFinal: (text) => {
                    addMessage({
                        id: (Date.now() + 1).toString(),
                        role: 'assistant',
                        content: text,
                        timestamp: Date.now(),
                    });
                },
                onAIResponseEnd: () => {
                    setStatus('listening');
                },
                onError: (err) => {
                    console.error('Voice Modal Error Callback:', err);
                    setStatus('listening');
                }
            };

            voiceService.addObserver(observer);
            voiceService.startConversation();

            return () => {
                console.log('VoiceInteractionModal: Cleaning up observers and stopping service');
                voiceService.removeObserver(observer);
                voiceService.stopConversation();
                volume.value = 0;
            };
        }
    }, [visible]); // IMPORTANT: Only re-run when visibility changes!

    const handleCirclePress = () => {
        if (status === 'speaking') {
            console.log('VoiceInteractionModal: Manual interrupt');
            voiceService.interruptSpeech();
        } else if (status === 'listening') {
            handleForceSend();
        }
    };

    const handleForceSend = () => {
        console.log('VoiceInteractionModal: Force send');
        voiceService.forceSend();
    };

    const animatedCircleStyle = useAnimatedStyle(() => {
        const scale = interpolate(volume.value, [0, 1], [1, 1.6], Extrapolate.CLAMP);

        return {
            transform: [
                { scale: withSpring(scale, { damping: 12, stiffness: 150 }) },
                { translateX: shakeX.value },
                { translateY: shakeY.value }
            ],
            shadowOpacity: interpolate(volume.value, [0, 1], [0.1, 0.6]),
            shadowRadius: interpolate(volume.value, [0, 1], [10, 40]),
            opacity: (status === 'thinking' || status === 'recognizing')
                ? withRepeat(withTiming(0.6, { duration: 800 }), -1, true)
                : 1,
            backgroundColor: status === 'paused' ? '#DDD' : (status === 'speaking' ? '#FFF' : '#FFF'),
        };
    });

    const togglePause = () => {
        if (status === 'paused') {
            setStatus('listening');
            voiceService.startConversation();
        } else {
            setStatus('paused');
            voiceService.stopConversation();
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide">
            <BlurView intensity={30} style={styles.overlay}>
                <SafeAreaView style={styles.container}>
                    <View style={styles.topContainer}>
                        {transcript ? (
                            <Text style={styles.transcriptText} numberOfLines={3}>
                                "{transcript}"
                            </Text>
                        ) : (
                            <Text style={styles.placeholderText}>
                                {status === 'listening' ? 'Mav is listening...' : ''}
                            </Text>
                        )}
                    </View>

                    <View style={styles.centralArea}>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={handleCirclePress}
                            style={styles.circleWrapper}
                        >
                            <Animated.View style={[styles.mainCircle, animatedCircleStyle]}>
                                {status === 'speaking' && (
                                    <View style={styles.stopOverlay}>
                                        <Ionicons name="stop" size={40} color="rgba(0,0,0,0.8)" />
                                    </View>
                                )}
                            </Animated.View>

                            <View style={styles.statusIndicator}>
                                <View style={styles.dotRow}>
                                    <Ionicons name="mic-sharp" size={16} color="#FFF" style={styles.micIcon} />
                                    <View style={[styles.dot, status === 'listening' && styles.activeDot]} />
                                    <View style={[styles.dot, (status === 'recognizing' || status === 'thinking') && styles.activeDot]} />
                                    <View style={[styles.dot, status === 'speaking' && styles.activeDot]} />
                                </View>
                                <Text style={styles.statusLabel}>
                                    {status === 'listening' ? 'Tap to Send' :
                                        status === 'recognizing' ? 'Recognizing...' :
                                            status === 'thinking' ? 'Mav is thinking' :
                                                status === 'speaking' ? 'Tap to Stop' : 'Paused'}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.bottomControls}>
                        {status === 'speaking' ? (
                            <TouchableOpacity style={styles.interruptButton} onPress={handleCirclePress}>
                                <Ionicons name="hand-right" size={24} color="#FFF" />
                                <Text style={styles.interruptText}>Stop & Speak</Text>
                            </TouchableOpacity>
                        ) : status === 'listening' ? (
                            <View style={styles.listeningActionRow}>
                                <TouchableOpacity style={styles.controlButton} onPress={togglePause}>
                                    <Ionicons
                                        name="pause-sharp"
                                        size={28}
                                        color="#FFF"
                                    />
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.sendNowButton} onPress={handleForceSend}>
                                    <Ionicons name="send" size={20} color="#FFF" />
                                    <Text style={styles.sendNowText}>Send Now</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.closeButtonSmall} onPress={onClose}>
                                    <Ionicons name="close-sharp" size={24} color="#FFF" />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <>
                                <TouchableOpacity style={styles.controlButton} onPress={togglePause}>
                                    <Ionicons
                                        name={status === 'paused' ? "play-sharp" : "pause-sharp"}
                                        size={28}
                                        color="#FFF"
                                    />
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                                    <Ionicons name="close-sharp" size={28} color="#FFF" />
                                </TouchableOpacity>

                                <View style={styles.placeholder} />
                            </>
                        )}
                    </View>
                </SafeAreaView>
            </BlurView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(5, 5, 5, 0.95)',
    },
    container: {
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    topContainer: {
        height: 160,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    transcriptText: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 22,
        textAlign: 'center',
        fontStyle: 'italic',
        fontWeight: '300',
    },
    placeholderText: {
        color: 'rgba(255, 255, 255, 0.3)',
        fontSize: 18,
        fontWeight: '300',
    },
    centralArea: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: -120,
    },
    circleWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    mainCircle: {
        width: 170,
        height: 170,
        borderRadius: 85,
        backgroundColor: '#FFF',
        shadowColor: '#FFF',
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: 20,
        elevation: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stopOverlay: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusIndicator: {
        marginTop: 60,
        alignItems: 'center',
    },
    dotRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    micIcon: {
        marginRight: 2,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    activeDot: {
        backgroundColor: '#FFF',
    },
    statusLabel: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 0.5,
        opacity: 0.9,
    },
    bottomControls: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 60,
        paddingHorizontal: 40,
        gap: SCREEN_WIDTH * 0.15,
    },
    controlButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    interruptButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#FF4747',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 30,
        shadowColor: '#FF4747',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
    },
    interruptText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: '700',
    },
    listeningActionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
        width: '100%',
        justifyContent: 'center',
    },
    sendNowButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#00D1FF',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 25,
        shadowColor: '#00D1FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
    },
    sendNowText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
    closeButtonSmall: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeButton: {
        width: 68,
        height: 68,
        borderRadius: 34,
        backgroundColor: '#FF4747',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#FF4747',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
    },
    placeholder: {
        width: 50,
    }
});

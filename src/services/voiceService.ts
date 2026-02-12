import axios from 'axios';
import { Buffer } from 'buffer';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { API_ENDPOINTS, MODELS } from '../constants/api';

export interface VoiceServiceObserver {
    onSpeechStart?: () => void;
    onPartialTranscript?: (text: string) => void;
    onFinalTranscript?: (text: string) => void;
    onTranscriptionStart?: () => void;
    onTranscriptionEnd?: (text: string) => void;
    onAIResponseStart?: () => void;
    onAIResponseToken?: (token: string) => void;
    onAIResponseFinal?: (text: string) => void;
    onAIResponseEnd?: () => void;
    onVolumeChange?: (volume: number) => void;
    onError?: (error: string) => void;
    onRateLimit?: () => void;
    onDictationResult?: (text: string) => void;
}

type VoiceMode = 'conversation' | 'dictation';

class VoiceService {
    private recording: Audio.Recording | null = null;
    private sound: Audio.Sound | null = null;
    private observers: Set<VoiceServiceObserver> = new Set();
    private isRecording = false;
    private isPreparing = false;
    private isAISpeaking = false;
    private aiSpeechStartTime = 0;
    private audioQueue: string[] = [];
    private isPlayingQueue = false;

    // VAD Parameters
    private noiseFloor = -50;
    private minSpeechThreshold = -42;
    private adaptiveThresholdMargin = 8;
    private silenceDuration = 2200;
    private lastActivityTime = Date.now();
    private speechStartTime = 0;
    private recordingStartTime = 0;
    private maxRecordingDuration = 20000;

    private vadInterval: any = null;
    private currentMode: VoiceMode = 'conversation';
    private messageHistory: { role: 'user' | 'assistant' | 'system', content: string }[] = [];

    async initialize() {
        try {
            console.log('VoiceService: Initializing hardware...');
            const { status: existingStatus } = await Audio.getPermissionsAsync();
            if (existingStatus !== 'granted') {
                const { status } = await Audio.requestPermissionsAsync();
                if (status !== 'granted') return;
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
                staysActiveInBackground: true,
                shouldDuckAndroid: true,
                playThroughEarpieceAndroid: false,
                interruptionModeIOS: InterruptionModeIOS.DuckOthers,
                interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
            });
        } catch (e: any) {
            console.error('VoiceService: Initialization failed', e);
        }
    }

    addObserver(observer: VoiceServiceObserver) {
        this.observers.add(observer);
    }

    removeObserver(observer: VoiceServiceObserver) {
        this.observers.delete(observer);
    }

    private notify(action: (o: VoiceServiceObserver) => void) {
        this.observers.forEach(action);
    }

    async startConversation() {
        if (this.isRecording || this.isPreparing) return;
        this.currentMode = 'conversation';
        this.isRecording = true;
        this.speechStartTime = 0;
        await this.startRecording();
    }

    async stopConversation() {
        this.isRecording = false;
        await this.stopRecording();
        await this.stopAISpeech();
    }

    async startDictation() {
        if (this.isRecording || this.isPreparing) return;
        this.currentMode = 'dictation';
        this.isRecording = true;
        this.speechStartTime = 0;
        await this.startRecording();
    }

    async stopDictation() {
        this.isRecording = false;
        await this.stopRecording();
    }

    private async startRecording() {
        if (this.recording || this.isPreparing) return;

        this.isPreparing = true;
        try {
            const { recording } = await Audio.Recording.createAsync(
                {
                    android: {
                        extension: '.m4a',
                        outputFormat: Audio.AndroidOutputFormat.MPEG_4,
                        audioEncoder: Audio.AndroidAudioEncoder.AAC,
                        sampleRate: 44100,
                        numberOfChannels: 1,
                        bitRate: 128000,
                    },
                    ios: {
                        extension: '.m4a',
                        audioQuality: Audio.IOSAudioQuality.HIGH,
                        sampleRate: 44100,
                        numberOfChannels: 1,
                        bitRate: 128000,
                        linearPCMBitDepth: 16,
                        linearPCMIsBigEndian: false,
                        linearPCMIsFloat: false,
                    },
                    web: {
                        mimeType: 'audio/webm',
                        bitsPerSecond: 128000,
                    },
                    isMeteringEnabled: true,
                }
            );

            this.recording = recording;
            this.recordingStartTime = Date.now();
            this.lastActivityTime = Date.now();

            if (this.vadInterval) clearInterval(this.vadInterval);
            this.vadInterval = setInterval(async () => {
                if (!this.recording) return;
                try {
                    const status = await this.recording.getStatusAsync();
                    if (status.canRecord && status.metering !== undefined) {
                        const currentLevel = status.metering;

                        const weight = (Date.now() - this.recordingStartTime < 1000) ? 0.2 : 0.02;
                        if (currentLevel < this.noiseFloor) {
                            this.noiseFloor = currentLevel;
                        } else {
                            this.noiseFloor = this.noiseFloor * (1 - weight) + currentLevel * weight;
                        }

                        const dynamicThreshold = Math.max(this.minSpeechThreshold, this.noiseFloor + this.adaptiveThresholdMargin);
                        const isSpeaking = currentLevel > dynamicThreshold;

                        const volume = Math.max(0, (currentLevel + 60) / 60);
                        this.notify(o => o.onVolumeChange?.(volume));

                        // Speech State Tracking
                        if (isSpeaking) {
                            this.lastActivityTime = Date.now();
                            if (this.speechStartTime === 0) this.speechStartTime = Date.now();

                            // AUTO-BARGE-IN REMOVED: 
                            // We no longer stop the AI automatically when noise is detected.
                            // This ensures the AI always finishes its response.
                        }

                        const timeSinceLastActivity = Date.now() - this.lastActivityTime;
                        const totalDuration = Date.now() - this.recordingStartTime;

                        // Termination Conditions
                        if (
                            (this.speechStartTime !== 0 && timeSinceLastActivity > this.silenceDuration) ||
                            (totalDuration > this.maxRecordingDuration) ||
                            (this.speechStartTime === 0 && totalDuration > 7000)
                        ) {
                            // STRICT GUARD: If AI is speaking, we NEVER process new audio automatically.
                            // This prevents background noise or echoes from triggering more responses.
                            if (!this.isAISpeaking || totalDuration > this.maxRecordingDuration) {
                                await this.handleSpeechEnd();
                            } else {
                                // While AI is speaking, just keep resetting the activity time to ignore input
                                this.lastActivityTime = Date.now();
                            }
                        }
                    }
                } catch (e) { }
            }, 100);

        } catch (err: any) {
            console.error('VoiceService: Recording session fail', err.message);
            if (err.message?.includes('Only one Recording object')) {
                setTimeout(() => { if (this.isRecording && !this.recording) this.startRecording(); }, 800);
            }
        } finally {
            this.isPreparing = false;
        }
    }

    private async stopRecording() {
        if (this.vadInterval) {
            clearInterval(this.vadInterval);
            this.vadInterval = null;
        }
        if (this.recording) {
            try {
                const temp = this.recording;
                this.recording = null;
                await temp.stopAndUnloadAsync();
            } catch (e) { }
        }
    }

    private async handleSpeechEnd() {
        if (!this.recording || this.isPreparing) return;

        const uri = this.recording.getURI();
        const speechWasDetected = this.speechStartTime !== 0;
        await this.stopRecording();

        if (uri && speechWasDetected) {
            if (this.currentMode === 'conversation') {
                this.processAudio(uri);
            } else {
                this.processDictation(uri);
            }
        }

        // Continual recording logic removed from here
        // We will only restart recording after AI finishes speaking
        if (this.currentMode === 'dictation') {
            this.isRecording = false;
        }
    }

    private async processDictation(uri: string) {
        try {
            this.notify(o => o.onTranscriptionStart?.());
            const transcript = await this.transcribe(uri);
            this.notify(o => o.onTranscriptionEnd?.(transcript));

            if (transcript && transcript.trim().length > 0) {
                this.notify(o => o.onDictationResult?.(transcript.trim()));
            }
        } catch (err) {
            console.error('VoiceService: Dictation process fail', err);
        }
    }

    private async processAudio(uri: string) {
        try {
            this.notify(o => o.onTranscriptionStart?.());
            const transcript = await this.transcribe(uri);
            this.notify(o => o.onTranscriptionEnd?.(transcript));

            if (!transcript || transcript.trim().length < 2) {
                this.resumeListening();
                return;
            }

            this.notify(o => o.onFinalTranscript?.(transcript));
            this.isAISpeaking = true;
            this.notify(o => o.onAIResponseStart?.());

            const aiResponse = await this.getAIResponse(transcript);
            this.notify(o => o.onAIResponseFinal?.(aiResponse));

            await this.queueSynthesis(aiResponse.trim());

        } catch (err) {
            this.isAISpeaking = false;
            this.notify(o => o.onAIResponseEnd?.());
            this.resumeListening();
            console.error('VoiceService: Processing fail', err);
        }
    }

    private async transcribe(uri: string): Promise<string> {
        const formData = new FormData();
        const fileUri = Platform.OS === 'ios' ? uri.replace('file://', '') : uri;

        // @ts-ignore
        formData.append('file', {
            uri: fileUri,
            name: 'audio.m4a',
            type: 'audio/m4a',
        });
        formData.append('model', MODELS.STT);

        const response = await axios.post(API_ENDPOINTS.STT, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return response.data.text;
    }

    private async getAIResponse(prompt: string): Promise<string> {
        // Maintain history: limit to last 10 messages to keep context relevant and within limits
        if (this.messageHistory.length > 20) {
            this.messageHistory = this.messageHistory.slice(-20);
        }

        // Add user prompt to history
        this.messageHistory.push({ role: 'user', content: prompt });

        const systemMessage = {
            role: 'system' as const,
            content: 'You are Mav, a warm and helpful voice assistant. You have a human-like personality. REMEMBER: Keep answers VERY SHORT (max 15 words) and natural. You remember previous parts of this conversation, so stay in context.'
        };

        try {
            const response = await axios.post(API_ENDPOINTS.CHAT, {
                model: MODELS.LLM,
                messages: [
                    systemMessage,
                    ...this.messageHistory
                ],
                temperature: 0.8,
                max_tokens: 100
            });

            const aiResponse = response.data.choices[0].message.content;

            // Add AI response to history
            this.messageHistory.push({ role: 'assistant', content: aiResponse });

            return aiResponse;
        } catch (err) {
            console.error('VoiceService: AI Request failed', err);
            return "I'm sorry, I'm having trouble thinking right now.";
        }
    }

    private async queueSynthesis(text: string, retryCount = 0) {
        try {
            console.log(`VoiceService: Requesting synthesis (Attempt ${retryCount + 1})...`);
            const response = await axios.post(API_ENDPOINTS.TTS, {
                model: MODELS.TTS,
                input: text,
                voice: 'hannah',
                response_format: 'wav'
            }, {
                headers: {
                    'Content-Type': 'application/json'
                },
                responseType: 'arraybuffer'
            });

            const base64Audio = Buffer.from(response.data).toString('base64');
            const filename = `synth_${Date.now()}.wav`;
            const synthFile = new File(Paths.cache, filename);
            synthFile.write(base64Audio, { encoding: 'base64' });

            this.audioQueue.push(synthFile.uri);
            if (!this.isPlayingQueue) {
                this.playNextInQueue();
            }
        } catch (err: any) {
            const status = err.response?.status;

            if (status === 429 && retryCount < 2) {
                const backoff = 2000;
                console.log(`VoiceService: Burst Limit. Retrying in ${backoff}ms...`);
                setTimeout(() => this.queueSynthesis(text, retryCount + 1), backoff);
            } else if (status === 429) {
                console.log('VoiceService: Groq Daily Quota Hit. Launching Voice Lifeboat...');
                this.notify(o => o.onRateLimit?.());
                await this.synthesizeWithLifeboat(text);
            } else {
                this.isAISpeaking = false;
                this.notify(o => o.onAIResponseEnd?.());
            }
        }
    }

    private async synthesizeWithLifeboat(text: string) {
        try {
            const encodedText = encodeURIComponent(text);
            const lifeboatUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodedText}&tl=en&client=tw-ob`;

            const response = await axios.get(lifeboatUrl, { responseType: 'arraybuffer' });
            const base64Audio = Buffer.from(response.data).toString('base64');
            const filename = `lifeboat_${Date.now()}.mp3`;
            const synthFile = new File(Paths.cache, filename);
            synthFile.write(base64Audio, { encoding: 'base64' });

            this.audioQueue.push(synthFile.uri);
            if (!this.isPlayingQueue) {
                this.playNextInQueue();
            }
        } catch (e) {
            console.error('VoiceService: Even the lifeboat failed!', e);
            this.isAISpeaking = false;
            this.notify(o => o.onAIResponseEnd?.());
        }
    }

    private async playNextInQueue() {
        if (this.audioQueue.length === 0) {
            this.isPlayingQueue = false;
            this.isAISpeaking = false;
            this.notify(o => o.onAIResponseEnd?.());
            this.resumeListening();
            return;
        }

        this.isPlayingQueue = true;
        this.isAISpeaking = true;
        this.aiSpeechStartTime = Date.now();

        const uri = this.audioQueue.shift()!;

        try {
            const { sound } = await Audio.Sound.createAsync(
                { uri },
                { shouldPlay: true, volume: 1.0 },
                (status) => {
                    if (status.isLoaded && status.didJustFinish) {
                        this.playNextInQueue();
                    }
                }
            );
            this.sound = sound;
        } catch (e) {
            this.playNextInQueue();
        }
    }

    private async stopAISpeech() {
        this.audioQueue = [];
        this.isPlayingQueue = false;
        this.isAISpeaking = false;
        this.aiSpeechStartTime = 0;
        if (this.sound) {
            try {
                await this.sound.stopAsync();
                await this.sound.unloadAsync();
            } catch (e) { }
            this.sound = null;
        }
        this.notify(o => o.onAIResponseEnd?.());
        this.resumeListening();
    }

    private resumeListening() {
        if (this.isRecording && this.currentMode === 'conversation') {
            this.speechStartTime = 0;
            // Delay slightly to ensure speakers are dead quiet before mic starts
            setTimeout(() => {
                if (this.isRecording && !this.isAISpeaking) this.startRecording();
            }, 600);
        }
    }

    async interruptSpeech() {
        await this.stopAISpeech();
    }

    async forceSend() {
        if (!this.recording || this.isPreparing) return;
        await this.handleSpeechEnd();
    }

    clearHistory() {
        this.messageHistory = [];
    }
}

export const voiceService = new VoiceService();

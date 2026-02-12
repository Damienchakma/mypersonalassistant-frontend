import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Animated,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from 'react-native';
import { BorderRadius, Spacing, Typography } from '../src/constants';
import { LANGUAGES } from '../src/constants/languages';
import { getTranslation, TranslationKey } from '../src/constants/translations';
import { useTheme } from '../src/hooks/useTheme';
import { DEFAULT_SYSTEM_PROMPT, useSettingsStore } from '../src/store/settingsStore';
import { useUserStore } from '../src/store/userStore';

const STEP_IDS = ['language', 'welcome', 'name', 'interests', 'source'] as const;

export default function OnboardingScreen() {
    const { width } = useWindowDimensions();
    const router = useRouter();
    const { colors } = useTheme();

    // Stores
    const { setProfile, completeOnboarding } = useUserStore();
    const {
        setLanguage: setStoreLanguage,
        setSystemPrompt,
        resetSystemPrompt
    } = useSettingsStore();

    // State
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [selectedLangCode, setSelectedLangCode] = useState('en');

    // Form Data
    const [name, setName] = useState('');
    const [interests, setInterests] = useState('');
    const [source, setSource] = useState('');

    // Animations
    const fadeAnim = useRef(new Animated.Value(1)).current;
    const slideAnim = useRef(new Animated.Value(0)).current;

    const currentStepId = STEP_IDS[currentStepIndex];

    // Helper to get text for current language
    const t = (key: TranslationKey) => getTranslation(selectedLangCode, key);

    const animateTransition = (callback: () => void) => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: -20, duration: 200, useNativeDriver: true }),
        ]).start(() => {
            callback();
            slideAnim.setValue(20);
            Animated.parallel([
                Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
                Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
            ]).start();
        });
    };

    const handleNext = () => {
        if (currentStepIndex < STEP_IDS.length - 1) {
            animateTransition(() => setCurrentStepIndex(prev => prev + 1));
        } else {
            finishOnboarding();
        }
    };

    const finishOnboarding = async () => {
        // 1. Save Profile
        const selectedLangName = LANGUAGES.find(l => l.code === selectedLangCode)?.name || 'English';
        setProfile({
            name,
            interests,
            source,
            language: selectedLangName,
        });

        // 2. Mark as complete in store AND direct storage (awaiting to ensure save)
        completeOnboarding();
        try {
            await AsyncStorage.setItem('HAS_COMPLETED_ONBOARDING', 'true');
            console.log('✅ Onboarding status saved to AsyncStorage');
        } catch (error) {
            console.error('❌ Failed to save onboarding status:', error);
        }

        // 3. Configure AI Store
        setStoreLanguage(selectedLangName);

        // 4. Update System Prompt to enforce language if not English
        if (selectedLangCode !== 'en') {
            const langInstruction = `\nIMPORTANT: You must ALWAYS reply in ${selectedLangName} (${LANGUAGES.find(l => l.code === selectedLangCode)?.nativeName}).`;
            setSystemPrompt(DEFAULT_SYSTEM_PROMPT + langInstruction);
        } else {
            resetSystemPrompt();
        }

        // 5. Navigate
        router.replace('/(tabs)');
    };

    const handleLanguageSelect = (code: string) => {
        setSelectedLangCode(code);
        // Auto advance after selection
        animateTransition(() => setCurrentStepIndex(prev => prev + 1));
    };

    // --- Render Steps ---

    const renderLanguageStep = () => (
        <View style={styles.languageContainer}>
            <Text style={[styles.title, { color: colors.text }]}>{t('select_language')}</Text>
            <FlatList
                data={LANGUAGES}
                keyExtractor={(item) => item.code}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[
                            styles.langItem,
                            {
                                backgroundColor: colors.surfaceElevated,
                                borderColor: selectedLangCode === item.code ? colors.primary : colors.border
                            }
                        ]}
                        onPress={() => handleLanguageSelect(item.code)}
                    >
                        <Text style={[styles.langName, { color: colors.text }]}>{item.name}</Text>
                        <Text style={[styles.langNative, { color: colors.textSecondary }]}>{item.nativeName}</Text>
                        {selectedLangCode === item.code && (
                            <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                        )}
                    </TouchableOpacity>
                )}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ gap: 12, paddingBottom: 40 }}
            />
        </View>
    );

    const renderContentStep = () => {
        let title = '', subtitle = '', placeholder = '', value = '', onChange = (s: string) => { }, icon = '';

        switch (currentStepId) {
            case 'welcome':
                title = t('welcome_title');
                subtitle = t('welcome_subtitle');
                icon = 'sparkles';
                break;
            case 'name':
                title = t('name_title');
                subtitle = t('name_subtitle');
                placeholder = t('name_placeholder');
                value = name;
                onChange = setName;
                break;
            case 'interests':
                title = t('interests_title');
                subtitle = t('interests_subtitle');
                placeholder = t('interests_placeholder');
                value = interests;
                onChange = setInterests;
                break;
            case 'source':
                title = t('source_title');
                subtitle = t('source_subtitle');
                placeholder = t('source_placeholder');
                value = source;
                onChange = setSource;
                break;
        }

        return (
            <View style={styles.stepContent}>
                {icon && (
                    <View style={[styles.iconCircle, { backgroundColor: colors.surfaceElevated }]}>
                        <Ionicons name={icon as any} size={40} color={colors.primary} />
                    </View>
                )}

                <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>

                {currentStepId !== 'welcome' && (
                    <TextInput
                        style={[
                            styles.input,
                            {
                                color: colors.text,
                                borderColor: colors.border,
                                backgroundColor: colors.surfaceElevated,
                            },
                        ]}
                        placeholder={placeholder}
                        placeholderTextColor={colors.textTertiary}
                        value={value}
                        onChangeText={onChange}
                        autoFocus
                    />
                )}
            </View>
        );
    };

    // Verification for Next button disable
    const isNextDisabled = () => {
        if (currentStepId === 'name' && !name.trim()) return true;
        if (currentStepId === 'interests' && !interests.trim()) return true;
        return false;
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'padding'} // Explicitly set padding for Android too
            enabled={Platform.OS !== 'web'}
        >
            {/* Progress Bar (Skip for language step) */}
            {currentStepIndex > 0 && (
                <View style={[styles.topNav, Platform.OS === 'web' && { paddingTop: 40 }]}>
                    <View style={styles.progressContainer}>
                        {STEP_IDS.slice(1).map((_, i) => ( // Slice to ignore lang step in progress count
                            <View
                                key={i}
                                style={[
                                    styles.progressBar,
                                    {
                                        backgroundColor: i <= (currentStepIndex - 1) ? colors.primary : colors.border,
                                        width: (Math.min(width, 600) - 80) / (STEP_IDS.length - 1),
                                    },
                                ]}
                            />
                        ))}
                    </View>
                </View>
            )}

            <Animated.View
                style={[
                    styles.content,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    },
                ]}
            >
                {currentStepId === 'language' ? renderLanguageStep() : renderContentStep()}
            </Animated.View>

            {/* Footer (Hide for language step as it auto-advances) */}
            {currentStepId !== 'language' && (
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[
                            styles.nextButton,
                            { backgroundColor: isNextDisabled() ? colors.border : colors.primary },
                            Platform.OS === 'web' && { cursor: 'pointer' } as any,
                        ]}
                        onPress={handleNext}
                        disabled={isNextDisabled()}
                        activeOpacity={0.8}
                    >
                        <Text style={[styles.nextButtonText, { color: isNextDisabled() ? colors.textTertiary : colors.background }]}>
                            {currentStepIndex === STEP_IDS.length - 1 ? t('start') : t('next')}
                        </Text>
                        <Ionicons
                            name="arrow-forward"
                            size={18}
                            color={isNextDisabled() ? colors.textTertiary : colors.background}
                        />
                    </TouchableOpacity>
                </View>
            )}
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    topNav: {
        paddingTop: 60,
        paddingHorizontal: 40,
        marginBottom: 20,
    },
    progressContainer: {
        flexDirection: 'row',
        gap: 8,
        justifyContent: 'center',
    },
    progressBar: {
        height: 4,
        borderRadius: 2,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
    },
    stepContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    languageContainer: {
        flex: 1,
        paddingTop: 80,
        maxWidth: 600,
        alignSelf: 'center',
        width: '100%',
    },
    langItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        gap: Spacing.md,
    },
    langName: {
        ...Typography.body,
        fontSize: 18,
        fontWeight: '600',
        flex: 1,
    },
    langNative: {
        fontSize: 14,
        opacity: 0.6,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
    },
    title: {
        ...Typography.title,
        fontSize: 28,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        ...Typography.body,
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 40,
        lineHeight: 24,
        maxWidth: 300,
    },
    input: {
        width: '100%',
        maxWidth: 400,
        height: 56,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        paddingHorizontal: 20,
        fontSize: 18,
    },
    footer: {
        paddingHorizontal: 40,
        paddingBottom: 40,
        alignItems: 'center',
    },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: BorderRadius.full,
        gap: 8,
        width: '100%',
        maxWidth: 300,
    },
    nextButtonText: {
        ...Typography.subtitle,
        fontSize: 16,
        fontWeight: '700',
    },
});

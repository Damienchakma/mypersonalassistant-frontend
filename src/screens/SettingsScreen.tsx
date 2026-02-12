
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { LanguageModal } from '../components/LanguageModal';
import { BorderRadius, Spacing, Typography } from '../constants';
import { LANGUAGES } from '../constants/languages';
import { getTranslation, TranslationKey } from '../constants/translations';
import { useTheme } from '../hooks/useTheme';
import { ThemeOption, useSettingsStore } from '../store/settingsStore';
import { useUserStore } from '../store/userStore';

export default function SettingsScreen() {
    const router = useRouter();
    const { colors, isDark } = useTheme();
    const { profile, setProfile } = useUserStore();
    const [showLanguageModal, setShowLanguageModal] = useState(false);
    const {
        theme,
        language,
        temperature,
        systemPrompt,
        fontSize,
        setTheme,
        setLanguage,
        setTemperature,
        setSystemPrompt,
        setFontSize,
        askBeforeEdit,
        setAskBeforeEdit,
        resetSystemPrompt,
    } = useSettingsStore();

    // Get language code from name (since store stores Name)
    const langCode = LANGUAGES.find(l => l.name === language)?.code || 'en';
    const t = (key: TranslationKey) => getTranslation(langCode, key);

    const [tempValue, setTempValue] = useState(temperature.toString());

    const handleTempChange = (text: string) => {
        setTempValue(text);
        const val = parseFloat(text);
        if (!isNaN(val) && val >= 0 && val <= 2) {
            setTemperature(val);
        }
    };

    const renderSectionHeader = (title: string) => (
        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>{title}</Text>
    );

    const renderOption = (
        label: string,
        value: string | boolean,
        onPress?: () => void,
        rightElement?: React.ReactNode
    ) => (
        <TouchableOpacity
            style={[styles.optionRow, { borderBottomColor: colors.borderLight }]}
            onPress={onPress}
            disabled={!onPress}
        >
            <Text style={[styles.optionLabel, { color: colors.text }]}>{label}</Text>
            <View style={styles.optionRight}>
                {rightElement || (
                    <Text style={[styles.optionValue, { color: colors.textSecondary }]}>
                        {value.toString()}
                    </Text>
                )}
                {onPress && <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />}
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{t('settings_title')}</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                {/* Appearance */}
                {renderSectionHeader(t('appearance'))}
                <View style={[styles.section, { backgroundColor: colors.surfaceElevated }]}>
                    <View style={styles.themeSelector}>
                        {(['light', 'dark', 'system'] as ThemeOption[]).map((opt) => (
                            <TouchableOpacity
                                key={opt}
                                style={[
                                    styles.themeOption,
                                    theme === opt && { backgroundColor: colors.primary },
                                    theme !== opt && { borderColor: colors.border, borderWidth: 1 }
                                ]}
                                onPress={() => setTheme(opt)}
                            >
                                <Ionicons
                                    name={opt === 'light' ? 'sunny' : opt === 'dark' ? 'moon' : 'contrast'}
                                    size={16}
                                    color={theme === opt ? colors.background : colors.text}
                                />
                                <Text style={[
                                    styles.themeText,
                                    { color: theme === opt ? colors.background : colors.text }
                                ]}>
                                    {t(`theme_${opt}` as any)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {renderOption(t('font_size'), fontSize.toUpperCase(), undefined, (
                        <View style={styles.fontSelector}>
                            <TouchableOpacity onPress={() => setFontSize('small')} style={[styles.fontBtn, fontSize === 'small' && { backgroundColor: colors.border }]}>
                                <Text style={[{ fontSize: 12, color: colors.text }]}>A</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setFontSize('medium')} style={[styles.fontBtn, fontSize === 'medium' && { backgroundColor: colors.border }]}>
                                <Text style={[{ fontSize: 16, color: colors.text }]}>A</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setFontSize('large')} style={[styles.fontBtn, fontSize === 'large' && { backgroundColor: colors.border }]}>
                                <Text style={[{ fontSize: 20, color: colors.text }]}>A</Text>
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>

                {/* AI Configuration */}
                {renderSectionHeader(t('ai_behavior'))}
                <View style={[styles.section, { backgroundColor: colors.surfaceElevated }]}>
                    <View style={[styles.inputRow, { borderBottomColor: colors.borderLight }]}>
                        <View style={styles.inputLabelContainer}>
                            <Text style={[styles.optionLabel, { color: colors.text }]}>{t('temperature')} (0-2)</Text>
                            <Text style={[styles.helperText, { color: colors.textTertiary }]}>{t('temperature_creative')}</Text>
                        </View>
                        <TextInput
                            style={[styles.smallInput, { color: colors.text, backgroundColor: colors.background }]}
                            value={tempValue}
                            onChangeText={handleTempChange}
                            keyboardType="numeric"
                            maxLength={4}
                        />
                    </View>

                    <View style={styles.promptContainer}>
                        <View style={styles.promptHeader}>
                            <Text style={[styles.optionLabel, { color: colors.text }]}>{t('system_prompt')}</Text>
                            <TouchableOpacity onPress={resetSystemPrompt}>
                                <Text style={[styles.resetText, { color: colors.primary }]}>{t('reset_default')}</Text>
                            </TouchableOpacity>
                        </View>
                        <TextInput
                            style={[styles.multilineInput, { color: colors.text, backgroundColor: colors.background, borderColor: colors.border }]}
                            value={systemPrompt}
                            onChangeText={setSystemPrompt}
                            multiline
                            textAlignVertical="top"
                            placeholder={t('prompt_placeholder')}
                            placeholderTextColor={colors.textTertiary}
                        />
                    </View>
                </View>

                {/* General */}
                {renderSectionHeader(t('general'))}
                <View style={[styles.section, { backgroundColor: colors.surfaceElevated }]}>
                    <View style={[styles.inputRow, { borderBottomColor: colors.borderLight }]}>
                        <Text style={[styles.optionLabel, { color: colors.text }]}>{t('your_name')}</Text>
                        <TextInput
                            style={[
                                styles.smallInput,
                                {
                                    color: colors.text,
                                    backgroundColor: colors.background,
                                    width: 150,
                                    textAlign: 'right',
                                    paddingRight: Spacing.sm
                                }
                            ]}
                            value={profile.name}
                            onChangeText={(text) => setProfile({ name: text })}
                            placeholder={t('name_hint')}
                            placeholderTextColor={colors.textTertiary}
                        />
                    </View>

                    {renderOption(t('language_label'), language, () => setShowLanguageModal(true))}
                </View>

                {/* Image Editing */}
                {renderSectionHeader(t('image_editing'))}
                <View style={[styles.section, { backgroundColor: colors.surfaceElevated }]}>
                    <TouchableOpacity
                        style={[styles.optionRow, { borderBottomColor: colors.borderLight }]}
                        onPress={() => setAskBeforeEdit(!askBeforeEdit)}
                    >
                        <Text style={[styles.optionLabel, { color: colors.text }]}>{t('ask_before_edit')}</Text>
                        <View style={[
                            styles.switch,
                            { backgroundColor: askBeforeEdit ? colors.primary : colors.border }
                        ]}>
                            <View style={[
                                styles.switchThumb,
                                {
                                    backgroundColor: colors.background,
                                    transform: [{ translateX: askBeforeEdit ? 20 : 0 }]
                                }
                            ]} />
                        </View>
                    </TouchableOpacity>
                </View>

                <Text style={[styles.versionText, { color: colors.textTertiary }]}>
                    PersonalAssistant v1.0.0
                </Text>

            </ScrollView>

            <LanguageModal
                visible={showLanguageModal}
                onClose={() => setShowLanguageModal(false)}
                onSelectLanguage={(langName) => {
                    setLanguage(langName);
                }}
                currentLanguage={language}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        height: Platform.OS === 'ios' ? 100 : 70,
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        paddingHorizontal: Spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
    },
    backButton: {
        padding: Spacing.xs,
    },
    headerTitle: {
        ...Typography.subtitle,
        fontSize: 18,
        fontWeight: '600',
    },
    content: {
        padding: Spacing.lg,
        paddingBottom: 40,
    },
    sectionHeader: {
        ...Typography.caption,
        fontSize: 12,
        fontWeight: '700',
        marginBottom: Spacing.sm,
        marginTop: Spacing.lg,
        paddingLeft: Spacing.sm,
    },
    section: {
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: Spacing.md,
        borderBottomWidth: 1,
    },
    optionLabel: {
        ...Typography.body,
        fontSize: 16,
    },
    optionRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    optionValue: {
        ...Typography.body,
        fontSize: 16,
    },
    themeSelector: {
        flexDirection: 'row',
        padding: Spacing.md,
        gap: Spacing.md,
    },
    themeOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: BorderRadius.md,
    },
    themeText: {
        ...Typography.small,
        fontWeight: '600',
    },
    fontSelector: {
        flexDirection: 'row',
        gap: Spacing.xs,
    },
    fontBtn: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: BorderRadius.sm,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: Spacing.md,
        borderBottomWidth: 1,
    },
    inputLabelContainer: {
        gap: 2,
    },
    helperText: {
        ...Typography.caption,
        fontSize: 12,
    },
    smallInput: {
        width: 60,
        height: 36,
        borderRadius: BorderRadius.sm,
        textAlign: 'center',
        fontSize: 16,
    },
    promptContainer: {
        padding: Spacing.md,
        gap: Spacing.sm,
    },
    promptHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    resetText: {
        ...Typography.small,
        fontSize: 12,
        fontWeight: '600',
    },
    multilineInput: {
        minHeight: 120,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        fontSize: 14,
        lineHeight: 20,
    },
    versionText: {
        textAlign: 'center',
        marginTop: Spacing.xl,
        fontSize: 12,
    },
    switch: {
        width: 44,
        height: 24,
        borderRadius: 12,
        padding: 2,
    },
    switchThumb: {
        width: 20,
        height: 20,
        borderRadius: 10,
    },
});

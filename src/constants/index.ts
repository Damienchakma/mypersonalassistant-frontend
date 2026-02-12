/**
 * App Constants
 * Configuration values, theme colors, and design tokens
 * Professional ChatGPT-inspired aesthetic
 */

export const Colors = {
    light: {
        background: '#FFFFFF',
        surface: '#F9F9F9',
        surfaceElevated: '#FFFFFF',
        text: '#0D0D0D',
        textSecondary: '#676767',
        textTertiary: '#9B9B9B',
        border: '#E5E5E5',
        borderLight: '#F0F0F0',
        primary: '#0D0D0D', // ChatGPT uses white/black primarily
        primaryLight: '#2F2F2F',
        primaryDark: '#000000',
        userMessage: '#F4F4F4',
        assistantMessage: 'transparent',
        success: '#10A37F', // ChatGPT Green
        error: '#EF4444',
        warning: '#F59E0B',
    },
    dark: {
        background: '#212121', // ChatGPT deep gray
        surface: '#171717', // ChatGPT sidebar/elevated color
        surfaceElevated: '#2F2F2F',
        text: '#ECECF1',
        textSecondary: '#B4B4B4',
        textTertiary: '#676767',
        border: '#424242',
        borderLight: '#323232',
        primary: '#FFFFFF',
        primaryLight: '#E5E5E5',
        primaryDark: '#D1D1D1',
        userMessage: '#2F2F2F', // Subdued user bubble
        assistantMessage: 'transparent', // Professional flat look for assistant
        success: '#10A37F',
        error: '#F87171',
        warning: '#FBBF24',
    },
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    huge: 32,
    colossal: 48,
};

export const BorderRadius = {
    sm: 6,
    md: 10,
    lg: 14,
    xl: 18,
    xxl: 24,
    full: 9999,
};

export const Typography = {
    title: {
        fontSize: 22,
        fontWeight: '600' as const,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 17,
        fontWeight: '600' as const,
        letterSpacing: -0.2,
    },
    body: {
        fontSize: 16,
        lineHeight: 24,
        fontWeight: '400' as const,
    },
    caption: {
        fontSize: 14,
        fontWeight: '400' as const,
    },
    small: {
        fontSize: 12,
        fontWeight: '500' as const,
    },
};

export const Config = {
    apiTimeout: 30000,
    maxMessageLength: 4000,
    mockDelay: 1000,
    animationDuration: 250,
};

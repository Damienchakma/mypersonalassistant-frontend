/**
 * TypingAnimation Component
 * Cycles through different use cases with typewriter effect
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Typography } from '../constants';
import { useTheme } from '../hooks/useTheme';

const TYPING_SPEED = 100; // ms per character
const ERASING_SPEED = 50; // ms per character
const PAUSE_DURATION = 2000; // ms to pause after typing complete

const USE_CASES = [
    'AI for maths and equations',
    'AI for physics concepts',
    'AI for chemistry problems',
    'AI for learning roadmaps',
    'AI for science explanations',
    'AI for study guidance',
];

export function TypingAnimation() {
    const { colors } = useTheme();
    const [currentText, setCurrentText] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isTyping, setIsTyping] = useState(true);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        const targetText = USE_CASES[currentIndex];

        if (isPaused) {
            const pauseTimer = setTimeout(() => {
                setIsPaused(false);
                setIsTyping(false);
            }, PAUSE_DURATION);
            return () => clearTimeout(pauseTimer);
        }

        if (isTyping) {
            // Typing animation
            if (currentText.length < targetText.length) {
                const timer = setTimeout(() => {
                    setCurrentText(targetText.slice(0, currentText.length + 1));
                }, TYPING_SPEED);
                return () => clearTimeout(timer);
            } else {
                // Finished typing, pause before erasing
                setIsPaused(true);
            }
        } else {
            // Erasing animation
            if (currentText.length > 0) {
                const timer = setTimeout(() => {
                    setCurrentText(currentText.slice(0, -1));
                }, ERASING_SPEED);
                return () => clearTimeout(timer);
            } else {
                // Finished erasing, move to next phrase
                setCurrentIndex((prev) => (prev + 1) % USE_CASES.length);
                setIsTyping(true);
            }
        }
    }, [currentText, currentIndex, isTyping, isPaused]);

    return (
        <View style={styles.container}>
            <Text style={[styles.text, { color: colors.text }]}>
                {currentText}
                <Text style={[styles.cursor, { color: colors.primary }]}>|</Text>
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 40,
    },
    text: {
        ...Typography.title,
        fontSize: 32,
        fontWeight: '600',
        textAlign: 'center',
    },
    cursor: {
        fontWeight: '300',
    },
});

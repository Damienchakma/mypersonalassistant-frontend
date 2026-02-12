import React, { useEffect } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

interface StreamingTokenProps {
    children: string;
    index: number;
    delay?: number;
}

export function StreamingToken({ children, index, delay = 0 }: StreamingTokenProps) {
    const opacity = React.useRef(new Animated.Value(0)).current;
    const translateY = React.useRef(new Animated.Value(4)).current;
    const scale = React.useRef(new Animated.Value(0.98)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(opacity, {
                toValue: 1,
                duration: 150,
                delay: delay,
                useNativeDriver: true,
                easing: Easing.out(Easing.quad),
            }),
            Animated.timing(translateY, {
                toValue: 0,
                duration: 150,
                delay: delay,
                useNativeDriver: true,
                easing: Easing.out(Easing.quad),
            }),
            Animated.timing(scale, {
                toValue: 1,
                duration: 150,
                delay: delay,
                useNativeDriver: true,
                easing: Easing.out(Easing.quad),
            }),
        ]).start();
    }, []);

    return (
        <Animated.Text
            style={[
                styles.text,
                {
                    opacity,
                    transform: [
                        { translateY },
                        { scale }
                    ],
                },
            ]}
        >
            {children}
        </Animated.Text>
    );
}

const styles = StyleSheet.create({
    text: {
        fontSize: 16,
        lineHeight: 24,
    },
});

/**
 * FormulaDisplay Component - Modern Design
 * Clean formula rendering with dark mode
 */

import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Spacing, Typography } from '../constants';
import { useTheme } from '../hooks/useTheme';

interface FormulaDisplayProps {
    formulas: string[];
    style?: any;
}

export function FormulaDisplay({ formulas, style }: FormulaDisplayProps) {
    const { colors } = useTheme();

    if (!formulas || formulas.length === 0) return null;

    return (
        <View style={[styles.container, { borderTopColor: colors.borderLight }, style]}>
            <Text style={[styles.title, { color: colors.textSecondary }]}>📐 Formulas</Text>
            {formulas.map((formula, index) => (
                <View key={index} style={[styles.formulaRow, { backgroundColor: colors.surfaceElevated }]}>
                    <Text style={[styles.formula, { color: colors.text }]}>
                        {formula}
                    </Text>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: Spacing.md,
        paddingTop: Spacing.md,
        borderTopWidth: 1,
    },
    title: {
        ...Typography.caption,
        fontWeight: '600',
        marginBottom: Spacing.sm,
    },
    formulaRow: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.sm,
        marginBottom: Spacing.xs,
    },
    formula: {
        ...Typography.body,
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        fontSize: 14,
    },
});

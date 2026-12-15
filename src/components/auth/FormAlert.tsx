import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CircleAlert, CircleCheck } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '../../theme';

type Props = {
  message: string;
  tone?: 'error' | 'success';
};

/** Mensaje en recuadro para errores del servidor o confirmaciones. */
export default function FormAlert({ message, tone = 'error' }: Props) {
  const success = tone === 'success';
  const Icon = success ? CircleCheck : CircleAlert;
  const color = success ? colors.success : colors.error;

  return (
    <View
      style={[
        styles.box,
        {
          backgroundColor: success
            ? colors.successBackground
            : colors.errorSoftBackground,
        },
      ]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Icon size={18} color={color} strokeWidth={2} />
      <Text
        style={[styles.text, { color: success ? colors.successText : color }]}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  text: {
    ...typography.meta,
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
  },
});

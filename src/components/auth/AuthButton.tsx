import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { colors, radius, shadows, spacing, typography } from '../../theme';

type Props = {
  label: string;
  onPress: () => void;
  /** primary: cian · outline: blanco con sombra */
  variant?: 'primary' | 'outline';
  /** Muestra un indicador de carga y bloquea el botón */
  loading?: boolean;
  disabled?: boolean;
  /** Ícono a la derecha del texto */
  icon?: LucideIcon;
};

/** Botón grande de las pantallas de cuenta, con estado de carga. */
export default function AuthButton({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon: Icon,
}: Props) {
  const blocked = loading || disabled;
  const primary = variant === 'primary';

  return (
    <Pressable
      onPress={onPress}
      disabled={blocked}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: blocked, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.primary : styles.outline,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <View style={styles.content}>
          <Text style={[styles.label, !primary && styles.outlineLabel]}>
            {label}
          </Text>
          {Icon ? (
            <Icon size={20} color={colors.primary} strokeWidth={2.25} />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
  },
  primary: {
    backgroundColor: colors.accent,
  },
  outline: {
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    ...typography.button,
    color: colors.primary,
  },
  outlineLabel: {
    fontSize: 16,
    color: colors.textPrimary,
  },
});

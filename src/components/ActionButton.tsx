import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { colors, fonts, radius, shadows, spacing } from '../theme';

type Variant = 'primary' | 'accent' | 'light';

type Props = {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  /** primary: azul marino · accent: cian · light: blanco */
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const PALETTE: Record<Variant, { background: string; text: string }> = {
  primary: { background: colors.primary, text: colors.textOnPrimary },
  accent: { background: colors.accent, text: colors.primary },
  light: { background: colors.surface, text: colors.primary },
};

/** Botón grande con ícono: "Escanear boletos", "Linterna", "Código manual". */
export default function ActionButton({
  label,
  onPress,
  icon: Icon,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: Props) {
  const { background, text } = PALETTE[variant];
  const blocked = loading || disabled;

  return (
    <Pressable
      onPress={onPress}
      disabled={blocked}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: blocked, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background },
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={text} />
      ) : (
        <View style={styles.content}>
          {Icon ? <Icon size={24} color={text} strokeWidth={2} /> : null}
          <Text style={[styles.label, { color: text }]} numberOfLines={1}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    ...shadows.cardRaised,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    lineHeight: 24,
    flexShrink: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
});

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';

import { colors, fonts, spacing } from '../theme';

type Props = {
  title: string;
  /** Muestra la flecha para regresar */
  onBack?: () => void;
};

/** Barra azul con el título al centro, como en los diseños del escáner. */
export default function AppHeader({ title, onBack }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Regresar"
            hitSlop={8}
            style={styles.back}
          >
            <ArrowLeft size={24} color={colors.textOnPrimary} strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
  },
  row: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 56,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 19,
    lineHeight: 26,
    color: colors.textOnPrimary,
    textAlign: 'center',
  },
  back: {
    position: 'absolute',
    left: spacing.xl,
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
});

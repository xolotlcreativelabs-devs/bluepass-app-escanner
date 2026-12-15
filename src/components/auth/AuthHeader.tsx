import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';

import { colors, fonts, spacing } from '../../theme';

const logo = require('../../assets/logo-icon.png');

type Props = {
  onBack?: () => void;
};

/** Encabezado azul de las pantallas de cuenta: regresar y logo al centro. */
export default function AuthHeader({ onBack }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <View style={styles.brand} pointerEvents="none">
          <Image source={logo} style={styles.logo} />
          <Text style={styles.wordmark} accessibilityRole="header">
            Blue<Text style={styles.wordmarkAccent}>Pass</Text>
          </Text>
        </View>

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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  brand: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  logo: {
    width: 32,
    height: 32,
  },
  wordmark: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.textOnPrimary,
  },
  wordmarkAccent: {
    color: colors.accent,
  },
  back: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

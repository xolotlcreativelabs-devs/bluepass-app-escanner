import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing } from '../theme';

const logo = require('../assets/logo-full.png');

/** Tiempo mínimo en pantalla, para que el logo no parpadee. */
const MIN_DURATION_MS = 1500;

type Props = {
  /** Se llama cuando termina la carga inicial */
  onFinish: () => void;
};

/**
 * 01 Splash: logo y "Cargando" mientras la app se prepara.
 * Con el backend, aquí se revisará si hay una sesión guardada.
 */
export default function SplashScreen({ onFinish }: Props) {
  const dots = useRef([0, 1, 2].map(() => new Animated.Value(0.3))).current;

  useEffect(() => {
    // Los tres puntos se encienden uno tras otro, en bucle.
    const animation = Animated.loop(
      Animated.stagger(
        180,
        dots.map(dot =>
          Animated.sequence([
            Animated.timing(dot, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(dot, {
              toValue: 0.3,
              duration: 300,
              useNativeDriver: true,
            }),
          ]),
        ),
      ),
    );
    animation.start();

    const timer = setTimeout(onFinish, MIN_DURATION_MS);
    return () => {
      animation.stop();
      clearTimeout(timer);
    };
  }, [dots, onFinish]);

  return (
    <View style={styles.screen}>
      <Image
        source={logo}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="BluePass. Tu entrada a grandes momentos"
      />

      <View
        style={styles.loading}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Cargando"
      >
        <View style={styles.dots}>
          {dots.map((opacity, index) => (
            <Animated.View key={index} style={[styles.dot, { opacity }]} />
          ))}
        </View>
        <Text style={styles.loadingText}>Cargando</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  logo: {
    width: 240,
    height: 224,
  },
  loading: {
    position: 'absolute',
    bottom: '22%',
    alignItems: 'center',
    gap: spacing.lg,
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  loadingText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.5,
    color: colors.textOnPrimary,
    opacity: 0.7,
  },
});

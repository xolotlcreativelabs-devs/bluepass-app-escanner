import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { colors } from '../../theme';

type Props = {
  size: number;
  /** Detiene la línea animada (por ejemplo, mientras se valida) */
  paused?: boolean;
};

const CORNER = 44;
const THICKNESS = 4;

/** Recuadro con esquinas cian y una línea que recorre el área de lectura. */
export default function ScanFrame({ size, paused = false }: Props) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (paused) {
      progress.stopAnimation();
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [paused, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [CORNER / 2, size - CORNER / 2],
  });

  return (
    <View
      style={{ width: size, height: size }}
      pointerEvents="none"
      accessible={false}
    >
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.topRight]} />
      <View style={[styles.corner, styles.bottomLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />
      <Animated.View style={[styles.line, { transform: [{ translateY }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: colors.accent,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: THICKNESS,
    borderLeftWidth: THICKNESS,
    borderTopLeftRadius: 6,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: THICKNESS,
    borderRightWidth: THICKNESS,
    borderTopRightRadius: 6,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: THICKNESS,
    borderLeftWidth: THICKNESS,
    borderBottomLeftRadius: 6,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: THICKNESS,
    borderRightWidth: THICKNESS,
    borderBottomRightRadius: 6,
  },
  line: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.accent,
    boxShadow: '0px 0px 12px 2px rgba(0, 193, 253, 0.8)',
  },
});

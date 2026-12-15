import React, { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors } from '../theme';

type Props = {
  /** Color del degradado (por defecto, azul oscuro de BluePass) */
  color?: string;
  /** Opacidad en la parte de abajo */
  bottomOpacity?: number;
  /** Opacidad a la mitad de la imagen */
  middleOpacity?: number;
};

/**
 * Degradado oscuro de abajo hacia arriba para que el texto sobre una
 * imagen se lea bien.
 */
export default function ImageShade({
  color = colors.primaryDark,
  bottomOpacity = 0.9,
  middleOpacity = 0.3,
}: Props) {
  const gradientId = `shade-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={color} stopOpacity={bottomOpacity} />
          <Stop offset="0.5" stopColor={color} stopOpacity={middleOpacity} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
    </Svg>
  );
}

import React from 'react';
import {
  Image,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors } from '../theme';

const placeholder = require('../assets/event-placeholder.png');

type Props = {
  imageUrl: string | null;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

/**
 * Imagen del evento con su contenido encima (insignias, títulos).
 * Sin imagen, muestra la imagen genérica de BluePass.
 */
export default function EventImage({ imageUrl, style, children }: Props) {
  return (
    <View style={[styles.container, style]}>
      <Image
        source={imageUrl ? { uri: imageUrl } : placeholder}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: colors.primaryDark,
  },
});

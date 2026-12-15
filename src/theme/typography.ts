import { StyleSheet } from 'react-native';

/**
 * Nombres de los archivos de fuente en android/app/src/main/assets/fonts.
 * En Android se usa el nombre del archivo sin la extensión .ttf.
 * No combines fontFamily con fontWeight: el grosor ya viene en cada archivo.
 */
export const fonts = {
  regular: 'PlusJakartaSans-Regular',
  medium: 'PlusJakartaSans-Medium',
  semiBold: 'PlusJakartaSans-SemiBold',
  bold: 'PlusJakartaSans-Bold',
} as const;

/** Estilos de texto que se repiten en el diseño de Figma. */
export const typography = StyleSheet.create({
  /** Título sobre la imagen del evento */
  heroTitle: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.2,
  },
  /** Títulos de sección: "Eventos asignados" */
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  /** Nombre del evento en tarjetas */
  cardTitle: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
  },
  /** Texto de botones principales */
  button: {
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
  },
  /** Texto de párrafo y campos de búsqueda */
  body: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  /** Chips, enlaces y textos del encabezado */
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
  },
  /** Lugar del evento y datos secundarios */
  meta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
  },
  /** Etiquetas pequeñas: "Precio", pestañas de la barra inferior */
  caption: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.22,
  },
  /** Texto pequeño en mayúsculas: "TURNO EN CURSO", "EVENTO" */
  overline: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.55,
    textTransform: 'uppercase',
  },
});

/** Espaciados usados en el diseño (en dp, igual que en Figma). */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  /** Margen lateral de todas las pantallas */
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

/** Radios de esquina. */
export const radius = {
  xs: 4,
  sm: 6,
  /** Miniaturas de eventos */
  md: 8,
  /** Tarjetas, botones y campos */
  lg: 12,
  /** Chips, avatares y botones circulares */
  full: 9999,
} as const;

/** Sombras del diseño. React Native 0.82 acepta boxShadow con la misma sintaxis que CSS. */
export const shadows = {
  /** Tarjetas */
  card: { boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.05)' },
  /** Tarjetas destacadas y botones principales */
  cardRaised: {
    boxShadow:
      '0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)',
  },
  /** Barra inferior */
  nav: { boxShadow: '0px 1px 8px 0px rgba(0, 0, 0, 0.06)' },
} as const;

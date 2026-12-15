/**
 * Paleta de BluePass Acceso. Son los mismos colores de la app de compradores,
 * más los de los resultados de validación (diseños del escáner en Figma).
 * Usa siempre estos nombres en lugar de escribir colores en las pantallas.
 */
export const colors = {
  /** Azul marino: encabezados, botones principales y pestaña activa */
  primary: '#002E89',
  /** Azul oscuro: insignia "Online" y textos sobre cian */
  primaryDark: '#001B5A',
  /** Cian: botones de acción y acentos */
  accent: '#00C1FD',
  /** Fondo suave del acento (íconos de Bienvenida) */
  accentBackground: '#E5F8FF',
  /** Texto de enlaces sobre fondo claro: "¿Olvidaste tu contraseña?" */
  link: '#006687',

  /** Fondo general de las pantallas */
  background: '#F8F9FF',
  /** Fondo de tarjetas y campos */
  surface: '#FFFFFF',
  /** Fondo de bloques suaves: datos del boleto, estado del turno */
  surfaceTint: '#EFF3FF',

  /** Texto principal */
  textPrimary: '#121C2A',
  /** Texto secundario y etiquetas */
  textSecondary: '#747683',
  /** Texto de apoyo más oscuro */
  textMuted: '#444652',
  /** Texto sobre fondos azules */
  textOnPrimary: '#FFFFFF',

  /** Divisores y bordes suaves */
  divider: '#E6EEFF',

  /** Acceso autorizado */
  success: '#0A9446',
  successText: '#00753A',
  successBackground: '#DDF7E8',
  /** Evento incorrecto o aviso */
  warning: '#B26A00',
  warningBackground: '#FFE6C2',
  /** Acceso rechazado: ya utilizado, cancelado, no encontrado */
  error: '#BA1A1A',
  errorBackground: '#FFDAD6',
  errorSoftBackground: '#FFF0EE',
  /** Sin respuesta del servidor */
  neutral: '#5B6478',
  neutralBackground: '#E9ECF3',

  /** Punto azul de "Personal autorizado" y "Activo hoy" */
  statusDot: '#4D7CFE',
  /** Botón central "Escanear" cuando no está activo */
  navCenter: '#3B4150',
  /** Fondo de la barra inferior */
  navBackground: '#FFFFFF',

  /** Capa azul sobre la imagen de la cámara y de los eventos */
  cameraShade: 'rgba(0, 27, 90, 0.55)',
  /** Fondo oscuro translúcido: indicaciones sobre la cámara */
  overlayDark: 'rgba(18, 28, 42, 0.7)',
  /** Insignia blanca sobre imágenes: "Activo hoy" */
  floatingBadge: 'rgba(255, 255, 255, 0.92)',
  /** Fondo oscuro detrás de ventanas emergentes */
  backdrop: 'rgba(18, 28, 42, 0.6)',
} as const;

export type ColorName = keyof typeof colors;

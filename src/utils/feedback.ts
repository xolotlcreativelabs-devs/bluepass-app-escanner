import { Vibration } from 'react-native';

import type { ScanOutcome } from '../data/types';

/**
 * Vibración al validar: una corta si el acceso es válido y dos largas si se
 * rechaza, para que el personal lo note sin mirar la pantalla.
 */
export function vibrateFor(outcome: ScanOutcome) {
  if (outcome === 'valid') {
    Vibration.vibrate(80);
  } else {
    Vibration.vibrate([0, 180, 120, 180]);
  }
}

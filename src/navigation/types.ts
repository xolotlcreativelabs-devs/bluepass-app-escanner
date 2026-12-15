import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { ScanRecord } from '../data/types';

/** Pestañas de la barra inferior. */
export type TabParamList = {
  Inicio: undefined;
  Escanear: undefined;
  Historial: undefined;
};

export type RootStackParamList = {
  // Sin sesión
  Bienvenida: undefined;
  IniciarSesion: undefined;
  RecuperarContrasena: undefined;
  // Con sesión
  Tabs: NavigatorScreenParams<TabParamList>;
  /** Ventana para escribir el ID de entrada cuando el QR no se lee */
  CodigoManual: undefined;
  ResultadoValidacion: { record: ScanRecord };
};

/** Props de una pestaña que también puede abrir pantallas de la pila. */
export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

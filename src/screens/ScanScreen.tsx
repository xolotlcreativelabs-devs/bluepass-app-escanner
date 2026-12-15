import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import {
  CalendarX,
  CameraOff,
  CloudCheck,
  Flashlight,
  FlashlightOff,
  Keyboard,
  ScanLine,
  WifiOff,
} from 'lucide-react-native';

import ActionButton from '../components/ActionButton';
import AppHeader from '../components/AppHeader';
import EventBanner from '../components/scan/EventBanner';
import ScanFrame from '../components/scan/ScanFrame';
import { useAppActive } from '../hooks/useAppActive';
import type { TabScreenProps } from '../navigation/types';
import { useScanner } from '../state/ScannerContext';
import { colors, fonts, radius, spacing, typography } from '../theme';
import { vibrateFor } from '../utils/feedback';

type Props = TabScreenProps<'Escanear'>;

/** No vuelve a leer el mismo código durante este tiempo. */
const SAME_CODE_COOLDOWN_MS = 3000;

/** 07 Escanear QR (CK-03): cámara, linterna y código manual. */
export default function ScanScreen({ navigation }: Props) {
  const { activeEvent, online, validate } = useScanner();
  const { width } = useWindowDimensions();
  const focused = useIsFocused();
  const appActive = useAppActive();
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [torch, setTorch] = useState(false);
  const [validating, setValidating] = useState(false);

  const busy = useRef(false);
  const lastRead = useRef<{ value: string; at: number } | null>(null);

  const frameSize = Math.min(width - spacing.xxl * 4, 260);

  const handleCode = useCallback(
    async (value: string) => {
      const now = Date.now();
      const repeated =
        lastRead.current?.value === value &&
        now - lastRead.current.at < SAME_CODE_COOLDOWN_MS;
      if (busy.current || repeated) {
        return;
      }
      busy.current = true;
      lastRead.current = { value, at: now };
      setValidating(true);
      try {
        const record = await validate(value, 'camera');
        vibrateFor(record.outcome);
        navigation.navigate('ResultadoValidacion', { record });
      } finally {
        busy.current = false;
        setValidating(false);
      }
    },
    [navigation, validate],
  );

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: codes => {
      const value = codes[0]?.value;
      if (value) {
        handleCode(value);
      }
    },
  });

  const askPermission = async () => {
    const granted = await requestPermission();
    setPermissionDenied(!granted);
  };

  if (!activeEvent) {
    return (
      <View style={styles.screen}>
        <AppHeader title="Escanear QR" />
        <View style={styles.message}>
          <View style={styles.messageIcon}>
            <CalendarX size={28} color={colors.primary} strokeWidth={2} />
          </View>
          <Text style={styles.messageTitle}>Elige un evento</Text>
          <Text style={styles.messageText}>
            En Inicio toca "Escanear boletos" en el evento de hoy para empezar a
            validar entradas.
          </Text>
          <ActionButton
            label="Ir a Inicio"
            onPress={() => navigation.navigate('Inicio')}
            style={styles.messageButton}
          />
        </View>
      </View>
    );
  }

  const cameraReady = hasPermission && device;
  const torchAvailable = Boolean(device?.hasTorch);

  return (
    <View style={styles.screen}>
      <AppHeader title="Escanear QR" />
      <EventBanner event={activeEvent} online={online} />

      <View style={styles.viewer}>
        {cameraReady ? (
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={focused && appActive}
            codeScanner={codeScanner}
            torch={torch && torchAvailable ? 'on' : 'off'}
          />
        ) : null}
        <View style={[StyleSheet.absoluteFill, styles.shade]} />

        {cameraReady ? (
          <>
            <View style={styles.hint}>
              <ScanLine size={18} color={colors.accent} strokeWidth={2} />
              <Text style={styles.hintText}>
                Coloca el código QR dentro del recuadro
              </Text>
            </View>
            <View style={styles.frameArea}>
              <ScanFrame size={frameSize} paused={validating} />
            </View>
          </>
        ) : (
          <View style={styles.frameArea}>
            <View style={styles.cameraMessage}>
              <CameraOff
                size={32}
                color={colors.textOnPrimary}
                strokeWidth={2}
              />
              {!hasPermission ? (
                <>
                  <Text style={styles.cameraText}>
                    Permite el uso de la cámara para leer el código QR de los
                    boletos.
                  </Text>
                  <ActionButton
                    label={
                      permissionDenied ? 'Abrir ajustes' : 'Permitir cámara'
                    }
                    variant="accent"
                    onPress={
                      permissionDenied
                        ? () => Linking.openSettings()
                        : askPermission
                    }
                    style={styles.cameraButton}
                  />
                </>
              ) : (
                <Text style={styles.cameraText}>
                  No encontramos una cámara en este equipo. Usa "Código manual"
                  para validar los boletos.
                </Text>
              )}
            </View>
          </View>
        )}

        <View style={styles.controls}>
          <View style={styles.buttons}>
            <ActionButton
              label={torch ? 'Apagar' : 'Linterna'}
              icon={torch ? FlashlightOff : Flashlight}
              variant="accent"
              disabled={!cameraReady || !torchAvailable}
              onPress={() => setTorch(current => !current)}
              style={styles.half}
            />
            <ActionButton
              label="Código manual"
              icon={Keyboard}
              variant="light"
              disabled={validating}
              onPress={() => navigation.navigate('CodigoManual')}
              style={styles.half}
            />
          </View>
          <View style={styles.server}>
            {online ? (
              <CloudCheck size={18} color={colors.accent} strokeWidth={2} />
            ) : (
              <WifiOff
                size={18}
                color={colors.errorBackground}
                strokeWidth={2}
              />
            )}
            <Text style={styles.serverText}>
              {online
                ? 'Validación instantánea en servidor central'
                : 'Sin conexión: no se pueden confirmar accesos'}
            </Text>
          </View>
        </View>

        {validating ? (
          <View style={[StyleSheet.absoluteFill, styles.validating]}>
            <View style={styles.validatingBox}>
              <ActivityIndicator color={colors.primary} size="large" />
              <Text style={styles.validatingText}>Validando boleto…</Text>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  viewer: {
    flex: 1,
    backgroundColor: colors.primaryDark,
  },
  shade: {
    backgroundColor: 'rgba(0, 27, 90, 0.35)',
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.overlayDark,
  },
  hintText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textOnPrimary,
  },
  frameArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraMessage: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xxxl,
  },
  cameraText: {
    ...typography.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textOnPrimary,
    textAlign: 'center',
  },
  cameraButton: {
    alignSelf: 'stretch',
    marginTop: spacing.sm,
  },
  controls: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  server: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  serverText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textOnPrimary,
  },
  validating: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 27, 90, 0.45)',
  },
  validatingBox: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  validatingText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  message: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xxxl,
  },
  messageIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.divider,
  },
  messageTitle: {
    ...typography.sectionTitle,
    color: colors.textPrimary,
  },
  messageText: {
    ...typography.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
    textAlign: 'center',
  },
  messageButton: {
    alignSelf: 'stretch',
    marginTop: spacing.md,
  },
});

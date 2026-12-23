import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { StaffUser } from '../data/types';
import * as authService from '../services/authService';

type SessionContextValue = {
  /** Personal con sesión iniciada, o null */
  user: StaffUser | null;
  /** false mientras se revisa si hay una sesión guardada en el teléfono */
  ready: boolean;
  signIn: (
    email: string,
    password: string,
  ) => Promise<authService.SignInResult>;
  /** "Continuar con Google" (solo cuentas que ya son de personal) */
  signInWithGoogle: () => Promise<authService.SignInResult>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Sesión del personal de acceso (CK-01).
 * Con Firebase la sesión se guarda en el teléfono y se recupera al abrir
 * la app; con datos de ejemplo se pierde al cerrarla.
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    authService.restoreSession().then(restored => {
      if (!cancelled) {
        setUser(restored);
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await authService.signIn(email, password);
    if (result.ok) {
      setUser(result.user);
    }
    return result;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const result = await authService.signInWithGoogle();
    if (result.ok) {
      setUser(result.user);
    }
    return result;
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, signIn, signInWithGoogle, signOut }),
    [user, ready, signIn, signInWithGoogle, signOut],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession debe usarse dentro de SessionProvider');
  }
  return context;
}

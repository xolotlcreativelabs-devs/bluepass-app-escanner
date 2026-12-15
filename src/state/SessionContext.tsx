import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import type { StaffUser } from '../data/types';
import * as authService from '../services/authService';

type SessionContextValue = {
  /** Personal con sesión iniciada, o null */
  user: StaffUser | null;
  signIn: (
    email: string,
    password: string,
  ) => Promise<authService.SignInResult>;
  signOut: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Sesión del personal de acceso (CK-01).
 * Por ahora la sesión se pierde al cerrar la app; con Firebase se guardará.
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<StaffUser | null>(null);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await authService.signIn(email, password);
    if (result.ok) {
      setUser(result.user);
    }
    return result;
  }, []);

  const signOut = useCallback(() => setUser(null), []);

  const value = useMemo(
    () => ({ user, signIn, signOut }),
    [user, signIn, signOut],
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

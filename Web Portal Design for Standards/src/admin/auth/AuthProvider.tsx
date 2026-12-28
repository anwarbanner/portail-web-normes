import React, { createContext, useContext, useEffect, useState } from 'react';
import type { UserSession } from '../types';
import { AuthControllerService } from '../api/generated';
import { resolveSessionRole } from '../../app/auth';

type AuthContextValue = {
  user: UserSession | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  ready: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('adm_session');
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as UserSession;
        setUser(parsed);
      } catch {}
    }
    setReady(true);
  }, []);

  const login = async (email: string, password: string) => {
    const resp = await AuthControllerService.login({ username: email, password });
    const accessToken = resp?.accessToken ?? '';
    const role = resolveSessionRole(accessToken, email) === 'admin' ? 'ADMIN' : 'USER';
    const session: UserSession = { token: accessToken, email, role };
    localStorage.setItem('adm_session', JSON.stringify(session));
    setUser(session);
  };

  const logout = () => {
    localStorage.removeItem('adm_session');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, ready }}>{children}</AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

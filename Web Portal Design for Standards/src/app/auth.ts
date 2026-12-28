import { getRoleFromToken } from '../utils/jwt';

const AUTH_STORAGE_KEY = 'cerimme_user_session';

type UserSession = {
  username: string;
  email?: string;
  token?: string;
  loggedInAt: string;
  role: 'client' | 'admin';
};

export function isAdminUsername(username?: string) {
  return String(username ?? '').trim().toLowerCase() === 'admin';
}

export function resolveSessionRole(
  token?: string,
  username?: string,
  fallbackRole: 'client' | 'admin' = 'client'
) {
  if (getRoleFromToken(token) === 'admin' || isAdminUsername(username)) {
    return 'admin' as const;
  }

  return fallbackRole;
}

export function saveSession(username: string, role: 'client' | 'admin' = 'client', token?: string) {
  const payload: UserSession = {
    username,
    email: username,
    token,
    loggedInAt: new Date().toISOString(),
    role,
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
}

export function getSession(): UserSession | null {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as UserSession;
    if (!parsed?.username && !parsed?.email) return null;
    if (!parsed?.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return getSession() !== null;
}

export function isAdmin() {
  const session = getSession();
  return session?.role === 'admin';
}

export function clearSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function logout() {
  // clear both front-facing session and admin session
  clearSession();
  try {
    localStorage.removeItem('adm_session');
  } catch {}
}

import { AuthControllerService } from './generated';
import { isTokenExpired } from '../../utils/jwt';
import { resolveSessionRole, saveSession } from '../../app/auth';

/**
 * Attempt to refresh the access token using refreshToken from session storage.
 * If successful, updates adm_session with the new accessToken.
 * Returns true if refresh succeeded, false otherwise.
 */
export async function refreshAccessToken(): Promise<boolean> {
  try {
    const raw = localStorage.getItem('adm_session');
    if (!raw) return false;

    const session = JSON.parse(raw) as { token: string; email: string; role: string };
    const refreshToken = (session as any)?.refreshToken;

    if (!refreshToken) {
      console.warn('No refreshToken in session');
      return false;
    }

    // Call backend refresh endpoint (if it exists).
    // Adjust endpoint name based on your backend.
    const response = await (AuthControllerService as any).refresh?.({ refreshToken })
      || (AuthControllerService as any).refreshToken?.({ refreshToken });

    if (!response?.accessToken) {
      console.warn('Refresh response missing accessToken');
      return false;
    }

    // Update session with new token
    const newAccessToken = response.accessToken;
    const newRole = resolveSessionRole(
      newAccessToken,
      session.email,
      session.role === 'ADMIN' ? 'admin' : 'client'
    );
    saveSession(session.email, newRole, newAccessToken);

    // Also update adm_session for admin area
    localStorage.setItem(
      'adm_session',
      JSON.stringify({
        token: newAccessToken,
        email: session.email,
        role: newRole === 'admin' ? 'ADMIN' : 'USER',
        refreshToken: response.refreshToken || refreshToken,
      })
    );

    return true;
  } catch (err) {
    console.error('Token refresh failed:', err);
    return false;
  }
}

/**
 * Check token validity and refresh if needed.
 * If refresh fails or token still invalid, clear sessions and return false.
 */
export async function ensureValidToken(): Promise<boolean> {
  const raw = localStorage.getItem('adm_session');
  if (!raw) return false;

  const session = JSON.parse(raw) as { token: string };
  const accessToken = session?.token;

  if (!isTokenExpired(accessToken)) {
    return true; // Token is still valid
  }

  // Token is expired; try to refresh
  const refreshed = await refreshAccessToken();
  if (refreshed) {
    return true; // Successfully refreshed
  }

  // Refresh failed; clear sessions
  localStorage.removeItem('adm_session');
  localStorage.removeItem('cerimme_user_session');
  return false;
}

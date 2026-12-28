export function parseJwt(token?: string) {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const decoded = decodeURIComponent(
      atob(payload)
        .split('')
        .map(function (c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join('')
    );
    return JSON.parse(decoded);
  } catch (e) {
    return null;
  }
}

export function isTokenExpired(token?: string): boolean {
  const payload = parseJwt(token) as any;
  if (!payload || !payload.exp) return true;
  return payload.exp * 1000 < Date.now();
}

export function getRoleFromToken(token?: string): 'admin' | 'client' | 'unknown' {
  const payload = parseJwt(token) as any;
  if (!payload) return 'unknown';

  const checkArray = (arr: any) => {
    if (!arr) return false;
    if (Array.isArray(arr)) return arr.some((v) => /ADMIN/i.test(String(v)));
    return /ADMIN/i.test(String(arr));
  };

  if (checkArray(payload.roles) || checkArray(payload.authorities) || /ADMIN/i.test(String(payload.role))) {
    return 'admin';
  }

  return 'client';
}

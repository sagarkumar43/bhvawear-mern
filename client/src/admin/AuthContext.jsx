import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, ApiError } from '../api/client';

const TOKEN_KEY = 'sw_admin_token';
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const readToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
const writeToken = t => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } };

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken);
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(!!token);

  const logout = useCallback(() => { writeToken(null); setToken(null); setAdmin(null); }, []);

  /** Authenticated request; logs out automatically when the session expires */
  const request = useCallback(async (path, opts = {}) => {
    try {
      return await api(`/api/admin${path}`, { ...opts, token });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) logout();
      throw e;
    }
  }, [token, logout]);

  // Validate a saved token on load
  useEffect(() => {
    if (!token) { setChecking(false); return; }
    let alive = true;
    api('/api/admin/me', { token })
      .then(me => { if (alive) setAdmin(me); })
      .catch(() => { if (alive) logout(); })
      .finally(() => { if (alive) setChecking(false); });
    return () => { alive = false; };
  }, [token, logout]);

  const login = useCallback(async (email, password) => {
    const res = await api('/api/admin/login', { method: 'POST', body: { email, password } });
    writeToken(res.token);
    setAdmin(res.admin);
    setToken(res.token);
  }, []);

  const value = useMemo(() => ({ token, admin, setAdmin, checking, login, logout, request }),
    [token, admin, checking, login, logout, request]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

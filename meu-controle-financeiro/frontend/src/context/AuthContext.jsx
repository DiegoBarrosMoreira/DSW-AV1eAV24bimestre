import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);
const TOKEN_KEY = 'meusaldo_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setReady(true);
  }, []);

  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [logout]);

  useEffect(() => {
    let active = true;
    if (!token) {
      setReady(true);
      return () => { active = false; };
    }
    api('/auth/me', { token })
      .then(({ user: currentUser }) => { if (active) setUser(currentUser); })
      .catch(() => { if (active) logout(); })
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [token, logout]);

  const authenticate = useCallback(async (endpoint, credentials) => {
    const result = await api(endpoint, { method: 'POST', body: JSON.stringify(credentials) });
    localStorage.setItem(TOKEN_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
    setReady(true);
    return result.user;
  }, []);

  const value = useMemo(() => ({
    user,
    token,
    ready,
    login: (credentials) => authenticate('/auth/login', credentials),
    register: (credentials) => authenticate('/auth/register', credentials),
    logout,
  }), [user, token, ready, authenticate, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  return context;
}

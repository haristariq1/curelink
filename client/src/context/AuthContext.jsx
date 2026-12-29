import { createContext, use, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth.js';
import { clearToken, getToken, onSessionEnd, saveToken } from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => use(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(!getToken());

  useEffect(() => {
    onSessionEnd(() => {
      clearToken();
      setUser(null);
    });
    if (!getToken()) return;
    authApi
      .getProfile()
      .then(setUser)
      .catch(() => {})
      .finally(() => setIsReady(true));
  }, []);

  const value = useMemo(() => {
    const startSession = (session) => {
      saveToken(session.token);
      setUser(session.user);
    };
    return {
      user,
      isReady,
      setUser,
      login: async (details) => startSession(await authApi.login(details)),
      register: async (details) => startSession(await authApi.register(details)),
      changePassword: async (details) => startSession(await authApi.changePassword(details)),
      logout: () => {
        clearToken();
        setUser(null);
      },
    };
  }, [user, isReady]);

  return <AuthContext value={value}>{children}</AuthContext>;
}

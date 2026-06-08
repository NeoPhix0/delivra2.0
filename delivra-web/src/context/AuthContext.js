/**
 * AUTH CONTEXT - Real backend authentication via delivra-shared
 */
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authService, storageAdapter } from '../services/apiClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    isAuthenticated: false,
    user: null,
    token: null,
    role: null,
    loading: true,
  });

  // Restore auth state from localStorage on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const user = await storageAdapter.getUser();
        const token = await storageAdapter.getToken();
        if (user && token) {
          setAuth({
            isAuthenticated: true,
            user,
            token,
            role: (user.role || '').toLowerCase(),
            loading: false,
          });
        } else {
          setAuth(prev => ({ ...prev, loading: false }));
        }
      } catch {
        setAuth(prev => ({ ...prev, loading: false }));
      }
    };
    restoreSession();
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await authService.login(email, password);
    const normalizedRole = (response.user?.role || '').toLowerCase();
    setAuth({
      isAuthenticated: true,
      user: response.user,
      token: response.token,
      role: normalizedRole,
      loading: false,
    });
    return response;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (_) {}
    await storageAdapter.clearAuth();
    setAuth({ isAuthenticated: false, user: null, token: null, role: null, loading: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...auth, login, logout, authService }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default AuthContext;

/**
 * AUTH CONTEXT - Uses real AuthService from delivra-shared
 * 
 * This context uses the real authService from @services/api for backend integration.
 * Authentication state is persisted using the storageAdapter from delivra-shared.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, storageAdapter } from '@services/api';

interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'driver' | 'client';
  token: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  role: 'admin' | 'driver' | 'client' | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ token: string; user: User }>;
  logout: () => Promise<void>;
  register: (data: any) => Promise<{ token: string; user: User }>;
  authService: any;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<'admin' | 'driver' | 'client' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const tokenData = await storageAdapter.getToken();
        
        if (tokenData) {
          const userData = await authService.getMe();
          if (userData) {
            setIsAuthenticated(true);
            setUser(userData as User);
            setToken(tokenData);
            setRole(userData.role);
          } else {
            // Token exists but getMe failed, clear auth
            await authService.logout();
            setIsAuthenticated(false);
            setUser(null);
            setToken(null);
            setRole(null);
          }
        } else {
          setIsAuthenticated(false);
          setUser(null);
          setToken(null);
          setRole(null);
        }
      } catch (error) {
        console.error('Auth init error:', error);
        setIsAuthenticated(false);
        setUser(null);
        setToken(null);
        setRole(null);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authService.login(email, password);
    
    setIsAuthenticated(true);
    setUser(response.user as User);
    setToken(response.token);
    setRole(response.user.role);
    
    return response;
  };

  const logout = async () => {
    await authService.logout();
    setIsAuthenticated(false);
    setUser(null);
    setToken(null);
    setRole(null);
  };

  const register = async (data: any) => {
    const response = await authService.register(data);
    
    setIsAuthenticated(true);
    setUser(response.user as User);
    setToken(response.token);
    setRole(response.user.role);
    
    return response;
  };

  const value: AuthContextType = {
    isAuthenticated,
    user,
    token,
    role,
    loading,
    login,
    logout,
    register,
    authService,
  };

  return (
    <AuthContext.Provider value={value}>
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

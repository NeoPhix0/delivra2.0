/**
 * AUTH GUARD - Protects routes based on authentication and role
 * TODO: Remplacer par nouvelle implémentation avec nouvelle API backend
 */

import React, { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@context/AuthContext';
import { redirectByRole, UserRole } from '@services/navigation';

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'driver' | 'client' | null;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children, requiredRole = null }) => {
  const { isAuthenticated, role, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    // Check if user is authenticated
    if (!isAuthenticated) {
      router.replace('/(auth)/login');
      return;
    }

    // Check if user has required role
    if (requiredRole && role !== requiredRole) {
      // Redirect to appropriate dashboard based on actual role
      redirectByRole(role as UserRole);
      return;
    }
  }, [isAuthenticated, role, loading, requiredRole]);

  if (loading) {
    return null; // Or show a loading spinner
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  if (requiredRole && role !== requiredRole) {
    return null; // Will redirect in useEffect
  }

  return <>{children}</>;
};

export default AuthGuard;

'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { authAPI } from '@/lib/api';

interface AuthContextType {
  isInitialized: boolean;
}

const AuthContext = createContext<AuthContextType>({ isInitialized: false });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, token, setAuth, clearAuth } = useAuthStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        
        if (storedToken && !user) {
          // Try to restore user from token
          try {
            const response = await authAPI.getMe();
            setAuth(response.data, storedToken);
          } catch (error) {
            // Token is invalid, clear it
            localStorage.removeItem('token');
            clearAuth();
          }
        } else if (token && !user) {
          // If we have token in store but no user, restore user
          try {
            const response = await authAPI.getMe();
            setAuth(response.data, token);
          } catch (error) {
            clearAuth();
          }
        }
      } finally {
        setIsInitialized(true);
      }
    };

    initializeAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ isInitialized }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuthContext = () => useContext(AuthContext);


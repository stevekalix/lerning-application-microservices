import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, LoginCredentials, RegisterPayload } from '../types/auth';
import authService from '../services/authService';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = useCallback(async () => {
    if (!authService.isAuthenticated()) {
      setIsLoading(false);
      return;
    }
    try {
      // Try to get user from parsed token first (fast path)
      const tokenData = authService.parseToken();
      if (tokenData) {
        // Try to fetch full profile
        try {
          const profile = await authService.getProfile();
          setUser(profile);
        } catch {
          // Fallback: build minimal user from token
          setUser({
            id: 0,
            name: tokenData.sub,
            email: tokenData.sub,
            role: (tokenData.role as 'STUDENT' | 'ADMIN') || 'STUDENT',
          });
        }
      }
    } catch {
      authService.logout();
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials: LoginCredentials) => {
    const data = await authService.login(credentials);
    // After login, try to get full profile
    try {
      const profile = await authService.getProfile();
      setUser(profile);
    } catch {
      // Build user from response
      if (data.user) {
        setUser(data.user);
      } else {
        const tokenData = authService.parseToken();
        if (tokenData) {
          setUser({
            id: 0,
            name: tokenData.sub,
            email: tokenData.sub,
            role: (tokenData.role as 'STUDENT' | 'ADMIN') || 'STUDENT',
          });
        }
      }
    }
  };

  const register = async (payload: RegisterPayload) => {
    await authService.register(payload);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user) || authService.isAuthenticated(),
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export default AuthContext;

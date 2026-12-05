import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(undefined);

const TOKEN_KEY = 'realtyindosys_token';
const USER_KEY = 'realtyindosys_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const cached = localStorage.getItem(USER_KEY);
      return token && cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);

  const persistSession = (token, userData) => {
    if (!token || !userData) {
      throw new Error('Invalid authentication response received from server.');
    }
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [clearSession]);

  useEffect(() => {
    const hydrateUser = async () => {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        localStorage.removeItem(USER_KEY);
        setUser(null);
        setAuthLoading(false);
        return;
      }

      try {
        const res = await authApi.getMe();
        if (res.user) {
          localStorage.setItem(USER_KEY, JSON.stringify(res.user));
          setUser(res.user);
        } else {
          clearSession();
        }
      } catch {
        clearSession();
      } finally {
        setAuthLoading(false);
      }
    };

    hydrateUser();
  }, [clearSession]);

  const login = async (email, password) => {
    const res = await authApi.login({
      email: String(email || '').trim().toLowerCase(),
      password: String(password || ''),
    });
    persistSession(res.token, res.user);
    return res.user;
  };

  const register = async (name, email, password, phone = '') => {
    const res = await authApi.register({
      name: String(name || '').trim(),
      email: String(email || '').trim().toLowerCase(),
      password: String(password || ''),
      phone: String(phone || '').trim(),
    });
    persistSession(res.token, res.user);
    return res.user;
  };

  const updateProfile = async (payload) => {
    const res = await authApi.updateProfile(payload);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN',
        authLoading,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

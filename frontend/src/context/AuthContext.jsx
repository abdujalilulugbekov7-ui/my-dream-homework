import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('mdh_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem('mdh_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setUnreadCount(data.unreadCount || 0);
      localStorage.setItem('mdh_user', JSON.stringify(data.user));
    } catch {
      localStorage.removeItem('mdh_token');
      localStorage.removeItem('mdh_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (credentials, legacyPassword) => {
    const payload =
      typeof credentials === 'object' && credentials !== null
        ? credentials
        : { email: credentials, password: legacyPassword };
    const { data } = await api.post('/auth/login', payload);
    localStorage.setItem('mdh_token', data.token);
    localStorage.setItem('mdh_user', JSON.stringify(data.user));
    setUser(data.user);
    await refreshMe();
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('mdh_token');
    localStorage.removeItem('mdh_user');
    setUser(null);
    setUnreadCount(0);
  };

  const updateLocalUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('mdh_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        unreadCount,
        setUnreadCount,
        login,
        logout,
        refreshMe,
        updateLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth AuthProvider ichida ishlatilishi kerak');
  return ctx;
};

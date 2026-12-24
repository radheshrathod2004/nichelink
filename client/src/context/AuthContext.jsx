import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('nichelink_token'));
  const [loading, setLoading] = useState(true);
  const [upgradeModal, setUpgradeModal] = useState({ open: false, reason: '' });

  const openUpgradeModal = useCallback((reason = '') => {
    setUpgradeModal({ open: true, reason });
  }, []);

  const closeUpgradeModal = useCallback(() => {
    setUpgradeModal({ open: false, reason: '' });
  }, []);

  const saveSession = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      localStorage.setItem('nichelink_token', nextToken);
      setToken(nextToken);
    }
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const stored = localStorage.getItem('nichelink_token');
    if (!stored) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      return data.user;
    } catch {
      localStorage.removeItem('nichelink_token');
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data.token, data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem('nichelink_token');
    setToken(null);
    setUser(null);
  };

  const role = user?.role || 'Guest';
  const isAdmin = role === 'Admin';
  const isPro =
    isAdmin || (role === 'ProMember' && user?.subscriptionStatus !== 'canceled');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        role,
        isAuthenticated: Boolean(user),
        isAdmin,
        isPro,
        canPost: isPro,
        canMessage: isPro,
        login,
        register,
        logout,
        refreshUser,
        saveSession,
        upgradeModal,
        openUpgradeModal,
        closeUpgradeModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

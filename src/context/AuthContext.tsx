import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { StoreInfo, User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  hasAdmin: boolean;
  storeInfo: StoreInfo;
  refreshUser: () => Promise<void>;
  refreshStoreInfo: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<User>;
  setupAdmin: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (data: {
    name: string;
    phone: string;
    currentPassword?: string;
    newPassword?: string;
  }) => Promise<User>;
}

const defaultStoreInfo: StoreInfo = {
  businessEmail: '',
  whatsappNumber: '',
  instagramUrl: '',
  businessAddress: '',
  businessHours: '',
  upiId: '',
  freeShippingThreshold: 1499,
  defaultDeliveryFee: 99,
  paymentGatewayConfigured: false,
  paymentGatewayProvider: null,
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(defaultStoreInfo);

  const refreshStoreInfo = useCallback(async () => {
    try {
      const info = await apiFetch<StoreInfo>('/api/store-info');
      setStoreInfo(info);
    } catch {
      // keep defaults
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const [meRes, adminRes] = await Promise.all([
        apiFetch<{ user: User | null }>('/api/auth/me'),
        apiFetch<{ hasAdmin: boolean }>('/api/auth/admin-status'),
      ]);
      setUser(meRes.user);
      setHasAdmin(adminRes.hasAdmin);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    refreshStoreInfo();
  }, [refreshUser, refreshStoreInfo]);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await apiFetch<{ user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setUser(res.user);
    return res.user;
  };

  const register = async (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<User> => {
    const res = await apiFetch<{ user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setUser(res.user);
    return res.user;
  };

  const setupAdmin = async (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<User> => {
    const res = await apiFetch<{ user: User }>('/api/auth/admin-setup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setUser(res.user);
    setHasAdmin(true);
    return res.user;
  };

  const logout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  const updateProfile = async (data: {
    name: string;
    phone: string;
    currentPassword?: string;
    newPassword?: string;
  }): Promise<User> => {
    const res = await apiFetch<{ user: User }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    setUser(res.user);
    return res.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        hasAdmin,
        storeInfo,
        refreshUser,
        refreshStoreInfo,
        login,
        register,
        setupAdmin,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

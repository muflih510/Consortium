import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import type { AdminUser } from '../types';
import { loginAdmin, logoutAdmin, subscribeAdminAuth } from '../services/auth';

interface AuthContextValue {
  user: User | null;
  adminProfile: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeAdminAuth((state) => {
      setUser(state.user);
      setAdminProfile(state.adminProfile);
      setLoading(state.loading);
    });
    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    const result = await loginAdmin(email, password);
    setUser(result.user);
    setAdminProfile(result.adminProfile);
  };

  const logout = async () => {
    await logoutAdmin();
    setUser(null);
    setAdminProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, adminProfile, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}


'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { tenants, landlord } from '@/lib/data';

type User = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Tenant';
  avatarUrl: string;
};

type AuthContextType = {
  user: User | null;
  login: (username: string, password?: string) => boolean;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const allUsers: User[] = [
  { ...landlord, role: 'Admin' as const, username: 'admin' },
  ...tenants.map(t => ({ ...t, role: 'Tenant' as const, username: t.email.split('@')[0] })),
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for a logged-in user
    try {
        const storedUser = localStorage.getItem('rent-ease-user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        localStorage.removeItem('rent-ease-user');
    }
    setLoading(false);
  }, []);

  const login = (username: string, password?: string) => {
    // This is a mock login. In a real app, you'd verify credentials against a backend.
    // For now, we'll just find the user by username. Password is ignored.
    const foundUser = allUsers.find(u => u.username.toLowerCase() === username.toLowerCase());

    if (foundUser) {
      const userToStore = {
          id: foundUser.id,
          name: foundUser.name,
          email: foundUser.email,
          role: foundUser.role,
          avatarUrl: foundUser.avatarUrl,
      };
      localStorage.setItem('rent-ease-user', JSON.stringify(userToStore));
      setUser(userToStore);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('rent-ease-user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

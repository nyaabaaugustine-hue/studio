
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, allUsers as initialAllUsers } from "@/lib/data";

type AuthContextType = {
  user: User | null;
  login: (email: string, password?: string) => boolean;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<User[]>(initialAllUsers);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const storedAllUsers = localStorage.getItem("allUsers");
    if (storedAllUsers) {
      setAllUsers(JSON.parse(storedAllUsers));
    }
    
    setLoading(false);
  }, []);

  const login = (email: string, password?: string): boolean => {
    // In a real app, you'd validate the password. Here, we just find by email.
    
    // We check both the initial static list and any users added during the session (from localStorage)
    const storedAllUsers = localStorage.getItem("allUsers");
    const dynamicAllUsers = storedAllUsers ? JSON.parse(storedAllUsers) : initialAllUsers;

    const foundUser = dynamicAllUsers.find((u: User) => u.email === email);
    
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem("user", JSON.stringify(foundUser));
      return true;
    }
    
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

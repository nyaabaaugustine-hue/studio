
"use client";

import { User } from "@/lib/data";
import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { allUsers } from "@/lib/data";
import { useRouter } from "next/navigation";

type AuthContextType = {
  user: User | null;
  login: (username: string, password?: string) => boolean;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  
  useEffect(() => {
    // Check if user is logged in from localStorage
    try {
        const storedUser = localStorage.getItem("rent-ease-user");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
    } catch (error) {
        console.error("Could not parse user from local storage", error);
        localStorage.removeItem("rent-ease-user");
    } finally {
        setLoading(false);
    }
  }, []);

  const login = (username: string, password?: string): boolean => {
    // In a real app, you'd verify password against a backend.
    // Here, we just find the user by username for demo purposes.
    const foundUser = allUsers.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem("rent-ease-user", JSON.stringify(foundUser));
      return true;
    }
    
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("rent-ease-user");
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

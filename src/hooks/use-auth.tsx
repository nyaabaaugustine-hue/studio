
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser, useAuth as useFirebaseAuth } from "@/firebase/provider";
import { User as FirebaseUser, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc, getFirestore } from "firebase/firestore";
import { User } from "@/lib/data";

type AuthContextType = {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const { user: firebaseUser, isUserLoading } = useUser();
  const auth = useFirebaseAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && firebaseUser) {
      const db = getFirestore();
      // The user's role and additional info are stored in a 'users' collection.
      // This is a common pattern to extend Firebase Auth users with custom data.
      // We assume a `users` collection exists where the document ID is the user's UID.
      const userDocRef = doc(db, "users", firebaseUser.uid);
      getDoc(userDocRef).then((docSnap) => {
        if (docSnap.exists()) {
          setUser({ id: docSnap.id, ...docSnap.data() } as User);
        } else {
          // Handle case where user exists in Auth but not in Firestore
          console.error("No user profile found in Firestore for UID:", firebaseUser.uid);
          setUser(null);
        }
      });
    } else if (!isUserLoading && !firebaseUser) {
      setUser(null);
    }
  }, [firebaseUser, isUserLoading]);

  const login = async (email: string, password?: string): Promise<boolean> => {
    if (!password) return false;
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // The useEffect above will handle fetching the user profile from Firestore
      return true;
    } catch (error) {
      console.error("Firebase login error:", error);
      return false;
    }
  };

  const logout = () => {
    signOut(auth);
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, login, logout, loading: isUserLoading }}>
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

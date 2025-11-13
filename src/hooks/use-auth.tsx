
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser, useAuth as useFirebaseAuth } from "@/firebase/provider";
import { User as FirebaseUser, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore";
import { User, allUsers } from "@/lib/data";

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
      const userDocRef = doc(db, "users", firebaseUser.uid);
      getDoc(userDocRef).then((docSnap) => {
        if (docSnap.exists()) {
          setUser({ id: docSnap.id, ...docSnap.data() } as User);
        } else {
          console.error("No user profile found in Firestore for UID:", firebaseUser.uid);
          // Potentially create it here if it's missing for an authenticated user
          const mockUser = allUsers.find(u => u.email === firebaseUser.email);
          if (mockUser) {
            const newUserProfile = {
              ...mockUser,
              id: firebaseUser.uid, // Ensure the ID matches the auth UID
            };
            delete (newUserProfile as any).username; // username is not in UserProfile entity
            setDoc(userDocRef, newUserProfile).then(() => {
              setUser(newUserProfile as User);
            });
          } else {
            setUser(null);
          }
        }
      });
    } else if (!isUserLoading && !firebaseUser) {
      setUser(null);
    }
  }, [firebaseUser, isUserLoading]);

  const login = async (email: string, password?: string): Promise<boolean> => {
    if (!password) return false;
    try {
      // First, try to sign in.
      await signInWithEmailAndPassword(auth, email, password);
      return true;
    } catch (error: any) {
      // If the error is 'user-not-found' or 'invalid-credential', try to create the user.
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          const newUser = userCredential.user;
          const db = getFirestore();

          // Find the corresponding mock user to get role and other data.
          const mockUser = allUsers.find(u => u.email === email);
          if (mockUser) {
            const userProfileData = {
              name: mockUser.name,
              email: mockUser.email,
              role: mockUser.role,
              avatarUrl: mockUser.avatarUrl,
              ...(mockUser.role === 'Tenant' && { 
                propertyId: mockUser.propertyId,
                landlordId: mockUser.landlordId
              })
            };

            // Create their document in the 'users' collection.
            await setDoc(doc(db, "users", newUser.uid), userProfileData);
            return true;
          }
        } catch (signUpError) {
          console.error("Firebase sign-up error after sign-in failed:", signUpError);
          return false;
        }
      }
      console.error("Firebase login error:", error);
      return false;
    }
  };

  const logout = () => {
    signOut(auth);
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, login, logout, loading: isUserLoading || (!!firebaseUser && !user) }}>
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

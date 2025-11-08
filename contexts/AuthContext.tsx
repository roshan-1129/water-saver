import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { onAuthStateChanged, signIn as firebaseSignIn, signUp as firebaseSignUp, signOut as firebaseSignOut, deleteAccount as firebaseDeleteAccount } from '../firebase/authService';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<void>;
  signUp: (email: string, pass: string) => Promise<void>;
  signOut: () => void;
  deleteAccount: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, pass: string) => {
    const user = await firebaseSignIn(email, pass);
    setUser(user);
  };

  const signUp = async (email: string, pass: string) => {
    const user = await firebaseSignUp(email, pass);
    setUser(user);
  };
  
  const signOut = () => {
    firebaseSignOut();
    setUser(null);
  };
  
  const deleteAccount = () => {
      if (user) {
        firebaseDeleteAccount(user.uid);
        setUser(null);
      }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

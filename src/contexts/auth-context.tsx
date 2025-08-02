
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { users, type User } from '@/lib/users';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, pass: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('retail-user');
      if (storedUser) {
        const parsedUser: User = JSON.parse(storedUser);
        const matchingUser = users.find(u => u.username === parsedUser.username);
        if (matchingUser) {
          setUser(matchingUser);
        }
      }
    } catch (e) {
      console.error("Failed to parse user from localStorage", e);
      setUser(null);
    } finally {
        setLoading(false);
    }
  }, []);

  const login = (username: string, pass: string) => {
    const foundUser = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === pass
    );
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('retail-user', JSON.stringify(foundUser));
    } else {
      throw new Error('Invalid username or password.');
    }
  };

  const logout = () => {
    // Clear user state
    setUser(null);
    localStorage.removeItem('retail-user');
    
    // Clear POS state from localStorage
    localStorage.removeItem('posState');
    
    // Redirect to login and reload to ensure all state is cleared
    router.push('/login');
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
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

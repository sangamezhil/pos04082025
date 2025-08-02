
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/lib/types';
import { usePOS } from './pos-context';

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
  const { state: posState, dispatch: posDispatch } = usePOS();


  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('retail-user');
      if (storedUser) {
        const parsedUser: User = JSON.parse(storedUser);
        // Verify user still exists in our user list
        const matchingUser = posState.users.find(u => u.username === parsedUser.username);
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
  }, [posState.users]);

  const login = (username: string, pass: string) => {
    const foundUser = posState.users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === pass
    );
    if (foundUser) {
      const userToSave = { ...foundUser };
      delete userToSave.password; // Don't store password in localStorage
      setUser(foundUser);
      localStorage.setItem('retail-user', JSON.stringify(userToSave));
    } else {
      throw new Error('Invalid username or password.');
    }
  };

  const logout = () => {
    // Clear user state
    setUser(null);
    localStorage.removeItem('retail-user');
    
    // POS state is preserved on logout, but you could clear it here if needed
    // localStorage.removeItem('posState');
    
    // Redirect to login and reload to ensure all state is cleared
    router.push('/login');
  };
  
  // This is a special case for when a logged-in user is deleted.
  // It logs them out.
  useEffect(() => {
    if (user && !posState.users.find(u => u.id === user.id)) {
        logout();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posState.users, user]);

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

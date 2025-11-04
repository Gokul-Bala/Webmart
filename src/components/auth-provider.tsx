'use client';

import { createContext, useState, useEffect, useCallback } from 'react';
import type { User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  login: (email: string) => void;
  logout: () => void;
  signup: (name: string, email: string) => void;
  isAuthenticated: boolean;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    // Check for user session in localStorage on initial load
    try {
      const storedUser = localStorage.getItem('webmart_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('webmart_user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback((email: string) => {
    // Mock login logic
    const mockUser: User = { id: 'user_123', name: 'John Doe', email };
    localStorage.setItem('webmart_user', JSON.stringify(mockUser));
    setUser(mockUser);
    toast({
      title: 'Login Successful',
      description: `Welcome back, ${mockUser.name}!`,
    });
    router.push('/');
  }, [router, toast]);

  const logout = useCallback(() => {
    localStorage.removeItem('webmart_user');
    setUser(null);
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
    });
    router.push('/login');
  }, [router, toast]);

  const signup = useCallback((name: string, email: string) => {
    // Mock signup logic
    const newUser: User = { id: `user_${Date.now()}`, name, email };
    localStorage.setItem('webmart_user', JSON.stringify(newUser));
    setUser(newUser);
    toast({
      title: 'Signup Successful',
      description: `Welcome to WebMart, ${name}!`,
    });
    router.push('/');
  }, [router, toast]);

  const value = {
    user,
    login,
    logout,
    signup,
    isAuthenticated: !!user,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


'use client';

import { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { UserProfile } from '@/lib/types';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import {
  useUser,
  useAuth as useFirebaseAuth,
  useFirestore,
  useMemoFirebase,
} from '@/firebase';
import { signOut, UserCredential, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

interface AuthContextType {
  user: UserProfile | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  signup: (name: string, email: string, password: string) => Promise<void>;
  isAuthenticated: boolean;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user: firebaseUser, isUserLoading, userError } = useUser();
  const auth = useFirebaseAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !firebaseUser) return null;
    return doc(firestore, 'users', firebaseUser.uid);
  }, [firestore, firebaseUser]);
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(isUserLoading || (!!firebaseUser && isProfileLoading));
  }, [isUserLoading, isProfileLoading, firebaseUser]);
  
  useEffect(() => {
    if (userError) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: userError.message,
      });
    }
  }, [userError, toast]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      const redirect = searchParams.get('redirect') || '/';
      router.push(redirect);
      toast({
        title: 'Login Successful',
        description: `Welcome back!`,
      });
    } catch (error: any) {
        toast({
            variant: "destructive",
            title: "Login Failed",
            description: error.message || "An unexpected error occurred."
        });
    }
  }, [auth, searchParams, router, toast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
    });
    router.push('/login');
  }, [auth, router, toast]);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    try {
      const userCredential: UserCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (user && firestore) {
        const [firstName, ...lastName] = name.split(' ');
        const newUserProfile: Omit<UserProfile, 'id'> = {
          email: user.email!,
          firstName: firstName || '',
          lastName: lastName.join(' ') || '',
          address: '',
          isAdmin: email.toLowerCase() === 'admin@admin.com',
        };
        const userDocRef = doc(firestore, 'users', user.uid);
        
        await setDoc(userDocRef, { ...newUserProfile, id: user.uid });
        
        toast({
            title: 'Signup Successful',
            description: `Welcome to WebMart, ${name}!`,
        });
        router.push('/');
      }
    } catch (error: any) {
      toast({
          variant: "destructive",
          title: "Signup Failed",
          description: error.message || "An unexpected error occurred."
      });
    }
}, [auth, firestore, router, toast]);

  const isAuthenticated = !!firebaseUser && !!userProfile;

  const value = {
    user: isAuthenticated ? userProfile : null,
    login,
    logout,
    signup,
    isAuthenticated,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

    
'use client';

import { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { UserProfile } from '@/lib/types';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import {
  useUser,
  useAuth as useFirebaseAuth,
  useFirestore,
  initiateEmailSignIn,
  initiateEmailSignUp,
  useMemoFirebase,
} from '@/firebase';
import { signOut } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

interface AuthContextType {
  user: UserProfile | null;
  login: (email: string, password: string) => void;
  logout: () => void;
  signup: (name: string, email: string, password: string) => void;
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

  const handleAuthSuccess = useCallback(() => {
    const redirect = searchParams.get('redirect') || '/';
    router.push(redirect);
    const welcomeName = userProfile?.firstName || firebaseUser?.displayName || 'there';
    toast({
      title: 'Login Successful',
      description: `Welcome back, ${welcomeName}!`,
    });
  }, [router, toast, searchParams, userProfile, firebaseUser]);

  useEffect(() => {
    // This effect handles the user state change after a successful login/signup.
    // It waits until the user profile is loaded before redirecting.
    if (!isUserLoading && !isProfileLoading && firebaseUser && userProfile) {
      // A condition to check if this is a fresh login might be needed
      // For now, we assume if we get here with a user, it's a success
    }
  }, [isUserLoading, isProfileLoading, firebaseUser, userProfile, handleAuthSuccess, router]);

  const login = useCallback((email: string, password: string) => {
    initiateEmailSignIn(auth, email, password);
  }, [auth]);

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
        const userCredential = await initiateEmailSignUp(auth, email, password);
        
        // This is a workaround because initiateEmailSignUp is non-blocking
        // A better approach would be to use onAuthStateChanged to trigger profile creation
        // For now, we'll wait a bit for the user to be created.
        setTimeout(async () => {
          const user = auth.currentUser;
          if (user) {
            const [firstName, ...lastName] = name.split(' ');
            const newUserProfile: Omit<UserProfile, 'id'> = {
              email: user.email!,
              firstName: firstName || '',
              lastName: lastName.join(' ') || '',
              address: '',
              isAdmin: false,
            };
            const userDocRef = doc(firestore, 'users', user.uid);
            setDocumentNonBlocking(userDocRef, { ...newUserProfile, id: user.uid }, {});
            
            toast({
                title: 'Signup Successful',
                description: `Welcome to WebMart, ${name}!`,
            });
            router.push('/');
          }
        }, 1500);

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

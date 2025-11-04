'use client';

import { useContext } from 'react';
import { AuthContext } from '@/components/auth-provider';
import { useUser, useAuth as useFirebaseAuth } from '@/firebase';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // This can happen if the component is not wrapped in AuthProvider
    // We can add a fallback or a more graceful error here.
    // For now, let's throw to make it obvious during development.
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// You can also export the firebase hooks directly if you want to use them in components
export { useUser, useFirebaseAuth };

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import { checkIsAdminUser, getUserProfile } from '../services/firestore';
import { refreshAuthUser } from '../services/auth';
import { UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authReady: boolean;
  refreshSession: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const hydrateUser = useCallback(async (nextUser: User | null) => {
    if (!nextUser) {
      setProfile(null);
      setIsAdmin(false);
      return;
    }
    try {
      const [loadedProfile, adminStatus] = await Promise.all([
        getUserProfile(nextUser.uid).catch(() => null),
        checkIsAdminUser(nextUser),
      ]);
      setProfile(loadedProfile);
      setIsAdmin(adminStatus);
    } catch {
      setProfile(null);
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await hydrateUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, [hydrateUser]);

  const refreshSession = useCallback(async () => {
    if (!auth.currentUser) return;
    const updated = await refreshAuthUser(auth.currentUser);
    setUser(updated);
    await hydrateUser(updated);
  }, [hydrateUser]);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    const loaded = await getUserProfile(auth.currentUser.uid).catch(() => null);
    setProfile(loaded);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        authReady,
        refreshSession,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

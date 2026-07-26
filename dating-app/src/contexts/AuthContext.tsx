import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { backend } from '../lib/backend';
import { AuthUser } from '../lib/dataClient';
import { Profile } from '../types';

interface AuthContextValue {
  authUser: AuthUser | null;
  profile: Profile | null;
  loading: boolean;
  needsOnboarding: boolean;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setProfile: (p: Profile) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isProfileComplete(profile: Profile | null): boolean {
  if (!profile) return false;
  const filledPhotos = profile.photos.filter(Boolean).length;
  return Boolean(profile.fullName && profile.birthdate && profile.gender && profile.preference) && filledPhotos === 4;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (user: AuthUser | null) => {
    if (!user) {
      setProfileState(null);
      return;
    }
    const p = await backend.getProfile(user.id);
    setProfileState(p);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const user = await backend.getCurrentUser();
      if (!mounted) return;
      setAuthUser(user);
      await loadProfile(user);
      if (mounted) setLoading(false);
    })();

    const unsubscribe = backend.onAuthChange((user) => {
      setAuthUser(user);
      loadProfile(user);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [loadProfile]);

  const signUp = useCallback(async (email: string, password: string) => {
    const user = await backend.signUp(email, password);
    setAuthUser(user);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const user = await backend.signIn(email, password);
    setAuthUser(user);
    await loadProfile(user);
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await backend.signOut();
    setAuthUser(null);
    setProfileState(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    await loadProfile(authUser);
  }, [authUser, loadProfile]);

  const value: AuthContextValue = {
    authUser,
    profile,
    loading,
    needsOnboarding: Boolean(authUser) && !isProfileComplete(profile),
    signUp,
    signIn,
    signOut,
    refreshProfile,
    setProfile: setProfileState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  onIdTokenChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { firebaseAuth, isFirebaseClientConfigured } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  isConfigured: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ isAdmin: boolean }>;
  logout: () => Promise<void>;
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseAuth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onIdTokenChanged(firebaseAuth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      try {
        const tokenResult = await nextUser.getIdTokenResult();
        setIsAdmin(tokenResult.claims.admin === true);
      } catch {
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (!firebaseAuth) {
      throw new Error(
        'Firebase Web Auth is not configured yet. Fill in VITE_FIREBASE_* values in .env.local and restart Vite.'
      );
    }

    const credential = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
    const tokenResult = await credential.user.getIdTokenResult(true);
    const adminClaim = tokenResult.claims.admin === true;
    setUser(credential.user);
    setIsAdmin(adminClaim);
    return { isAdmin: adminClaim };
  }, []);

  const logout = useCallback(async () => {
    if (!firebaseAuth) return;
    await signOut(firebaseAuth);
    setUser(null);
    setIsAdmin(false);
  }, []);

  const getIdToken = useCallback(async (forceRefresh = false) => {
    if (!firebaseAuth?.currentUser) return null;
    return firebaseAuth.currentUser.getIdToken(forceRefresh);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isConfigured: isFirebaseClientConfigured,
        loading,
        login,
        logout,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}

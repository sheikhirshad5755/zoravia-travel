import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onIdTokenChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { fetchAdminMe } from '../api/admin';
import { firebaseAuth, isFirebaseClientConfigured } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  adminError: string | null;
  isConfigured: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ isAdmin: boolean; adminError: string | null }>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function verifyAdminWithBackend(
  nextUser: User,
  forceRefresh = false
): Promise<{ isAdmin: boolean; adminError: string | null }> {
  const tokenResult = await nextUser.getIdTokenResult(forceRefresh);
  if (tokenResult.claims.admin !== true) {
    return { isAdmin: false, adminError: null };
  }

  try {
    const me = await fetchAdminMe(tokenResult.token);
    if (me.admin === true) {
      return { isAdmin: true, adminError: null };
    }
    return {
      isAdmin: false,
      adminError: 'Backend did not confirm administrator privileges.',
    };
  } catch (err) {
    return {
      isAdmin: false,
      adminError:
        err instanceof Error
          ? err.message
          : 'Unable to verify administrator access with the backend.',
    };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseAuth) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const unsubscribe = onIdTokenChanged(firebaseAuth, async (nextUser) => {
      if (cancelled) return;
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAdminError(null);
        setLoading(false);
        return;
      }

      try {
        const result = await verifyAdminWithBackend(nextUser, false);
        if (cancelled) return;
        setIsAdmin(result.isAdmin);
        setAdminError(result.adminError);
      } catch {
        if (cancelled) return;
        setIsAdmin(false);
        setAdminError('Unable to verify administrator session.');
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (!firebaseAuth) {
      throw new Error(
        'Firebase Web Auth is not configured yet. Fill in VITE_FIREBASE_* values in .env.local and restart Vite.'
      );
    }

    const credential = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
    const result = await verifyAdminWithBackend(credential.user, true);
    setUser(credential.user);
    setIsAdmin(result.isAdmin);
    setAdminError(result.adminError);
    return result;
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    if (!firebaseAuth) {
      throw new Error(
        'Firebase Web Auth is not configured yet. Set VITE_FIREBASE_* values and rebuild.'
      );
    }

    const trimmedName = fullName.trim();
    const credential = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
    if (trimmedName) {
      await updateProfile(credential.user, { displayName: trimmedName });
    }
    setUser(credential.user);
    setIsAdmin(false);
    setAdminError(null);
  }, []);

  const logout = useCallback(async () => {
    if (firebaseAuth) {
      await signOut(firebaseAuth);
    }
    setUser(null);
    setIsAdmin(false);
    setAdminError(null);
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
        adminError,
        isConfigured: isFirebaseClientConfigured,
        loading,
        login,
        register,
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

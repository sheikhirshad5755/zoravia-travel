import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  Loader2,
  AlertCircle,
  CheckCircle2,
  LogIn,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'login' | 'switch' | 'register';
  onSuccess?: () => void;
  promptMessage?: string | null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatAuthError(err: unknown, fallback: string): string {
  if (!(err instanceof Error)) return fallback;
  const code = (err as { code?: string }).code;
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return err.message || fallback;
  }
}

export default function LoginModal({
  isOpen,
  onClose,
  mode = 'login',
  onSuccess,
  promptMessage,
}: LoginModalProps) {
  const { user, isConfigured, login, register } = useAuth();
  const navigate = useNavigate();

  const [view, setView] = useState<'login' | 'register'>(mode === 'register' ? 'register' : 'login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setView(mode === 'register' ? 'register' : 'login');
      setError(null);
      setSuccess(null);
    }
  }, [isOpen, mode]);

  const isRegister = view === 'register';
  const isSwitching = !isRegister && (mode === 'switch' || Boolean(user));

  const resetFields = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleClose = () => {
    setError(null);
    setSuccess(null);
    resetFields();
    onClose();
  };

  const switchView = (nextView: 'login' | 'register') => {
    setError(null);
    setSuccess(null);
    setPassword('');
    setConfirmPassword('');
    setView(nextView);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await login(email, password);
      resetFields();
      onClose();
      if (onSuccess) {
        onSuccess();
      } else if (result.isAdmin) {
        navigate('/admin');
      }
    } catch (err) {
      setError(formatAuthError(err, 'Sign-in failed. Verify your email and password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register(trimmedName, trimmedEmail, password);
      resetFields();
      if (onSuccess) {
        onClose();
        onSuccess();
      } else {
        setSuccess(`Account created successfully! Welcome, ${trimmedName}.`);
      }
    } catch (err) {
      setError(formatAuthError(err, 'Registration failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#0f1e36]/50 backdrop-blur-xs"
            onClick={handleClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-3xl border border-gray-100 shadow-2xl p-6 sm:p-7 space-y-5"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
                  {isRegister ? (
                    <UserPlus className="w-5 h-5" />
                  ) : isSwitching ? (
                    <RefreshCw className="w-5 h-5" />
                  ) : (
                    <LogIn className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h2 id="auth-modal-title" className="font-display font-bold text-lg text-brand-blue-dark">
                    {isRegister ? 'Create Account' : isSwitching ? 'Switch Account' : 'Sign In'}
                  </h2>
                  <p className="text-xs text-brand-blue-muted">
                    {isRegister
                      ? 'Register for a Zoravia Travel customer account.'
                      : isSwitching && user?.email
                      ? `Currently signed in as ${user.email}`
                      : 'Sign in with your email and password.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-full text-brand-blue-muted hover:bg-gray-100 hover:text-brand-blue-dark transition-colors cursor-pointer shrink-0"
                aria-label="Close authentication dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {promptMessage && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-primary-700 text-xs font-medium">
                {promptMessage}
              </div>
            )}

            {!isConfigured && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Firebase Web Auth is not configured. Set your <code>VITE_FIREBASE_*</code> environment variables and rebuild.
                </span>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs space-y-2">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 underline cursor-pointer"
                >
                  Continue to Zoravia Travel
                </button>
              </div>
            )}

            {isRegister ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-brand-blue-dark">Full Name</label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus-within:border-primary-500 focus-within:bg-white transition-all">
                    <UserIcon className="w-4 h-4 text-brand-blue-muted shrink-0" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full bg-transparent text-sm text-brand-blue-dark outline-none"
                      autoComplete="name"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-brand-blue-dark">Email</label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus-within:border-primary-500 focus-within:bg-white transition-all">
                    <Mail className="w-4 h-4 text-brand-blue-muted shrink-0" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-transparent text-sm text-brand-blue-dark outline-none"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-brand-blue-dark">Password</label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus-within:border-primary-500 focus-within:bg-white transition-all">
                    <Lock className="w-4 h-4 text-brand-blue-muted shrink-0" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full bg-transparent text-sm text-brand-blue-dark outline-none"
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-brand-blue-dark">Confirm Password</label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus-within:border-primary-500 focus-within:bg-white transition-all">
                    <Lock className="w-4 h-4 text-brand-blue-muted shrink-0" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full bg-transparent text-sm text-brand-blue-dark outline-none"
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !isConfigured}
                  className="w-full py-3 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    'Register'
                  )}
                </button>

                <p className="text-xs text-center text-brand-blue-muted">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchView('login')}
                    className="font-bold text-primary-500 hover:text-primary-600 hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-brand-blue-dark">Email</label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus-within:border-primary-500 focus-within:bg-white transition-all">
                    <Mail className="w-4 h-4 text-brand-blue-muted shrink-0" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-transparent text-sm text-brand-blue-dark outline-none"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-brand-blue-dark">Password</label>
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus-within:border-primary-500 focus-within:bg-white transition-all">
                    <Lock className="w-4 h-4 text-brand-blue-muted shrink-0" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-transparent text-sm text-brand-blue-dark outline-none"
                      autoComplete="current-password"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !isConfigured}
                  className="w-full py-3 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Signing In...
                    </>
                  ) : isSwitching ? (
                    'Sign In to This Account'
                  ) : (
                    'Sign In'
                  )}
                </button>

                <p className="text-xs text-center text-brand-blue-muted">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchView('register')}
                    className="font-bold text-primary-500 hover:text-primary-600 hover:underline cursor-pointer"
                  >
                    Register
                  </button>
                </p>
              </form>
            )}

            <p className="text-[11px] text-center text-brand-blue-muted pt-1 border-t border-gray-100">
              Customer registration never grants admin privileges. Admin accounts are verified by the backend.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

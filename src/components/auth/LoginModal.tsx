import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, Loader2, AlertCircle, LogIn, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'login' | 'switch';
}

export default function LoginModal({ isOpen, onClose, mode = 'login' }: LoginModalProps) {
  const { user, isConfigured, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSwitching = mode === 'switch' || Boolean(user);

  const handleClose = () => {
    setError(null);
    setEmail('');
    setPassword('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await login(email, password);
      setEmail('');
      setPassword('');
      onClose();
      if (result.isAdmin) {
        navigate('/admin');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sign-in failed. Verify your email and password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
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
            className="relative z-10 w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-2xl p-7 space-y-5"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-sm">
                  {isSwitching ? <RefreshCw className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
                </div>
                <div>
                  <h2 id="auth-modal-title" className="font-display font-bold text-lg text-brand-blue-dark">
                    {isSwitching ? 'Switch Account' : 'Sign In'}
                  </h2>
                  <p className="text-xs text-brand-blue-muted">
                    {isSwitching && user?.email
                      ? `Currently signed in as ${user.email}`
                      : 'Sign in with your Firebase email and password.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-full text-brand-blue-muted hover:bg-gray-100 hover:text-brand-blue-dark transition-colors cursor-pointer"
                aria-label="Close sign in dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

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

            <form onSubmit={handleSubmit} className="space-y-4">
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
            </form>

            <p className="text-[11px] text-center text-brand-blue-muted pt-1 border-t border-gray-100">
              Admin accounts are verified via backend role checks. No public registration.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

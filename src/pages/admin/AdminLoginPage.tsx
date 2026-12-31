import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail, Loader2, AlertCircle, ShieldCheck, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminLoginPage() {
  const { user, isAdmin, isConfigured, loading, login, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleLogout = async () => {
    setError(null);
    await logout();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await login(email, password);
      if (!result.isAdmin) {
        setError(
          result.adminError || 'This account is not authorized as an administrator.'
        );
        return;
      }
      navigate('/admin', { replace: true });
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
    <div className="min-h-screen bg-gradient-to-br from-[#f0f7ff] via-white to-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-white rounded-3xl border border-blue-50 custom-shadow-lg p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto bg-primary-500 rounded-2xl flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-brand-blue-dark">
            Zoravia Admin Portal
          </h1>
          <p className="text-xs text-brand-blue-muted">
            Sign in with your authorized administrator credentials.
          </p>
        </div>

        {user && !isAdmin && (
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-brand-blue-dark text-xs flex items-center justify-between gap-2">
            <span className="truncate">
              Signed in as <strong className="font-semibold">{user.email}</strong> (non-admin)
            </span>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="shrink-0 inline-flex items-center gap-1 font-semibold text-red-600 hover:text-red-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        )}

        {!isConfigured && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Firebase Web SDK config is missing. Copy <code>.env.example</code> to <code>.env.local</code>, add your <code>VITE_FIREBASE_*</code> values from Firebase Console, and restart Vite.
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
            <label className="block text-xs font-semibold text-brand-blue-dark">Admin Email</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus-within:border-primary-500 focus-within:bg-white transition-all">
              <Mail className="w-4 h-4 text-brand-blue-muted shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@zoraviatravels.com"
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
            ) : (
              'Sign In to Admin Dashboard'
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-brand-blue-muted">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-primary-500 font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to site
          </Link>
          <span>No public registration</span>
        </div>
      </div>
    </div>
  );
}

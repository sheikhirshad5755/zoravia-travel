import { ReactNode } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Loader2, ShieldAlert, LogOut, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function ProtectedAdminRoute({ children }: { children: ReactNode }) {
  const { user, isAdmin, adminError, loading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-brand-blue-muted gap-3">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        <p className="text-sm font-medium">Verifying admin session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-gray-100 custom-shadow-lg text-center space-y-4">
          <div className="w-14 h-14 mx-auto bg-red-50 rounded-full flex items-center justify-center text-red-500">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-display font-bold text-xl text-brand-blue-dark">Access Denied</h1>
          <p className="text-sm text-brand-blue-muted">
            Your account (<span className="font-semibold text-brand-blue-dark">{user.email}</span>) does not have administrator privileges.
          </p>
          {adminError && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
              {adminError}
            </p>
          )}
          <div className="pt-2 flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
            <Link
              to="/admin/login"
              className="px-5 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Switch Account
            </Link>
            <button
              onClick={() => void handleLogout()}
              className="px-5 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-brand-blue-dark rounded-xl text-sm font-semibold inline-flex items-center justify-center"
            >
              Back to Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

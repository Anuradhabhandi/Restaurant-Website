import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, ShieldAlert } from 'lucide-react';

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const { user, isAdmin, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FBF8F2]">
        <div className="flex flex-col items-center gap-3 text-[#24302A]">
          <Loader2 className="w-6 h-6 animate-spin text-[#B85634]" />
          <span className="text-sm">Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FBF8F2] px-6 py-20">
        <div className="max-w-md w-full bg-white border border-[#0D1F17]/14 rounded-2xl shadow-sm p-10 text-center">
          <ShieldAlert className="w-10 h-10 text-[#B85634] mx-auto mb-4" strokeWidth={1.5} />
          <h1 className="font-serif text-2xl text-[#0D1F17] mb-3">Administrator Access Required</h1>
          <p className="text-sm text-[#24302A] leading-relaxed mb-6">
            This console is restricted to authorized LUMIÈRE administrators verified via server-side records or verified administrator credentials.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/dashboard"
              className="px-6 py-2.5 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.14em] hover:bg-[#2D6A4F] transition-colors whitespace-nowrap"
            >
              Guest Dashboard
            </Link>
            <Link
              to="/"
              className="px-6 py-2.5 rounded-xl border border-[#1B4332]/20 text-[#0D1F17] text-xs tracking-[0.14em] hover:border-[#C86D4B] hover:text-[#B85634] transition-colors whitespace-nowrap"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

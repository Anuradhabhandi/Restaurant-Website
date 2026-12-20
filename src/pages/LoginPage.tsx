import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Check } from 'lucide-react';
import {
  getAuthErrorMessage,
  loginWithEmail,
  loginWithGoogle,
  requestPasswordReset,
} from '../services/auth';
import { loginSchema } from '../utils/validation';
import { RESTAURANT_IMAGES } from '../data/restaurant';
import { PageTransition } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function LoginPage() {
  useDocumentMeta({
    title: 'Login – LUMIÈRE Modern Dining & Kitchen',
    description: 'Sign in to your LUMIÈRE guest account to view and manage your table reservations.',
    canonicalPath: '/login',
  });

  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your credentials.');
      return;
    }

    setLoading(true);
    try {
      await loginWithEmail(parsed.data.email, parsed.data.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter your account email address.');
      return;
    }
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setInfoMsg('Password reset instructions have been sent to your email address.');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <PageTransition>
      <section className="min-h-screen pt-20 grid grid-cols-1 lg:grid-cols-12 bg-[#FBF8F2]">
        {/* Visual Side */}
        <div className="hidden lg:block lg:col-span-6 relative bg-[#1B4332]">
          <img
            src={RESTAURANT_IMAGES.interior}
            alt="LUMIÈRE dining salon interior"
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B4332]/85 via-[#1B4332]/25 to-transparent" />
          <div className="absolute bottom-14 left-14 right-14 text-[#FBF8F2]">
            <p className="text-xs tracking-[0.22em] uppercase text-[#F2C1A6] mb-3">Guest Account</p>
            <h2 className="font-serif text-4xl leading-tight">
              Return to your table with effortless clarity.
            </h2>
          </div>
        </div>

        {/* Form Side */}
        <div className="lg:col-span-6 flex items-center justify-center px-6 py-16 sm:px-12">
          <div className="max-w-md w-full bg-white border border-[#0D1F17]/14 rounded-2xl shadow-sm p-8 sm:p-10">
            <p className="text-xs tracking-[0.2em] uppercase text-[#B85634] mb-2">
              {resetMode ? 'Account Recovery' : 'Welcome Back'}
            </p>
            <h1 className="font-serif text-3xl text-[#0D1F17] mb-2">
              {resetMode ? 'Reset Password' : 'Sign In'}
            </h1>
            <p className="text-sm text-[#24302A] mb-7">
              {resetMode
                ? 'Enter the email associated with your account to receive a reset link.'
                : 'Access your upcoming reservations and guest profile.'}
            </p>

            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-[#FDF2F0] border border-[#C86D4B]/40 text-xs text-[#9B3325] leading-relaxed">
                {error}
              </div>
            )}

            {infoMsg && (
              <div className="mb-5 p-3.5 rounded-xl bg-[#EDF7F0] border border-[#2D6A4F]/35 text-xs text-[#0D1F17] flex items-start gap-2">
                <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#2D6A4F]" />
                <span>{infoMsg}</span>
              </div>
            )}

            {resetMode ? (
              <form onSubmit={handleReset} noValidate className="space-y-5">
                <div>
                  <label htmlFor="reset-email" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                    Email Address
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.16em] hover:bg-[#2D6A4F] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Send Reset Link
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setError('');
                    setInfoMsg('');
                  }}
                  className="w-full text-xs text-[#24302A] hover:text-[#0D1F17] cursor-pointer"
                >
                  Back to Sign In
                </button>
              </form>
            ) : (
              <>
                <form onSubmit={handleLogin} noValidate className="space-y-5">
                  <div>
                    <label htmlFor="login-email" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="login-password" className="text-xs font-medium tracking-[0.06em] text-[#18241E]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetMode(true);
                          setError('');
                          setInfoMsg('');
                        }}
                        className="text-xs text-[#B85634] hover:text-[#0D1F17] cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#24302A] hover:text-[#0D1F17] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.16em] hover:bg-[#2D6A4F] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Sign In
                  </button>
                </form>

                <div className="my-6 flex items-center gap-3 text-[11px] text-[#324039]">
                  <span className="h-px bg-[#1B4332]/15 flex-1" />
                  <span>or</span>
                  <span className="h-px bg-[#1B4332]/15 flex-1" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={googleLoading}
                  className="w-full py-3 rounded-xl border border-[#1B4332]/20 bg-white hover:border-[#C86D4B] hover:bg-[#FBF8F2] text-xs font-medium tracking-[0.1em] text-[#0D1F17] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer"
                >
                  {googleLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Continue with Google
                </button>

                <p className="text-xs text-[#24302A] text-center mt-7">
                  New to LUMIÈRE?{' '}
                  <Link to="/register" className="text-[#0D1F17] font-semibold underline underline-offset-4 hover:text-[#B85634]">
                    Create an account
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

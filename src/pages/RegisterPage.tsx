import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, MailCheck } from 'lucide-react';
import { getAuthErrorMessage, loginWithGoogle, registerWithEmail } from '../services/auth';
import { registerSchema } from '../utils/validation';
import { useAuth } from '../context/AuthContext';
import { RESTAURANT_IMAGES } from '../data/restaurant';
import { PageTransition } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function RegisterPage() {
  useDocumentMeta({
    title: 'Register – LUMIÈRE Modern Dining & Kitchen',
    description: 'Create a LUMIÈRE guest account to save your dining preferences and manage reservations.',
    canonicalPath: '/register',
  });

  const navigate = useNavigate();
  const { refreshSession } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [awaitingVerification, setAwaitingVerification] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError('');

    const parsed = registerSchema.safeParse({ fullName, email, password, confirmPassword });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || 'form');
        if (!next[key]) next[key] = issue.message;
      });
      setErrors(next);
      return;
    }

    setLoading(true);
    try {
      await registerWithEmail(parsed.data.fullName, parsed.data.email, parsed.data.password);
      setAwaitingVerification(true);
    } catch (err) {
      setFormError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setFormError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setFormError(getAuthErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleCheckVerified = async () => {
    await refreshSession();
    navigate('/dashboard', { replace: true });
  };

  return (
    <PageTransition>
      <section className="min-h-screen pt-20 grid grid-cols-1 lg:grid-cols-12 bg-[#FBF8F2]">
        <div className="hidden lg:block lg:col-span-6 relative bg-[#1B4332]">
          <img
            src={RESTAURANT_IMAGES.hero}
            alt="Evening table at LUMIÈRE"
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B4332]/85 via-[#1B4332]/25 to-transparent" />
          <div className="absolute bottom-14 left-14 right-14 text-[#FBF8F2]">
            <p className="text-xs tracking-[0.22em] uppercase text-[#F2C1A6] mb-3">Membership</p>
            <h2 className="font-serif text-4xl leading-tight">
              Your evenings, reservations, and preferences kept in one calm place.
            </h2>
          </div>
        </div>

        <div className="lg:col-span-6 flex items-center justify-center px-6 py-16 sm:px-12">
          <div className="max-w-md w-full bg-white border border-[#0D1F17]/14 rounded-2xl shadow-sm p-8 sm:p-10">
            {awaitingVerification ? (
              <div className="text-center py-6 space-y-5">
                <MailCheck className="w-12 h-12 text-[#B85634] mx-auto" strokeWidth={1.4} />
                <h1 className="font-serif text-3xl text-[#0D1F17]">Verify your email</h1>
                <p className="text-sm text-[#24302A] leading-relaxed">
                  We have sent a verification link to <strong className="text-[#0D1F17]">{email}</strong>. Please open the link in your inbox, then continue to your guest dashboard.
                </p>
                <button
                  type="button"
                  onClick={handleCheckVerified}
                  className="w-full py-3.5 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.16em] hover:bg-[#2D6A4F] transition-colors cursor-pointer"
                >
                  Continue to Dashboard
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs tracking-[0.2em] uppercase text-[#B85634] mb-2">Join LUMIÈRE</p>
                <h1 className="font-serif text-3xl text-[#0D1F17] mb-2">Create Account</h1>
                <p className="text-sm text-[#24302A] mb-7">
                  Register to book seamlessly and view your reservation history.
                </p>

                {formError && (
                  <div className="mb-5 p-3.5 rounded-xl bg-[#FDF2F0] border border-[#C86D4B]/40 text-xs text-[#9B3325] leading-relaxed">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleRegister} noValidate className="space-y-4">
                  <div>
                    <label htmlFor="reg-name" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Meera Krishnan"
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                    />
                    {errors.fullName && <p className="text-xs text-[#9B3325] mt-1">{errors.fullName}</p>}
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                    />
                    {errors.email && <p className="text-xs text-[#9B3325] mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="reg-password" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 8 chars, 1 uppercase, 1 number"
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
                    {errors.password && <p className="text-xs text-[#9B3325] mt-1">{errors.password}</p>}
                  </div>

                  <div>
                    <label htmlFor="reg-confirm" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      id="reg-confirm"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                    />
                    {errors.confirmPassword && <p className="text-xs text-[#9B3325] mt-1">{errors.confirmPassword}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.16em] hover:bg-[#2D6A4F] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer mt-2"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Create Account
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
                  Already have an account?{' '}
                  <Link to="/login" className="text-[#0D1F17] font-semibold underline underline-offset-4 hover:text-[#B85634]">
                    Sign in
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

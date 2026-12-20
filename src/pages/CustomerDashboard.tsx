import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Loader2, LogOut, MailCheck, RefreshCw, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logoutUser, resendVerificationEmail } from '../services/auth';
import {
  cancelOwnReservation,
  fetchUserReservations,
  updateUserProfile,
} from '../services/firestore';
import { Reservation } from '../types';
import { getTodayIsoDate, profileUpdateSchema } from '../utils/validation';
import { PageTransition } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const STATUS_LABEL: Record<Reservation['status'], string> = {
  pending: 'Pending Confirmation',
  confirmed: 'Confirmed',
  seated: 'Seated',
  completed: 'Completed',
  cancelled: 'Cancelled',
  no_show: 'No Show',
};

export function CustomerDashboard() {
  useDocumentMeta({
    title: 'Guest Dashboard – LUMIÈRE',
    description: 'Manage your LUMIÈRE profile, email verification status, and table reservations.',
    canonicalPath: '/dashboard',
  });

  const { user, profile, isAdmin, refreshSession, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loadingRes, setLoadingRes] = useState(true);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState('');
  const [profileError, setProfileError] = useState('');
  const [verifyMsg, setVerifyMsg] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone);
    } else if (user) {
      setFullName(user.displayName || '');
    }
  }, [profile, user]);

  const loadReservations = useCallback(async () => {
    if (!user) return;
    setLoadingRes(true);
    try {
      const data = await fetchUserReservations(user.uid);
      setReservations(data);
    } catch {
      setReservations([]);
    } finally {
      setLoadingRes(false);
    }
  }, [user]);

  useEffect(() => {
    loadReservations();
  }, [loadReservations]);

  const today = getTodayIsoDate();
  const upcoming = reservations.filter(
    (r) => r.date >= today && r.status !== 'cancelled' && r.status !== 'completed'
  );
  const previous = reservations.filter(
    (r) => r.date < today || r.status === 'cancelled' || r.status === 'completed'
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileFeedback('');
    setProfileError('');
    const parsed = profileUpdateSchema.safeParse({ fullName, phone });
    if (!parsed.success) {
      setProfileError(parsed.error.issues[0]?.message || 'Check your profile details.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateUserProfile(user.uid, parsed.data.fullName, parsed.data.phone);
      await refreshProfile();
      setProfileFeedback('Profile saved.');
    } catch {
      setProfileError('Unable to update profile right now.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setVerifyMsg('');
    try {
      await resendVerificationEmail(user);
      setVerifyMsg('Verification email sent. Check your inbox.');
    } catch {
      setVerifyMsg('Please wait a moment before requesting another verification email.');
    }
  };

  const handleCancel = async (id: string) => {
    setBusyId(id);
    try {
      await cancelOwnReservation(id);
      await loadReservations();
    } finally {
      setBusyId(null);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  return (
    <PageTransition>
      <section className="pt-28 pb-20 lg:pt-36 bg-[#FBF8F2] min-h-screen">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#0D1F17]/14 mb-10">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#B85634] mb-2">Guest Account</p>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#0D1F17]">
                Welcome, {profile?.fullName || user?.displayName || 'Guest'}
              </h1>
              <p className="text-sm text-[#24302A] mt-1">{user?.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="px-5 py-2.5 rounded-xl bg-[#C86D4B] text-white text-xs font-semibold tracking-[0.12em] hover:bg-[#B35B3A] transition-colors whitespace-nowrap"
                >
                  Open Admin Console
                </Link>
              )}
              <Link
                to="/reservations"
                className="px-5 py-2.5 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.12em] hover:bg-[#2D6A4F] transition-colors whitespace-nowrap"
              >
                New Reservation
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#1B4332]/20 bg-white text-xs text-[#0D1F17] hover:border-[#C86D4B] hover:text-[#B85634] transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Email Verification Notice */}
          {user && !user.emailVerified && (
            <div className="mb-8 p-5 rounded-2xl bg-[#FFF6F2] border border-[#C86D4B]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#B85634] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-[#0D1F17]">Email verification pending</div>
                  <p className="text-xs text-[#24302A] mt-0.5">
                    Please verify your inbox link to complete account verification. {verifyMsg}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="px-4 py-2 rounded-xl bg-[#C86D4B] text-white font-semibold text-xs hover:bg-[#B35B3A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Resend Link
                </button>
                <button
                  type="button"
                  onClick={() => refreshSession()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#1B4332]/20 bg-white text-xs text-[#0D1F17] hover:border-[#1B4332]/40 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Profile Panel */}
            <div className="lg:col-span-4 bg-white border border-[#0D1F17]/14 rounded-2xl shadow-sm p-7">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#0D1F17]/12">
                <h2 className="font-serif text-xl text-[#0D1F17]">Your Profile</h2>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2D6A4F]">
                  {user?.emailVerified ? (
                    <>
                      <MailCheck className="w-3.5 h-3.5" />
                      Verified
                    </>
                  ) : (
                    <span className="text-[#B85634]">Unverified</span>
                  )}
                </span>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label htmlFor="dash-name" className="block text-xs font-medium text-[#18241E] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="dash-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                  />
                </div>
                <div>
                  <label htmlFor="dash-email" className="block text-xs font-medium text-[#18241E] mb-1.5">
                    Email
                  </label>
                  <input
                    id="dash-email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#EDF2EC] border border-[#0D1F17]/12 text-sm text-[#24302A]"
                  />
                </div>
                <div>
                  <label htmlFor="dash-phone" className="block text-xs font-medium text-[#18241E] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="dash-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                  />
                </div>

                {profileError && <p className="text-xs text-[#9B3325]">{profileError}</p>}
                {profileFeedback && (
                  <p className="text-xs text-[#2D6A4F] font-medium flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    {profileFeedback}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full py-3 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.14em] hover:bg-[#2D6A4F] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Profile
                </button>
              </form>
            </div>

            {/* Reservations */}
            <div className="lg:col-span-8 space-y-8">
              <div className="bg-white border border-[#0D1F17]/14 rounded-2xl shadow-sm p-7">
                <h2 className="font-serif text-2xl text-[#0D1F17] mb-5">Upcoming Reservations</h2>
                {loadingRes ? (
                  <div className="py-10 flex items-center justify-center text-[#24302A] gap-2 text-sm">
                    <Loader2 className="w-4 h-4 animate-spin text-[#B85634]" />
                    Loading your bookings...
                  </div>
                ) : upcoming.length === 0 ? (
                  <div className="py-8 text-center text-sm text-[#24302A]">
                    <p className="mb-4">You have no upcoming reservations yet.</p>
                    <Link
                      to="/reservations"
                      className="inline-block px-6 py-2.5 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.12em] hover:bg-[#2D6A4F] transition-colors"
                    >
                      Reserve a Table
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-[#1B4332]/10">
                    {upcoming.map((res) => (
                      <div key={res.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#24302A]">
                            <span className="font-mono font-semibold text-[#0D1F17]">{res.reservationCode}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#B85634] font-medium">{STATUS_LABEL[res.status]}</span>
                          </div>
                          <div className="font-serif text-lg text-[#0D1F17] tabular-nums">
                            {res.date} at {res.time} · {res.guests} Guests
                          </div>
                          {res.specialRequests && (
                            <p className="text-xs text-[#24302A]">Note: {res.specialRequests}</p>
                          )}
                        </div>
                        {(res.status === 'pending' || res.status === 'confirmed') && (
                          <button
                            type="button"
                            disabled={busyId === res.id}
                            onClick={() => handleCancel(res.id)}
                            className="px-4 py-2 rounded-xl border border-[#C86D4B]/35 text-xs text-[#9B3325] hover:bg-[#FDF2F0] hover:border-[#9B3325] transition-colors cursor-pointer self-start sm:self-center disabled:opacity-50"
                          >
                            {busyId === res.id ? 'Cancelling...' : 'Cancel'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#0D1F17]/14 rounded-2xl shadow-sm p-7">
                <h2 className="font-serif text-2xl text-[#0D1F17] mb-5">Previous Reservations</h2>
                {previous.length === 0 ? (
                  <p className="text-sm text-[#24302A] py-4">No past or cancelled reservations recorded.</p>
                ) : (
                  <div className="divide-y divide-[#1B4332]/10">
                    {previous.map((res) => (
                      <div key={res.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                        <div>
                          <span className="font-mono text-xs text-[#24302A] mr-3">{res.reservationCode}</span>
                          <span className="tabular-nums text-[#111815]">
                            {res.date} · {res.time} · {res.guests} Guests
                          </span>
                        </div>
                        <span className="text-xs text-[#24302A]">{STATUS_LABEL[res.status]}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

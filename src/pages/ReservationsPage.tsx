import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Loader2, Calendar, Clock, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createReservation } from '../services/firestore';
import { RESTAURANT_IMAGES, RESTAURANT_INFO, TIME_SLOTS } from '../data/restaurant';
import {
  checkClientCooldown,
  getTodayIsoDate,
  recordClientCooldown,
  reservationSchema,
} from '../utils/validation';
import { PageTransition } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function ReservationsPage() {
  useDocumentMeta({
    title: 'Reservations – LUMIÈRE Modern Dining & Kitchen',
    description:
      'Reserve your table online at LUMIÈRE, Lavelle Road Bengaluru. Instant reservation ID generation and concierge confirmation.',
    canonicalPath: '/reservations',
  });

  const { user, profile } = useAuth();

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(getTodayIsoDate());
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    code: string;
    date: string;
    time: string;
    guests: number;
    name: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    if (profile) {
      setCustomerName((prev) => prev || profile.fullName);
      setEmail((prev) => prev || profile.email);
      setPhone((prev) => prev || profile.phone);
    } else if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitError('');

    const cooldown = checkClientCooldown('reservation', 12000);
    if (!cooldown.allowed) {
      setSubmitError(`Please wait ${cooldown.waitSeconds}s before submitting another reservation.`);
      return;
    }

    const parsed = reservationSchema.safeParse({
      customerName,
      email,
      phone,
      date,
      time,
      guests,
      specialRequests,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || 'form');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await createReservation(parsed.data, user);
      recordClientCooldown('reservation');
      setConfirmation({
        code: result.reservationCode,
        date: parsed.data.date,
        time: parsed.data.time,
        guests: parsed.data.guests,
        name: parsed.data.customerName,
        email: parsed.data.email,
      });
    } catch {
      // Strictly never show confirmation if backend operation fails
      setSubmitError(
        'We could not record your reservation right now. Please check your connection and try again, or call our concierge directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <section className="pt-32 pb-16 lg:pt-40 lg:pb-20 bg-[#1B4332] border-b border-[#0D1F17]/18 text-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#F2C1A6] mb-4">Book a Table</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-5">
            Reservations
          </h1>
          <p className="text-base text-[#D6E3DC] max-w-2xl leading-relaxed">
            Reserve lunch or dinner seating in our main dining salon. For private dining rooms or parties exceeding sixteen guests, please contact our concierge desk.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Form / Confirmation */}
            <div className="lg:col-span-7 bg-white border border-[#0D1F17]/14 rounded-2xl shadow-sm p-8 sm:p-12">
              {confirmation ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-6"
                >
                  <div className="w-14 h-14 mx-auto mb-6 rounded-2xl bg-[#1B4332] text-[#F2C1A6] flex items-center justify-center">
                    <Check className="w-7 h-7" strokeWidth={1.5} />
                  </div>
                  <p className="text-xs tracking-[0.2em] uppercase text-[#B85634] mb-2">Reservation Logged</p>
                  <h2 className="font-serif text-3xl text-[#0D1F17] mb-3">
                    We look forward to welcoming you, {confirmation.name}.
                  </h2>
                  <p className="text-sm text-[#24302A] leading-relaxed max-w-md mx-auto mb-8">
                    Your table request has been saved securely in Firestore. Confirmation emails are dispatched automatically via Cloud Functions once configured with your email provider.
                  </p>

                  <div className="bg-[#EDF2EC] border border-[#0D1F17]/14 rounded-xl p-6 max-w-md mx-auto text-left space-y-3 text-sm mb-8">
                    <div className="flex justify-between gap-4 pb-3 border-b border-[#0D1F17]/14">
                      <span className="text-[#24302A]">Reservation ID</span>
                      <span className="font-mono font-semibold text-[#0D1F17]">{confirmation.code}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#24302A]">Date</span>
                      <span className="tabular-nums text-[#111815]">{confirmation.date}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#24302A]">Time</span>
                      <span className="tabular-nums text-[#111815]">{confirmation.time}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#24302A]">Guests</span>
                      <span className="tabular-nums text-[#111815]">{confirmation.guests} Guests</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#24302A]">Email</span>
                      <span className="text-[#111815] truncate">{confirmation.email}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4">
                    {user && (
                      <Link
                        to="/dashboard"
                        className="px-7 py-3 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.14em] hover:bg-[#2D6A4F] transition-colors"
                      >
                        View in Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmation(null);
                        setSpecialRequests('');
                      }}
                      className="px-7 py-3 rounded-xl border border-[#1B4332]/25 text-[#0D1F17] text-xs font-medium tracking-[0.14em] hover:bg-[#C86D4B] hover:border-[#C86D4B] hover:text-white transition-colors cursor-pointer"
                    >
                      Make Another Booking
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="pb-4 border-b border-[#0D1F17]/14">
                    <h2 className="font-serif text-2xl text-[#0D1F17]">Table Details</h2>
                    <p className="text-xs text-[#24302A] mt-1">
                      {user
                        ? 'Signed in — this reservation will be linked to your customer dashboard.'
                        : 'Booking as a guest. Sign in or register to track and manage upcoming bookings.'}
                    </p>
                  </div>

                  {submitError && (
                    <div className="p-4 rounded-xl bg-[#FDF2F0] border border-[#C86D4B]/40 text-sm text-[#9B3325]">
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="res-name" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                        Full Name
                      </label>
                      <input
                        id="res-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                      />
                      {errors.customerName && <p className="text-xs text-[#9B3325] mt-1.5">{errors.customerName}</p>}
                    </div>

                    <div>
                      <label htmlFor="res-phone" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                        Phone Number
                      </label>
                      <input
                        id="res-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                      />
                      {errors.phone && <p className="text-xs text-[#9B3325] mt-1.5">{errors.phone}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="res-email" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                      Email Address
                    </label>
                    <input
                      id="res-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                    />
                    {errors.email && <p className="text-xs text-[#9B3325] mt-1.5">{errors.email}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <label htmlFor="res-date" className="flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                        <Calendar className="w-3.5 h-3.5 text-[#B85634]" strokeWidth={1.5} />
                        Date
                      </label>
                      <input
                        id="res-date"
                        type="date"
                        min={getTodayIsoDate()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full px-3.5 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] tabular-nums focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                      />
                      {errors.date && <p className="text-xs text-[#9B3325] mt-1.5">{errors.date}</p>}
                    </div>

                    <div>
                      <label htmlFor="res-time" className="flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                        <Clock className="w-3.5 h-3.5 text-[#B85634]" strokeWidth={1.5} />
                        Time
                      </label>
                      <select
                        id="res-time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="w-full px-3.5 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] tabular-nums focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                      >
                        <optgroup label="Lunch Service">
                          {TIME_SLOTS.lunch.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Dinner Service">
                          {TIME_SLOTS.dinner.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                      {errors.time && <p className="text-xs text-[#9B3325] mt-1.5">{errors.time}</p>}
                    </div>

                    <div>
                      <label htmlFor="res-guests" className="flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                        <Users className="w-3.5 h-3.5 text-[#B85634]" strokeWidth={1.5} />
                        Guests
                      </label>
                      <input
                        id="res-guests"
                        type="number"
                        min={1}
                        max={16}
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full px-3.5 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] tabular-nums focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                      />
                      {errors.guests && <p className="text-xs text-[#9B3325] mt-1.5">{errors.guests}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="res-requests" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                      Special Requests &amp; Dietary Notes
                    </label>
                    <textarea
                      id="res-requests"
                      rows={4}
                      maxLength={500}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="Allergies, celebration occasion, window seating preference..."
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] resize-none focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                    />
                    <div className="flex justify-between text-[11px] text-[#324039] mt-1">
                      <span className="text-[#9B3325]">{errors.specialRequests || ''}</span>
                      <span className="tabular-nums">{specialRequests.length}/500</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 rounded-xl bg-[#1B4332] text-[#FBF8F2] text-xs font-semibold tracking-[0.16em] hover:bg-[#2D6A4F] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Recording Reservation...' : 'Confirm Reservation Request'}
                  </button>
                </form>
              )}
            </div>

            {/* Sidebar Info */}
            <aside className="lg:col-span-5 space-y-8">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-[#EDF2EC] shadow-sm">
                <img
                  src={RESTAURANT_IMAGES.hero}
                  alt="Evening ambiance inside LUMIÈRE"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="bg-[#EDF2EC] border border-[#0D1F17]/14 rounded-2xl p-8 space-y-6">
                <div>
                  <h3 className="font-serif text-xl text-[#0D1F17] mb-3">Dining Guidelines</h3>
                  <ul className="space-y-2.5 text-sm text-[#24302A] leading-relaxed">
                    <li>Tables are held for 15 minutes past the reserved time.</li>
                    <li>Smart evening attire is appreciated in the main dining room.</li>
                    <li>Dietary adjustments are warmly accommodated with prior notice.</li>
                  </ul>
                </div>

                <div className="pt-5 border-t border-[#0D1F17]/14 text-sm">
                  <div className="font-semibold text-[#0D1F17] mb-1">Concierge Desk</div>
                  <p className="text-[#24302A]">
                    {RESTAURANT_INFO.phone} · {RESTAURANT_INFO.email}
                  </p>
                  <p className="text-xs text-[#324039] mt-2">
                    Closed on Mondays. Private dining enquiries accepted Tuesday through Sunday.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

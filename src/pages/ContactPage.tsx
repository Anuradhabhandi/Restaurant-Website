import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, ExternalLink, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RESTAURANT_INFO } from '../data/restaurant';
import { submitContactMessage } from '../services/firestore';
import { checkClientCooldown, contactSchema, recordClientCooldown } from '../utils/validation';
import { PageTransition } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function ContactPage() {
  useDocumentMeta({
    title: 'Contact – LUMIÈRE Modern Dining & Kitchen',
    description:
      'Get in touch with LUMIÈRE on Lavelle Road, Bengaluru for private dining enquiries, events, press, or table assistance.',
    canonicalPath: '/contact',
  });

  const { user, profile } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName((prev) => prev || profile.fullName);
      setEmail((prev) => prev || profile.email);
      setPhone((prev) => prev || profile.phone);
    } else if (user) {
      setFullName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitError('');

    const cooldown = checkClientCooldown('contact', 15000);
    if (!cooldown.allowed) {
      setSubmitError(`Please wait ${cooldown.waitSeconds}s before sending another enquiry.`);
      return;
    }

    const parsed = contactSchema.safeParse({
      fullName,
      email,
      phone,
      subject,
      message,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      });
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage(parsed.data, user);
      recordClientCooldown('contact');
      setSubmitted(true);
      setSubject('');
      setMessage('');
    } catch {
      setSubmitError('Unable to send your enquiry right now. Please try again or call our concierge.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <section className="pt-32 pb-16 lg:pt-40 lg:pb-20 bg-[#1B4332] border-b border-[#0D1F17]/18 text-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#F2C1A6] mb-4">Get in Touch</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-5">Contact</h1>
          <p className="text-base text-[#D6E3DC] max-w-2xl leading-relaxed">
            Reach our hospitality team regarding private celebrations, chef’s table bookings, press enquiries, or special dietary requests.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Contact Form */}
            <div className="lg:col-span-7 bg-white border border-[#0D1F17]/14 rounded-2xl shadow-sm p-8 sm:p-12">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-10"
                >
                  <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[#1B4332] text-[#F2C1A6] flex items-center justify-center">
                    <Check className="w-7 h-7" strokeWidth={1.5} />
                  </div>
                  <h2 className="font-serif text-3xl text-[#0D1F17] mb-3">Enquiry Received</h2>
                  <p className="text-sm text-[#24302A] leading-relaxed max-w-md mx-auto mb-8">
                    Thank you for writing to LUMIÈRE. Your message has been saved securely and our team responds within 24 hours. Acknowledgement emails are sent automatically once email secrets are configured in Cloud Functions.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-7 py-3 rounded-xl border border-[#1B4332]/25 text-[#0D1F17] text-xs font-medium tracking-[0.14em] hover:bg-[#1B4332] hover:text-[#FBF8F2] transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="pb-4 border-b border-[#0D1F17]/14">
                    <h2 className="font-serif text-2xl text-[#0D1F17]">Send an Enquiry</h2>
                  </div>

                  {submitError && (
                    <div className="p-4 rounded-xl bg-[#FDF2F0] border border-[#C86D4B]/40 text-sm text-[#9B3325]">
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="c-name" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                        Full Name
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                      />
                      {errors.fullName && <p className="text-xs text-[#9B3325] mt-1.5">{errors.fullName}</p>}
                    </div>

                    <div>
                      <label htmlFor="c-phone" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                        Phone Number (Optional)
                      </label>
                      <input
                        id="c-phone"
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
                    <label htmlFor="c-email" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                      Email Address
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                    />
                    {errors.email && <p className="text-xs text-[#9B3325] mt-1.5">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="c-subject" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                      Subject
                    </label>
                    <input
                      id="c-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Private dining enquiry"
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                    />
                    {errors.subject && <p className="text-xs text-[#9B3325] mt-1.5">{errors.subject}</p>}
                  </div>

                  <div>
                    <label htmlFor="c-message" className="block text-xs font-medium tracking-[0.06em] text-[#18241E] mb-2">
                      Message
                    </label>
                    <textarea
                      id="c-message"
                      rows={5}
                      maxLength={2000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your request, preferred dates, or questions..."
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F2] border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] resize-none focus:outline-none focus:border-[#C86D4B] focus:ring-2 focus:ring-[#C86D4B]/15"
                    />
                    <div className="flex justify-between text-[11px] text-[#324039] mt-1">
                      <span className="text-[#9B3325]">{errors.message || ''}</span>
                      <span className="tabular-nums">{message.length}/2000</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 rounded-xl bg-[#1B4332] text-[#FBF8F2] text-xs font-semibold tracking-[0.16em] hover:bg-[#2D6A4F] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Sending Enquiry...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>

            {/* Info & Map */}
            <aside className="lg:col-span-5 space-y-8">
              <div className="bg-[#EDF2EC] border border-[#0D1F17]/14 rounded-2xl p-8 space-y-6">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#B85634] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <h3 className="font-serif text-lg text-[#0D1F17] mb-1">Address</h3>
                    <p className="text-sm text-[#24302A] leading-relaxed">
                      {RESTAURANT_INFO.addressLine1}
                      <br />
                      {RESTAURANT_INFO.addressLine2}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#B85634] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <h3 className="font-serif text-lg text-[#0D1F17] mb-1">Telephone</h3>
                    <a href={`tel:${RESTAURANT_INFO.phone}`} className="text-sm text-[#24302A] hover:text-[#B85634]">
                      {RESTAURANT_INFO.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#B85634] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <h3 className="font-serif text-lg text-[#0D1F17] mb-1">Email</h3>
                    <a href={`mailto:${RESTAURANT_INFO.email}`} className="text-sm text-[#24302A] hover:text-[#B85634]">
                      {RESTAURANT_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#B85634] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div className="flex-1">
                    <h3 className="font-serif text-lg text-[#0D1F17] mb-2">Opening Hours</h3>
                    <div className="space-y-2 text-xs text-[#24302A] tabular-nums">
                      {RESTAURANT_INFO.hours.map((row) => (
                        <div key={row.days} className="flex justify-between gap-2">
                          <span className="font-medium text-[#0D1F17]">{row.days}</span>
                          <span className="text-right">{row.lunch === 'Closed' ? 'Closed' : `${row.lunch} / ${row.dinner}`}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Location Map */}
              <div className="bg-white border border-[#0D1F17]/14 rounded-2xl overflow-hidden shadow-xs">
                <iframe
                  title="LUMIÈRE Restaurant Location on Lavelle Road Bengaluru"
                  src={RESTAURANT_INFO.coordinates.embedUrl}
                  className="w-full h-64 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <div className="p-4 flex items-center justify-between gap-4 border-t border-[#0D1F17]/12">
                  <span className="text-xs text-[#24302A]">Lavelle Road, Bengaluru</span>
                  <a
                    href={RESTAURANT_INFO.coordinates.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D1F17] hover:text-[#B85634] whitespace-nowrap"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

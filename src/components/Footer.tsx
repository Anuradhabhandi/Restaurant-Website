import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RESTAURANT_INFO } from '../data/restaurant';
import { subscribeNewsletter } from '../services/firestore';
import { newsletterSchema } from '../utils/validation';
import { Check, Loader2 } from 'lucide-react';

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const parsed = newsletterSchema.safeParse({ email });
    if (!parsed.success) {
      setStatus('error');
      setErrorMsg(parsed.error.issues[0]?.message || 'Enter a valid email address.');
      return;
    }

    setStatus('loading');
    try {
      await subscribeNewsletter(parsed.data.email, 'footer');
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
      setErrorMsg('Unable to subscribe right now. Please try again.');
    }
  };

  return (
    <footer className="bg-[#1B4332] text-[#FBF8F2]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-white/15">
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="font-serif text-3xl sm:text-4xl font-bold tracking-[0.18em] inline-block text-white">
              LUMIÈRE
            </Link>
            <p className="text-[15px] text-[#E6EFEA] leading-relaxed max-w-xs">
              {RESTAURANT_INFO.tagline} Contemporary dining crafted from seasonal Indian harvests and European technique.
            </p>
            <div className="text-xs text-[#F2C1A6] tracking-[0.14em] font-bold uppercase">
              Lavelle Road · Bengaluru
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-serif text-lg font-bold tracking-[0.04em] text-[#F2C1A6]">Explore</h2>
            <ul className="space-y-2.5 text-[15px] font-medium text-[#E6EFEA]">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About</Link></li>
              <li><Link to="/menu" className="hover:text-white transition-colors">Menu</Link></li>
              <li><Link to="/gallery" className="hover:text-white transition-colors">Gallery</Link></li>
              <li><Link to="/reservations" className="hover:text-white transition-colors">Reservations</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h2 className="font-serif text-lg font-bold tracking-[0.04em] text-[#F2C1A6]">Visit</h2>
            <div className="text-[15px] text-[#E6EFEA] space-y-2 leading-relaxed">
              <p>{RESTAURANT_INFO.addressLine1}<br />{RESTAURANT_INFO.addressLine2}</p>
              <p><a href={`tel:${RESTAURANT_INFO.phone}`} className="hover:text-white transition-colors">{RESTAURANT_INFO.phone}</a></p>
              <p><a href={`mailto:${RESTAURANT_INFO.email}`} className="hover:text-white transition-colors">{RESTAURANT_INFO.email}</a></p>
            </div>
            <div className="text-xs text-[#B7CCC1] pt-2 leading-relaxed">
              Tue – Sun: 12:00 PM – 3:00 PM · 6:30 PM – 11:00 PM<br />
              Closed on Mondays
            </div>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h2 className="font-serif text-lg font-bold tracking-[0.04em] text-[#F2C1A6]">Private Notes</h2>
            <p className="text-[15px] text-[#E6EFEA] leading-relaxed">
              Seasonal menu releases and invitations to cellar evenings.
            </p>
            {status === 'success' ? (
              <div className="flex items-center gap-2 text-sm text-[#F2C1A6] py-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>You are subscribed to seasonal notes.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  placeholder="Your email address"
                  aria-label="Email address for newsletter"
                  className="w-full rounded-lg bg-white/10 border border-white/25 px-4 py-2.5 text-sm text-white placeholder:text-[#C5D6CD] focus:outline-none focus:border-[#F2C1A6] transition-colors"
                />
                {status === 'error' && (
                  <p className="text-xs text-[#FFD1C4]">{errorMsg}</p>
                )}
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#C86D4B] text-white text-xs font-semibold tracking-[0.14em] hover:bg-[#B35B3A] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {status === 'loading' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#B7CCC1]">
          <p>© {new Date().getFullYear()} {RESTAURANT_INFO.fullTitle}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/reservations" className="hover:text-white transition-colors">Table Policy</Link>
            <Link to="/login" className="hover:text-white transition-colors">Guest Account</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Private Dining</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

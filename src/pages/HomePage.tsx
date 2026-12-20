import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, Clock, Loader2, MapPin, Phone } from 'lucide-react';
import {
  EXPERIENCE_PILLARS,
  INITIAL_MENU_ITEMS,
  RESTAURANT_IMAGES,
  RESTAURANT_INFO,
  TESTIMONIALS,
} from '../data/restaurant';
import { DishVisual } from '../components/DishVisual';
import {
  FadeInSection,
  MaskLineReveal,
  PageTransition,
  ParallaxFrame,
} from '../components/MotionPrimitives';
import { formatInr, newsletterSchema } from '../utils/validation';
import { subscribeNewsletter } from '../services/firestore';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const ATELIER_NOTES = [
  'Estate Produce',
  'Wood-Fired Hearth',
  'Hand-Cut Tagliolini',
  'Kashmiri Saffron',
  'Private Glass Salon',
  'Botanical Infusions',
];

export function HomePage() {
  useDocumentMeta({
    title: 'LUMIÈRE – Modern Dining & Kitchen',
    description:
      'Where every meal becomes a memory. Experience sunlit botanical fine dining, seasonal menus, and effortless reservations at LUMIÈRE, Bengaluru.',
    canonicalPath: '/',
  });

  const signatureDishes = INITIAL_MENU_ITEMS.filter((item) =>
    ['starter-truffle-burrata', 'starter-seared-scallops', 'pasta-truffle-tagliolini'].includes(item.id)
  );

  const [activePillar, setActivePillar] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [newsletterError, setNewsletterError] = useState('');

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    const parsed = newsletterSchema.safeParse({ email: newsletterEmail });
    if (!parsed.success) {
      setNewsletterState('error');
      setNewsletterError(parsed.error.issues[0]?.message || 'Enter a valid email address.');
      return;
    }
    setNewsletterState('loading');
    try {
      await subscribeNewsletter(parsed.data.email, 'home_newsletter');
      setNewsletterState('success');
      setNewsletterEmail('');
    } catch {
      setNewsletterState('error');
      setNewsletterError('Unable to subscribe right now. Please try again later.');
    }
  };

  return (
    <PageTransition>
      {/* 1. Bright Asymmetric Split-Screen Hero */}
      <section className="relative pt-24 pb-14 lg:pt-28 lg:pb-16 min-h-[100svh] flex items-center bg-[#FBF8F2] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 w-[480px] h-[480px] rounded-full bg-[#EDF2EC] blur-[90px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 w-[360px] h-[360px] rounded-full bg-[#F5E6DC]/65 blur-[90px]"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-4 lg:py-8">
              <div>
                <motion.div
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7 }}
                  className="text-xs font-bold tracking-[0.22em] uppercase text-[#B85634] mb-5"
                >
                  Bengaluru · Lavelle Road
                </motion.div>

                <h1 className="font-serif text-[clamp(2.6rem,4.8vw,4.35rem)] leading-[1.06] font-extrabold text-[#0D1F17] mb-6">
                  <MaskLineReveal delay={0.12}>Where Every</MaskLineReveal>
                  <MaskLineReveal delay={0.22}>Meal Becomes</MaskLineReveal>
                  <MaskLineReveal delay={0.32}>
                    <span className="text-[#B85634] italic">A Memory.</span>
                  </MaskLineReveal>
                </h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.42 }}
                  className="text-[15.5px] sm:text-base font-medium text-[#26332C] leading-relaxed max-w-md mb-9"
                >
                  A warm botanical dining house uniting seasonal Indian harvests with European culinary craft inside an inviting, sunlit salon.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.52 }}
                  className="flex flex-wrap items-center gap-4"
                >
                  <Link
                    to="/reservations"
                    className="group inline-flex items-center gap-2.5 px-7 py-4 rounded-xl bg-[#0F2E22] text-[#FBF8F2] text-[13px] font-bold tracking-[0.1em] hover:bg-[#1F513B] transition-colors whitespace-nowrap shadow-md shadow-[#0F2E22]/20"
                  >
                    <span>Reserve a Table</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2} />
                  </Link>
                  <Link
                    to="/menu"
                    className="inline-flex items-center gap-2 px-6 py-4 rounded-xl border-2 border-[#B85634] text-[#9E4527] text-[13px] font-bold tracking-[0.1em] hover:bg-[#B85634] hover:text-white transition-colors whitespace-nowrap"
                  >
                    <span>View Menu</span>
                  </Link>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.65 }}
                className="grid grid-cols-3 gap-6 pt-10 mt-10 border-t border-[#0D1F17]/15"
              >
                <div>
                  <div className="font-serif text-3xl font-extrabold text-[#0D1F17] tabular-nums">42</div>
                  <div className="text-xs font-semibold text-[#2A3630] mt-1">Salon Seats</div>
                </div>
                <div>
                  <div className="font-serif text-3xl font-extrabold text-[#0D1F17] tabular-nums">07</div>
                  <div className="text-xs font-semibold text-[#2A3630] mt-1">Tasting Courses</div>
                </div>
                <div>
                  <div className="font-serif text-3xl font-extrabold text-[#B85634] tabular-nums">72h</div>
                  <div className="text-xs font-semibold text-[#2A3630] mt-1">Sourdough Craft</div>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-[#0D1F17]/12 min-h-[380px] lg:min-h-[590px] shadow-2xl shadow-[#1B4332]/12 bg-[#EDF2EC]"
            >
              <img
                src={RESTAURANT_IMAGES.hero}
                alt="Evening dining table inside LUMIÈRE"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1B4332]/65 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-auto bg-white/95 backdrop-blur-md border border-[#0D1F17]/12 rounded-2xl px-5 py-4 flex items-center gap-5 shadow-lg">
                <div>
                  <div className="text-[11px] font-semibold tracking-[0.14em] text-[#B85634]">Dinner Seating</div>
                  <div className="text-sm font-medium text-[#0D1F17] tabular-nums mt-0.5">Tue – Sun · 6:30 PM – 11:00 PM</div>
                </div>
                <Link
                  to="/gallery"
                  aria-label="Explore gallery"
                  className="w-10 h-10 rounded-xl bg-[#EDF2EC] flex items-center justify-center text-[#0D1F17] hover:bg-[#1B4332] hover:text-white transition-colors shrink-0"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Botanical Emerald Marquee Ticker */}
      <div className="bg-[#1B4332] py-5 overflow-hidden select-none" aria-hidden="true">
        <div className="animate-atelier-drift items-center">
          {[...ATELIER_NOTES, ...ATELIER_NOTES].map((note, idx) => (
            <div key={`${note}-${idx}`} className="flex items-center gap-9 px-5">
              <span className="font-serif text-sm tracking-[0.22em] text-[#FBF8F2] whitespace-nowrap">
                {note}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#F2C1A6] shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Sticky-Left + Scrolling-Right Signature Showcase */}
      <section className="py-24 lg:py-32 bg-[#EDF2EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#B85634]">Signature Plates</p>
              <h2 className="font-serif text-4xl sm:text-[2.6rem] font-bold leading-[1.12] text-[#0D1F17]">
                Composed for the Evening Table
              </h2>
              <p className="text-[15.5px] font-medium text-[#26332C] leading-relaxed">
                Each course is prepared to order from direct-estate produce and finished tableside with vibrant, seasonal aromatics.
              </p>
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#B85634] text-white text-[13px] font-bold tracking-[0.1em] hover:bg-[#9E4527] transition-colors"
              >
                <span>Explore Full Menu</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>
            </div>

            <div className="lg:col-span-8 space-y-7">
              {signatureDishes.map((dish, idx) => (
                <FadeInSection key={dish.id} delay={idx * 0.08}>
                  <Link
                    to="/menu"
                    className="group grid grid-cols-1 sm:grid-cols-12 rounded-3xl overflow-hidden bg-white border border-[#0D1F17]/12 hover:border-[#B85634]/60 hover:shadow-xl hover:shadow-[#0F2E22]/10 transition-all duration-300"
                  >
                    <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto overflow-hidden bg-[#EDF2EC]">
                      <DishVisual imageKey={dish.imageKey} name={dish.name} category={dish.category} />
                    </div>
                    <div className="sm:col-span-7 p-7 sm:p-9 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-3 text-xs font-bold text-[#2A3630] mb-3">
                          <span>{dish.category} · {dish.isVegetarian ? 'Vegetarian' : 'Non-Veg'}</span>
                          <span className="font-bold text-sm text-[#B85634] tabular-nums">{formatInr(dish.priceInr)}</span>
                        </div>
                        <h3 className="font-serif text-2xl sm:text-[1.65rem] font-bold text-[#0D1F17] group-hover:text-[#B85634] transition-colors mb-3">
                          {dish.name}
                        </h3>
                        <p className="text-[15px] font-medium text-[#2A3630] leading-relaxed">{dish.description}</p>
                      </div>
                      <div className="pt-6 flex items-center gap-2 text-xs font-bold text-[#0D1F17] tracking-[0.1em] uppercase">
                        <span>See on Menu</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 text-[#B85634]" strokeWidth={2} />
                      </div>
                    </div>
                  </Link>
                </FadeInSection>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Interactive Philosophy Tabs Band */}
      <section className="py-24 lg:py-32 bg-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#0D1F17]/12 shadow-xl shadow-[#1B4332]/10 bg-[#EDF2EC]">
              <img
                src={RESTAURANT_IMAGES.chef}
                alt="Executive Chef Clara D’Souza plating at the pass"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full min-h-[360px] object-cover"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#B85634] mb-4">Our Craft</p>
                <h2 className="font-serif text-4xl sm:text-[2.6rem] font-bold text-[#0D1F17] leading-tight mb-8">
                  Three Pillars Behind Every Service
                </h2>

                <div className="flex flex-wrap gap-2 mb-8">
                  {EXPERIENCE_PILLARS.map((pillar, idx) => (
                    <button
                      key={pillar.number}
                      type="button"
                      onClick={() => setActivePillar(idx)}
                      className={`px-5 py-3 rounded-xl text-[13px] font-bold tracking-[0.04em] transition-colors cursor-pointer ${
                        activePillar === idx
                          ? 'bg-[#0F2E22] text-[#FBF8F2] shadow-sm'
                          : 'bg-[#EDF2EC] text-[#18241E] hover:text-[#0D1F17]'
                      }`}
                    >
                      {pillar.number}. {pillar.title}
                    </button>
                  ))}
                </div>

                <div className="min-h-[120px] rounded-2xl bg-white border border-[#0D1F17]/12 p-7 sm:p-8 shadow-sm">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={EXPERIENCE_PILLARS[activePillar].number}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h3 className="font-serif text-2xl font-bold text-[#B85634] mb-3">
                        {EXPERIENCE_PILLARS[activePillar].title}
                      </h3>
                      <p className="text-[15.5px] font-medium text-[#1F2C26] leading-relaxed">
                        {EXPERIENCE_PILLARS[activePillar].description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="pt-8 mt-8 border-t border-[#0D1F17]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-base font-bold text-[#0D1F17]">{RESTAURANT_INFO.ownerLabel}</div>
                  <div className="text-xs font-semibold text-[#2A3630]">Executive Chef &amp; Founder</div>
                </div>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#B85634] hover:text-[#0D1F17] transition-colors"
                >
                  <span>Read Our Story</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Panoramic Dining Salon Callout */}
      <section className="relative py-28 lg:py-36 bg-[#1B4332] overflow-hidden">
        <div className="absolute inset-0">
          <ParallaxFrame className="w-full h-full" offset={28}>
            <img
              src={RESTAURANT_IMAGES.interior}
              alt="Travertine arches inside LUMIÈRE main dining salon"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-55"
            />
          </ParallaxFrame>
          <div aria-hidden="true" className="absolute inset-0 bg-[#1B4332]/45" />
        </div>

        <div className="relative z-10 max-w-2xl mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-[#FBF8F2]/96 backdrop-blur-lg border border-white p-8 sm:p-12 text-center shadow-2xl">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#B85634] mb-4">Evening Reservations</p>
            <h2 className="font-serif text-4xl sm:text-[2.6rem] font-bold text-[#0D1F17] mb-4">
              Claim Your Table Tonight
            </h2>
            <p className="text-[15.5px] font-medium text-[#26332C] leading-relaxed mb-8">
              Intimate seating for lunch, dinner, and private celebrations of up to sixteen guests on Lavelle Road.
            </p>
            <Link
              to="/reservations"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-[#B85634] text-white text-[13px] font-bold tracking-[0.1em] hover:bg-[#9E4527] transition-colors shadow-md shadow-[#B85634]/25"
            >
              <span>Reserve Your Table</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. 3-Column Bento Reflections + Newsletter & Visit Strip */}
      <section className="py-24 bg-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="mb-12">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#B85634] mb-3">Guest Notes</p>
            <h2 className="font-serif text-4xl sm:text-[2.6rem] font-bold text-[#0D1F17]">Words from the Table</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {TESTIMONIALS.map((t, idx) => (
              <FadeInSection
                key={t.id}
                delay={idx * 0.08}
                className="rounded-2xl bg-white border border-[#0D1F17]/12 p-7 flex flex-col justify-between shadow-sm"
              >
                <blockquote className="text-[15.5px] font-medium text-[#18231D] leading-relaxed mb-6">
                  “{t.quote}”
                </blockquote>
                <div className="pt-4 border-t border-[#EDF2EC]">
                  <div className="font-serif text-base font-bold text-[#0D1F17]">{t.author}</div>
                  <div className="text-xs font-bold text-[#B85634] mt-0.5">{t.role}</div>
                </div>
              </FadeInSection>
            ))}
          </div>

          {/* Visit & Newsletter Horizontal Bento */}
          <div className="rounded-3xl bg-[#EDF2EC] border border-[#0D1F17]/14 p-8 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-[#1E2A24]">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-[#B85634] text-xs font-semibold tracking-[0.16em] mb-2">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Location</span>
                </div>
                <p className="text-[#0D1F17] font-medium">{RESTAURANT_INFO.addressLine1}</p>
                <p>{RESTAURANT_INFO.addressLine2}</p>
                <p className="flex items-center gap-1.5 pt-1 text-[#0D1F17] font-medium">
                  <Phone className="w-3.5 h-3.5 text-[#B85634]" />
                  <span>{RESTAURANT_INFO.phone}</span>
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-[#B85634] text-xs font-semibold tracking-[0.16em] mb-2">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Hours</span>
                </div>
                <p className="text-[#0D1F17] font-medium">Tuesday – Sunday</p>
                <p className="tabular-nums">12:00 PM – 3:00 PM</p>
                <p className="tabular-nums">6:30 PM – 11:00 PM</p>
                <p className="text-xs text-[#324039]">Closed Mondays</p>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-8 lg:border-l border-[#0D1F17]/18">
              <h3 className="font-serif text-xl font-medium text-[#0D1F17] mb-2">Seasonal Table Notes</h3>
              <p className="text-xs text-[#24302A] mb-4">
                Receive tasting menu releases and private cellar dinner invitations.
              </p>
              {newsletterState === 'success' ? (
                <div className="flex items-center gap-2 text-sm text-[#0D1F17] font-medium py-2">
                  <Check className="w-4 h-4 shrink-0 text-[#2D6A4F]" />
                  <span>Thank you for subscribing to LUMIÈRE updates.</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletter} noValidate className="flex flex-col sm:flex-row gap-3">
                  <input
                    id="home-newsletter-email"
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (newsletterState === 'error') setNewsletterState('idle');
                    }}
                    placeholder="name@example.com"
                    aria-label="Email address"
                    className="flex-1 rounded-xl px-4 py-3 bg-white border border-[#0D1F17]/18 text-sm text-[#111815] placeholder:text-[#4B5851] focus:outline-none focus:border-[#C86D4B]"
                  />
                  <button
                    type="submit"
                    disabled={newsletterState === 'loading'}
                    className="px-6 py-3 rounded-xl bg-[#1B4332] text-[#FBF8F2] text-xs font-semibold tracking-[0.14em] hover:bg-[#2D6A4F] transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    {newsletterState === 'loading' && <Loader2 className="w-4 h-4 animate-spin" />}
                    Subscribe
                  </button>
                </form>
              )}
              {newsletterState === 'error' && (
                <p className="text-xs text-[#B33A2E] mt-2">{newsletterError}</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

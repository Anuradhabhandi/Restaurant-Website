import { Link } from 'react-router-dom';
import { RESTAURANT_IMAGES, RESTAURANT_INFO } from '../data/restaurant';
import { FadeInSection, PageTransition } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function AboutPage() {
  useDocumentMeta({
    title: 'About – LUMIÈRE Modern Dining & Kitchen',
    description:
      'Discover the story, culinary philosophy, executive chef Clara D’Souza, and seasonal ingredient sourcing behind LUMIÈRE in Bengaluru.',
    canonicalPath: '/about',
  });

  return (
    <PageTransition>
      {/* Header Banner */}
      <section className="pt-32 pb-20 lg:pt-40 lg:pb-24 bg-[#1B4332] border-b border-[#0D1F17]/18 text-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#F2C1A6] mb-4">Our Story</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold max-w-3xl leading-[1.1] mb-6">
            Crafted with restraint, warmth, and respect for every harvest.
          </h1>
          <p className="text-base sm:text-lg text-[#D6E3DC] max-w-2xl leading-relaxed">
            LUMIÈRE brings together classical European precision and the expressive depth of seasonal Indian produce inside an intimate architectural dining room.
          </p>
        </div>
      </section>

      {/* Story & Atmosphere */}
      <section className="py-24 bg-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <FadeInSection className="lg:col-span-6">
              <div className="aspect-[16/11] lg:h-full w-full overflow-hidden rounded-2xl bg-[#EDF2EC] shadow-sm">
                <img
                  src={RESTAURANT_IMAGES.interior}
                  alt="Warm architectural dining room at LUMIÈRE"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </FadeInSection>
            <FadeInSection delay={0.1} className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B85634] mb-3">Atmosphere</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#0D1F17] mb-5">
                A quiet architectural salon designed for lingering.
              </h2>
              <p className="text-[15px] text-[#24302A] leading-relaxed mb-4">
                Every material inside our Lavelle Road dining room was chosen to soften sound and invite warmth: hand-trowelled travertine arches, smoked walnut joinery, unbleached linen, and custom brass sconces that dim gently as dusk settles over Bengaluru.
              </p>
              <p className="text-[15px] text-[#24302A] leading-relaxed">
                With only forty-two seats in the main salon and a twelve-seat private table behind glass, our team delivers personal, unhurried hospitality to every guest.
              </p>
            </FadeInSection>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="py-24 bg-[#EDF2EC] border-y border-[#0D1F17]/12">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs tracking-[0.2em] uppercase text-[#B85634] mb-3">Philosophy</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#0D1F17]">
              Ingredients speak loudest when left uncomplicated.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {[
              {
                num: '01',
                title: 'Direct Estate Sourcing',
                copy: 'Heirloom tomatoes, wild herbs, and single-estate Chikmagalur coffee arrive directly from growers we visit each season.',
              },
              {
                num: '02',
                title: 'Handcrafted Foundations',
                copy: 'Egg-yolk tagliolini is rolled daily, sourdough ferments naturally for seventy-two hours, and broths simmer gently overnight.',
              },
              {
                num: '03',
                title: 'Mindful Pairings',
                copy: 'Our cellar curates biodynamic wines alongside clarified zero-proof botanical infusions tailored to each course.',
              },
            ].map((item) => (
              <div key={item.num} className="pt-6 border-t border-[#0D1F17]/18">
                <span className="font-serif text-xl text-[#B85634] block mb-3 tabular-nums">{item.num}.</span>
                <h3 className="font-serif text-2xl text-[#0D1F17] mb-3">{item.title}</h3>
                <p className="text-sm text-[#24302A] leading-relaxed">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chef Introduction */}
      <section className="py-24 bg-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <FadeInSection className="lg:col-span-6 flex flex-col justify-center order-2 lg:order-1">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B85634] mb-3">Executive Chef</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#0D1F17] mb-5">
                {RESTAURANT_INFO.ownerLabel}
              </h2>
              <p className="text-[15px] text-[#24302A] leading-relaxed mb-4">
                Trained in Lyon and Milan before returning to southern India, Chef Clara founded LUMIÈRE to explore the quiet harmony between French sauce craft and regional Indian aromatics—Périgord truffle beside heirloom coastal produce, Kashmiri saffron folded into velvet cauliflower purée.
              </p>
              <blockquote className="font-serif italic text-xl text-[#0D1F17] my-6 pl-5 border-l-2 border-[#C86D4B] leading-relaxed">
                “Great hospitality feels effortless because every hour of preparation happens quietly before the first candle is lit.”
              </blockquote>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  to="/menu"
                  className="px-7 py-3.5 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.15em] hover:bg-[#2D6A4F] transition-colors"
                >
                  Explore the Menu
                </Link>
                <Link
                  to="/reservations"
                  className="px-7 py-3.5 rounded-xl border border-[#1B4332]/25 text-[#0D1F17] text-xs font-medium tracking-[0.15em] hover:bg-[#C86D4B] hover:border-[#C86D4B] hover:text-white transition-colors"
                >
                  Reserve Your Table
                </Link>
              </div>
            </FadeInSection>

            <FadeInSection delay={0.1} className="lg:col-span-6 order-1 lg:order-2">
              <div className="aspect-[4/3] lg:h-full w-full overflow-hidden rounded-2xl bg-[#EDF2EC] shadow-sm">
                <img
                  src={RESTAURANT_IMAGES.chef}
                  alt="Executive Chef Clara D’Souza plating at the open kitchen pass"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </FadeInSection>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

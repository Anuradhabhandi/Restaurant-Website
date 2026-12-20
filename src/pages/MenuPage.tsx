import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { INITIAL_MENU_ITEMS, MENU_CATEGORIES } from '../data/restaurant';
import { fetchMenuItems } from '../services/firestore';
import { MenuCategory, MenuItem } from '../types';
import { DishVisual } from '../components/DishVisual';
import { formatInr } from '../utils/validation';
import { PageTransition } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function MenuPage() {
  useDocumentMeta({
    title: 'Menu – LUMIÈRE Modern Dining & Kitchen',
    description:
      'Browse seasonal starters, main courses, handmade pasta, wood-fired pizza, desserts, and curated beverages with pricing in INR.',
    canonicalPath: '/menu',
  });

  const [items, setItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'nonveg'>('all');

  useEffect(() => {
    let mounted = true;
    fetchMenuItems()
      .then((loaded) => {
        if (mounted && loaded.length > 0) {
          setItems(loaded.filter((item) => item.available));
        }
      })
      .catch(() => {
        // Initial catalog remains displayed cleanly
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      const dietMatch =
        dietFilter === 'all' ||
        (dietFilter === 'veg' && item.isVegetarian) ||
        (dietFilter === 'nonveg' && !item.isVegetarian);
      return catMatch && dietMatch;
    });
  }, [items, selectedCategory, dietFilter]);

  return (
    <PageTransition>
      {/* Header */}
      <section className="pt-32 pb-16 lg:pt-40 lg:pb-20 bg-[#1B4332] border-b border-[#0D1F17]/18 text-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#F2C1A6] mb-4">Seasonal Carte</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-5">
            The Dining Menu
          </h1>
          <p className="text-base text-[#D6E3DC] max-w-2xl leading-relaxed">
            Prepared daily from regional harvests and artisanal imports. All prices are listed in Indian Rupees (INR), exclusive of applicable taxes.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="sticky top-16 lg:top-[72px] z-30 bg-[#FBF8F2]/92 backdrop-blur-md border-b border-[#0D1F17]/14">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            {(['All', ...MENU_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs tracking-[0.1em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#1B4332] text-[#FBF8F2] font-semibold'
                    : 'text-[#24302A] hover:text-[#0D1F17] border border-[#0D1F17]/18 bg-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EDF2EC] border border-[#0D1F17]/14 self-start lg:self-auto shrink-0">
            {(
              [
                { id: 'all', label: 'All Dishes' },
                { id: 'veg', label: 'Vegetarian' },
                { id: 'nonveg', label: 'Non-Veg' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDietFilter(opt.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors cursor-pointer ${
                  dietFilter === opt.id
                    ? 'bg-white text-[#0D1F17] font-semibold shadow-xs'
                    : 'text-[#24302A] hover:text-[#0D1F17]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Menu Grid */}
      <section className="py-16 lg:py-24 bg-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="flex items-center justify-between text-xs text-[#24302A] mb-10">
            <span>Showing {filteredItems.length} selections</span>
            <span>{selectedCategory === 'All' ? 'All Categories' : selectedCategory}</span>
          </div>

          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex flex-col bg-white border border-[#0D1F17]/12 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#EDF2EC]">
                    <DishVisual imageKey={item.imageKey} name={item.name} category={item.category} />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#24302A] mb-2">
                      <div className="flex items-center gap-2">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className={`inline-block w-2.5 h-2.5 border ${
                              item.isVegetarian ? 'border-[#2D6A4F]' : 'border-[#B33A2E]'
                            } flex items-center justify-center`}
                            aria-hidden="true"
                          >
                            <span
                              className={`w-1.5 h-1.5 ${
                                item.isVegetarian ? 'bg-[#2D6A4F]' : 'bg-[#B33A2E]'
                              }`}
                            />
                          </span>
                          <span>{item.isVegetarian ? 'Vegetarian' : 'Non-Veg'}</span>
                        </span>
                      </div>
                      {item.isSignature && (
                        <span className="text-[#B85634] font-medium">Signature</span>
                      )}
                    </div>

                    <div className="flex items-baseline justify-between gap-3 mb-2.5">
                      <h2 className="font-serif text-xl text-[#0D1F17]">{item.name}</h2>
                      <span className="text-[15px] font-semibold text-[#0D1F17] tabular-nums shrink-0">
                        {formatInr(item.priceInr)}
                      </span>
                    </div>

                    <p className="text-sm text-[#24302A] leading-relaxed flex-1 mb-4">
                      {item.description}
                    </p>

                    {item.dietaryNote && (
                      <div className="text-xs text-[#324039] pt-3 border-t border-[#0D1F17]/12">
                        {item.dietaryNote}
                      </div>
                    )}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>

          {filteredItems.length === 0 && (
            <div className="text-center py-20 bg-white border border-[#0D1F17]/14 rounded-2xl">
              <p className="font-serif text-2xl text-[#0D1F17] mb-2">No dishes match this selection</p>
              <p className="text-sm text-[#24302A] mb-6">Try switching the dietary or category filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setDietFilter('all');
                }}
                className="px-6 py-2.5 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.14em] hover:bg-[#2D6A4F] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Bottom Reservation Prompt */}
          <div className="mt-20 p-10 sm:p-14 rounded-2xl bg-[#1B4332] text-[#FBF8F2] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl mb-2">Planning a tasting evening?</h2>
              <p className="text-sm text-[#D6E3DC] max-w-xl">
                Kindly note allergies or vegetarian tasting requests when reserving so Chef Clara’s kitchen can prepare accordingly.
              </p>
            </div>
            <Link
              to="/reservations"
              className="px-8 py-3.5 rounded-xl bg-[#C86D4B] text-white text-xs font-semibold tracking-[0.14em] hover:bg-[#B35B3A] transition-colors whitespace-nowrap self-start md:self-auto"
            >
              Reserve Your Table
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

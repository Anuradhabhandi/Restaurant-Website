import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/restaurant';
import { GalleryItem } from '../types';
import { PageTransition } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const CATEGORIES = ['All', 'Interior', 'Cuisine', 'Kitchen', 'Dining Experience', 'Occasions'] as const;

export function GalleryPage() {
  useDocumentMeta({
    title: 'Gallery – LUMIÈRE Modern Dining & Kitchen',
    description:
      'Explore photography of LUMIÈRE’s travertine dining room, signature dishes, open kitchen preparation, and intimate dining moments.',
    canonicalPath: '/gallery',
  });

  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleItems: GalleryItem[] =
    selectedCategory === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === selectedCategory);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, visibleItems.length]);

  const activeItem = activeIndex !== null ? visibleItems[activeIndex] : null;

  return (
    <PageTransition>
      <section className="pt-32 pb-16 lg:pt-40 lg:pb-20 bg-[#1B4332] border-b border-[#0D1F17]/18 text-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#F2C1A6] mb-4">Visual Journal</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-5">Gallery</h1>
          <p className="text-base text-[#D6E3DC] max-w-2xl leading-relaxed">
            Glimpses of our architectural dining salon, open kitchen craftsmanship, and composed seasonal plates.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#FBF8F2]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          {/* Category Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-8 mb-8 border-b border-[#0D1F17]/14">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveIndex(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs tracking-[0.12em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#1B4332] text-[#FBF8F2] font-semibold'
                    : 'bg-white text-[#24302A] border border-[#0D1F17]/18 hover:text-[#0D1F17] hover:border-[#1B4332]/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {visibleItems.map((item, idx) => (
                <motion.button
                  key={item.id}
                  layout
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35 }}
                  onClick={() => setActiveIndex(idx)}
                  className="group text-left bg-white border border-[#0D1F17]/12 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C86D4B]"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#EDF2EC] relative">
                    <img
                      src={item.imageSrc}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-[#1B4332]/0 group-hover:bg-[#1B4332]/15 transition-colors duration-300" />
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-[#B85634] font-medium mb-1">{item.category}</div>
                    <h2 className="font-serif text-lg text-[#0D1F17]">{item.title}</h2>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-[100] bg-[#1B4332]/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="absolute top-6 right-6 text-[#FBF8F2]/85 hover:text-[#F2C1A6] p-2 cursor-pointer"
            >
              <X className="w-7 h-7" strokeWidth={1.5} />
            </button>

            {visibleItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((activeIndex - 1 + visibleItems.length) % visibleItems.length);
                  }}
                  aria-label="Previous image"
                  className="absolute left-4 sm:left-8 text-[#FBF8F2]/85 hover:text-[#F2C1A6] p-2 cursor-pointer"
                >
                  <ChevronLeft className="w-8 h-8" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((activeIndex + 1) % visibleItems.length);
                  }}
                  aria-label="Next image"
                  className="absolute right-4 sm:right-8 text-[#FBF8F2]/85 hover:text-[#F2C1A6] p-2 cursor-pointer"
                >
                  <ChevronRight className="w-8 h-8" strokeWidth={1.5} />
                </button>
              </>
            )}

            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full"
            >
              <img
                src={activeItem.imageSrc}
                alt={activeItem.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[72vh] object-contain rounded-xl bg-[#153527]"
              />
              <div className="pt-4 text-[#FBF8F2] flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <span className="text-xs text-[#F2C1A6] tracking-[0.16em] mr-3">
                    {activeItem.category}
                  </span>
                  <span className="font-serif text-xl">{activeItem.title}</span>
                  <p className="text-sm text-[#D6E3DC] mt-1">{activeItem.caption}</p>
                </div>
                <span className="text-xs text-[#C6D6CD] tabular-nums shrink-0">
                  {activeIndex + 1} / {visibleItems.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

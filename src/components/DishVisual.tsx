import { useState } from 'react';
import { IMAGE_KEY_MAP } from '../data/restaurant';
import { MenuCategory } from '../types';

const CATEGORY_MOTIF: Record<MenuCategory, { tone: string; stroke: string; label: string; text: string; note: string }> = {
  Starters: { tone: 'from-[#EDF2EC] to-[#DCE7DA]', stroke: '#2D6A4F', label: '#C86D4B', text: '#1B4332', note: 'First Course' },
  'Main Course': { tone: 'from-[#1B4332] to-[#23533E]', stroke: '#E8B89E', label: '#F2C1A6', text: '#FBF8F2', note: 'Evening Entrée' },
  Pasta: { tone: 'from-[#F7EFE4] to-[#EDE0CE]', stroke: '#C86D4B', label: '#B35B3A', text: '#1B4332', note: 'Artisanal Dough' },
  Pizza: { tone: 'from-[#F5E6DC] to-[#EBD4C5]', stroke: '#B35B3A', label: '#9D4B2C', text: '#111815', note: 'Stone Oven' },
  Desserts: { tone: 'from-[#2A4D3E] to-[#1B4332]', stroke: '#F0C7B0', label: '#F0C7B0', text: '#FBF8F2', note: 'Patisserie' },
  Beverages: { tone: 'from-[#E4EFEA] to-[#D1E3DB]', stroke: '#1B4332', label: '#2D6A4F', text: '#1B4332', note: 'Cellar & Bar' },
};

export function DishVisual({
  imageKey,
  name,
  category,
  className = '',
  eager = false,
}: {
  imageKey: string;
  name: string;
  category: MenuCategory;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = IMAGE_KEY_MAP[imageKey];

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`${name} – ${category} at LUMIÈRE`}
        loading={eager ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${className}`}
      />
    );
  }

  const motif = CATEGORY_MOTIF[category];

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${motif.tone} flex flex-col items-center justify-center p-6 text-center relative overflow-hidden ${className}`}
      role="img"
      aria-label={`${name} – ${category} at LUMIÈRE`}
    >
      <svg
        viewBox="0 0 180 180"
        className="w-24 h-24 mb-2 opacity-85"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="90" cy="90" r="70" stroke={motif.stroke} strokeWidth="1" opacity="0.5" />
        <circle cx="90" cy="90" r="54" stroke={motif.stroke} strokeWidth="0.8" strokeDasharray="3 5" opacity="0.65" />
        <circle cx="90" cy="90" r="28" stroke={motif.stroke} strokeWidth="0.9" opacity="0.4" />
        <path d="M52 90h76M90 52v76" stroke={motif.stroke} strokeWidth="0.6" opacity="0.28" />
      </svg>
      <span style={{ color: motif.label }} className="text-[10px] tracking-[0.24em] font-semibold">
        {motif.note}
      </span>
      <span style={{ color: motif.text }} className="font-serif text-base mt-1.5 leading-snug max-w-[200px]">
        {name}
      </span>
    </div>
  );
}

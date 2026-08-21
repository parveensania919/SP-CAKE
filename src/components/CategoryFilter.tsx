import React from 'react';
import { CakeCategory } from '../types';
import { CATEGORIES } from '../data/seedProducts';
import { SlidersHorizontal, Sparkles, Filter, Leaf } from 'lucide-react';

interface CategoryFilterProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  egglessOnly: boolean;
  onToggleEggless: () => void;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'rating';
  onSortChange: (sort: 'featured' | 'price-asc' | 'price-desc' | 'rating') => void;
  countsByCategory: Record<string, number>;
  totalCount: number;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
  egglessOnly,
  onToggleEggless,
  sortBy,
  onSortChange,
  countsByCategory,
  totalCount,
}) => {
  return (
    <div className="space-y-4 mb-8">
      {/* Category Pills Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none no-scrollbar">
        <button
          onClick={() => onSelectCategory('All')}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-[#9C5D4B] text-white shadow-md shadow-[#9C5D4B]/20'
              : 'bg-white text-[#5E514B] hover:bg-[#F7EBE4] border border-[#F0E4DC] hover:border-[#9C5D4B]/30'
          }`}
        >
          <span>All Cakes</span>
          <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${selectedCategory === 'All' ? 'bg-[#7B4232] text-[#F7EBE4]' : 'bg-[#FAF1EB] text-[#7B4232]'}`}>
            {totalCount}
          </span>
        </button>

        {CATEGORIES.map((cat) => {
          const count = countsByCategory[cat] || 0;
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                isSelected
                  ? 'bg-[#9C5D4B] text-white shadow-md shadow-[#9C5D4B]/20'
                  : 'bg-white text-[#5E514B] hover:bg-[#F7EBE4] border border-[#F0E4DC] hover:border-[#9C5D4B]/30'
              }`}
            >
              <span>{cat}</span>
              {count > 0 && (
                <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-[#7B4232] text-[#F7EBE4]' : 'bg-[#FAF1EB] text-[#7B4232]'}`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Secondary filter & sorting bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#F0E4DC] text-xs shadow-xs">
        {/* Left: Eggless filter toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleEggless}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold border transition-all cursor-pointer ${
              egglessOnly
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-2 ring-emerald-500/20'
                : 'bg-[#FFFAF7] text-[#61524B] border-[#F0E4DC] hover:bg-[#F7EBE4]'
            }`}
          >
            <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${egglessOnly ? 'bg-emerald-600 text-white' : 'bg-stone-300 text-stone-700'}`}>
              🌱
            </div>
            <span>100% Eggless Only</span>
          </button>

          <span className="text-[#D0C0B6] text-xs hidden sm:inline">•</span>
          <span className="text-[#8C7E77] text-xs hidden sm:inline">
            Showing <strong className="text-[#332A26]">{totalCount}</strong> artisan creations
          </span>
        </div>

        {/* Right: Sort options */}
        <div className="flex items-center gap-2">
          <span className="text-[#8C7E77] text-xs flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#8C7E77]" /> Sort by:
          </span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as any)}
            className="bg-[#FFFAF7] border border-[#F0E4DC] rounded-xl px-2.5 py-1.5 text-xs text-[#332A26] font-medium focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B]"
          >
            <option value="featured">✨ Bestsellers & Featured</option>
            <option value="rating">⭐ Highest Rated</option>
            <option value="price-asc">💵 Price: Low to High</option>
            <option value="price-desc">💎 Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  );
};

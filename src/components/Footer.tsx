import React from 'react';
import { Cake, Phone, MapPin, Clock, ShieldCheck, Heart, Send } from 'lucide-react';
import { BAKERY_WHATSAPP_NUMBER } from '../context/CartContext';
import { CATEGORIES } from '../data/seedProducts';

interface FooterProps {
  onSelectCategory: (cat: string) => void;
  onOpenCustomCake: () => void;
  onOpenTracking?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onOpenCustomCake,
  onOpenTracking,
}) => {
  const handleTrackingClick = () => {
    if (onOpenTracking) {
      onOpenTracking();
    } else {
      const elem = document.getElementById('order-tracking-section');
      if (elem) {
        elem.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };
  return (
    <footer className="bg-[#231C19] text-[#C4B0A4] pt-16 pb-12 border-t border-[#3D312C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-[#3D312C]">
          
          {/* Col 1: Brand & WhatsApp Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#9C5D4B] text-white flex items-center justify-center font-bold">
                <Cake className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif-display text-2xl font-bold tracking-tight text-white">
                  SP
                </span>
                <div className="text-[10px] tracking-widest uppercase font-semibold text-[#E8A593]">
                  Artisan Cake Studio
                </div>
              </div>
            </div>

            <p className="text-xs text-[#A6978E] leading-relaxed max-w-sm">
              Artisan handcrafted celebration cakes, photo cakes, and custom wedding tier creations. Freshly baked daily with pure Belgian chocolate, fresh seasonal fruits, and 100% eggless options.
            </p>

            <div className="p-4 rounded-2xl bg-[#2C2320] border border-[#3D312C] space-y-2 text-xs">
              <div className="text-[#E8A593] font-bold flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5" />
                <span>Instant WhatsApp Order Line:</span>
              </div>
              <a
                href={`https://wa.me/91${BAKERY_WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noreferrer"
                className="text-base font-bold text-white hover:text-[#F0DDD2] flex items-center gap-1.5 transition-colors"
              >
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>+91 {BAKERY_WHATSAPP_NUMBER}</span>
              </a>
              <p className="text-[11px] text-[#A6978E]">
                Operating 8:00 AM – 11:30 PM (All 7 Days)
              </p>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="font-serif-display text-sm font-bold text-white uppercase tracking-wider">
              Cake Categories
            </h4>
            <ul className="space-y-1.5 text-xs text-[#A6978E]">
              {CATEGORIES.slice(0, 5).map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => {
                      onSelectCategory(cat);
                      window.scrollTo({ top: 400, behavior: 'smooth' });
                    }}
                    className="hover:text-[#F0DDD2] transition-colors text-left cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: More Categories */}
          <div className="space-y-3">
            <h4 className="font-serif-display text-sm font-bold text-white uppercase tracking-wider">
              Speciality
            </h4>
            <ul className="space-y-1.5 text-xs text-[#A6978E]">
              {CATEGORIES.slice(5).map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => {
                      onSelectCategory(cat);
                      window.scrollTo({ top: 400, behavior: 'smooth' });
                    }}
                    className="hover:text-[#F0DDD2] transition-colors text-left cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={handleTrackingClick}
                  className="hover:text-[#F0DDD2] text-[#E8A593] font-semibold transition-colors text-left cursor-pointer flex items-center gap-1.5"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Track Live Order 📍</span>
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenCustomCake}
                  className="text-[#E8A593] font-semibold hover:underline cursor-pointer"
                >
                  Custom Cake Studio ✨
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Trust & Quality */}
          <div className="space-y-3">
            <h4 className="font-serif-display text-sm font-bold text-white uppercase tracking-wider">
              Pastry Standards
            </h4>
            <ul className="space-y-2 text-xs text-[#A6978E]">
              <li className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold">🌱</span>
                <span>100% Pure Veg (Eggless) Certified</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#E8A593]" />
                <span>Same-day 3-hour express baking</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>Zero artificial chemical preservatives</span>
              </li>
              <li className="flex items-center gap-2">
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                <span>High-definition edible sugar printing</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7A6B64]">
          <div>
            © {new Date().getFullYear()} SP Cake Studio. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <span>WhatsApp Order Dispatch: <strong className="text-[#C4B0A4]">+91 {BAKERY_WHATSAPP_NUMBER}</strong></span>
            <span>•</span>
            <span>Live Firestore Database</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

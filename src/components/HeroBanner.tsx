import React from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  ShoppingBag,
  Palette,
  Upload,
  Clock,
  ShieldCheck,
  Award,
  Heart,
  ChevronRight
} from 'lucide-react';
import { BAKERY_WHATSAPP_NUMBER } from '../context/CartContext';

interface HeroBannerProps {
  onOrderNow: () => void;
  onCustomizeCake: () => void;
  onUploadDesign: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onOrderNow,
  onCustomizeCake,
  onUploadDesign,
}) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF1EB]/60 via-[#FFFAF7] to-[#FAF1EB]/40 border-b border-[#F0E4DC] py-10 sm:py-16">
      {/* Decorative ambient pastry shapes */}
      <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-[#9C5D4B]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-80 h-80 bg-[#E8A593]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Heading & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5E6DD] text-[#7B4232] border border-[#E8D4C8] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#9C5D4B] animate-spin" style={{ animationDuration: '6s' }} />
              <span>Artisan Pastry Studio • Instant WhatsApp Dispatch</span>
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#332A26] leading-[1.1]">
              Crafting Sweet Memories,{' '}
              <span className="italic font-normal text-[#9C5D4B] underline decoration-[#E8A593]/80 decoration-wavy decoration-1 underline-offset-8">
                Slice by Slice.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#61524B] max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Order gourmet birthday, anniversary, and bespoke wedding cakes baked with pure Belgian chocolate, fresh fruits, and 100% vegetarian eggless options. Upload your reference photo or let our AI visualize your dream cake.
            </p>

            {/* Core Action Buttons: Order Now, Customize Cake, Upload Your Design */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                onClick={onOrderNow}
                id="hero-order-now-btn"
                className="px-6 py-3.5 rounded-full bg-[#332A26] hover:bg-[#9C5D4B] text-white text-sm font-bold shadow-lg shadow-[#332A26]/15 hover:shadow-xl transition-all flex items-center gap-2.5 group cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#F0DDD2]" />
                <span>Order Now</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={onCustomizeCake}
                id="hero-customize-cake-btn"
                className="px-6 py-3.5 rounded-full bg-[#9C5D4B] hover:bg-[#854C3C] text-white text-sm font-bold shadow-md shadow-[#9C5D4B]/20 hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <Palette className="w-4 h-4" />
                <span>Customize Cake</span>
              </button>

              <button
                onClick={onUploadDesign}
                id="hero-upload-design-btn"
                className="px-5 py-3.5 rounded-full bg-white hover:bg-[#FBF4F0] text-[#332A26] border border-[#F0E4DC] hover:border-[#9C5D4B]/40 text-sm font-semibold shadow-xs transition-all flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#9C5D4B]" />
                <span>Upload Your Design</span>
              </button>
            </div>

            {/* Value Props Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#F0E4DC] text-xs text-[#61524B]">
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  🌱
                </div>
                <div className="text-left font-medium">
                  <div className="text-[#332A26] font-bold">100% Eggless</div>
                  <div className="text-[11px] text-[#8C7E77]">Pure Veg Available</div>
                </div>
              </div>

              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <div className="w-7 h-7 rounded-full bg-[#F5E6DD] text-[#7B4232] flex items-center justify-center font-bold">
                  <Clock className="w-3.5 h-3.5 text-[#9C5D4B]" />
                </div>
                <div className="text-left font-medium">
                  <div className="text-[#332A26] font-bold">3-Hour Delivery</div>
                  <div className="text-[11px] text-[#8C7E77]">Same Day Express</div>
                </div>
              </div>

              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <div className="w-7 h-7 rounded-full bg-[#FCEBE7] text-[#9C5D4B] flex items-center justify-center font-bold">
                  <Award className="w-3.5 h-3.5 text-[#9C5D4B]" />
                </div>
                <div className="text-left font-medium">
                  <div className="text-[#332A26] font-bold">Master Pastry</div>
                  <div className="text-[11px] text-[#8C7E77]">Premium Ingredients</div>
                </div>
              </div>

              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <div className="w-7 h-7 rounded-full bg-[#EBF2FC] text-[#2C5282] flex items-center justify-center font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2B6CB0]" />
                </div>
                <div className="text-left font-medium">
                  <div className="text-[#332A26] font-bold">WhatsApp Sync</div>
                  <div className="text-[11px] text-[#8C7E77]">+{BAKERY_WHATSAPP_NUMBER}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Showcase Bento Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Main Cake Featured Card */}
              <div className="rounded-3xl overflow-hidden bg-white p-3 shadow-2xl shadow-[#332A26]/10 border border-[#F0E4DC] relative group">
                <div className="relative h-80 sm:h-96 rounded-2xl overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=900&q=80"
                    alt="Artisan Wedding & Celebration Cake"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#231C19]/85 via-transparent to-transparent" />
                  
                  {/* Floating tags */}
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-[#332A26] shadow-md flex items-center gap-1.5 border border-[#F0E4DC]">
                    <Sparkles className="w-3.5 h-3.5 text-[#9C5D4B]" />
                    <span>Chef's Signature of the Week</span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="text-xs uppercase tracking-wider text-[#F0DDD2] font-bold">Bespoke Artisan</div>
                    <div className="font-serif-display text-2xl font-bold">Royale Botanical & Gold Leaf Tier</div>
                    <div className="flex items-center justify-between mt-1 text-xs text-[#EADBD2]">
                      <span>Belgian Ganache • Fresh Berries</span>
                      <span className="text-[#F5E6DD] font-bold text-sm">Starts ₹1,100</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Mini Badges */}
              <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl p-3 shadow-xl border border-[#F0E4DC] hidden sm:flex items-center gap-3 animate-bounce" style={{ animationDuration: '4s' }}>
                <div className="w-10 h-10 rounded-xl bg-[#F5E6DD] text-[#7B4232] flex items-center justify-center font-bold">
                  📸
                </div>
                <div className="text-left text-xs">
                  <div className="font-bold text-[#332A26]">Custom Photo Cakes</div>
                  <div className="text-[#8C7E77] text-[11px]">Upload high-res photos</div>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 bg-white rounded-2xl p-3 shadow-xl border border-[#F0E4DC] hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FCEBE7] text-[#9C5D4B] flex items-center justify-center font-bold">
                  <Heart className="w-5 h-5 fill-[#9C5D4B] text-[#9C5D4B]" />
                </div>
                <div className="text-left text-xs">
                  <div className="font-bold text-[#332A26]">4.9 / 5.0 Star Rating</div>
                  <div className="text-[#8C7E77] text-[11px]">2,500+ happy celebrations</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

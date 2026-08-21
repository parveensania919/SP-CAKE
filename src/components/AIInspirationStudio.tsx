import React, { useState } from 'react';
import { Sparkles, Wand2, Calculator, Heart, Coffee, ChevronRight, Check } from 'lucide-react';
import { getAIInscriptions } from '../services/geminiService';

interface AIInspirationStudioProps {
  onOpenCustomCake: () => void;
}

export const AIInspirationStudio: React.FC<AIInspirationStudioProps> = ({
  onOpenCustomCake,
}) => {
  const [occasion, setOccasion] = useState('Birthday');
  const [recipient, setRecipient] = useState('Best Friend');
  const [inscriptions, setInscriptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Size calculator state
  const [guestCount, setGuestCount] = useState<number>(20);

  const calculateWeight = (guests: number) => {
    if (guests <= 6) return '0.5 kg (Serves 4-6)';
    if (guests <= 10) return '1.0 kg (Serves 8-10)';
    if (guests <= 15) return '1.5 kg (Serves 12-15)';
    if (guests <= 22) return '2.0 kg (Serves 18-22)';
    if (guests <= 35) return '3.0 kg (2-Tier Recommended)';
    return '4.0 kg - 5.0 kg (3-Tier Architectural)';
  };

  const handleGenerateInscriptions = async () => {
    setLoading(true);
    try {
      const results = await getAIInscriptions({
        occasion,
        recipient,
      });
      setInscriptions(results);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <section className="py-12 bg-gradient-to-br from-[#231C19] via-[#332A26] to-[#231C19] text-white rounded-3xl my-12 overflow-hidden shadow-2xl relative border border-[#5E483E]">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#9C5D4B]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#E8A593]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#9C5D4B]/20 text-[#F0DDD2] border border-[#9C5D4B]/40 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#E8A593]" />
            <span>AI Pastry Concierge • Powered by Gemini 3.7</span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-bold tracking-tight">
            Design Your Celebration Masterpiece
          </h2>
          <p className="text-[#D4C0B4] text-xs sm:text-sm leading-relaxed">
            Need the perfect message or sizing advice? Let our culinary AI assist your custom cake order in real-time.
          </p>
        </div>

        {/* Dual Bento Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Card 1: AI Inscription Writer */}
          <div className="lg:col-span-7 bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#9C5D4B] text-white flex items-center justify-center font-bold">
                    ✍️
                  </div>
                  <div>
                    <h3 className="font-serif-display text-lg font-bold text-white">
                      AI Cake Message Inscription Generator
                    </h3>
                    <div className="text-[11px] text-[#C4B0A4]">Generate creative, heartfelt cake messages</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#EADBD2] uppercase">Occasion</label>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]"
                  >
                    <option value="Birthday" className="text-[#332A26]">Birthday Celebration</option>
                    <option value="Anniversary" className="text-[#332A26]">Wedding Anniversary</option>
                    <option value="Graduation & Success" className="text-[#332A26]">Graduation / New Job</option>
                    <option value="Baby Shower" className="text-[#332A26]">Baby Shower</option>
                    <option value="Apology & Love" className="text-[#332A26]">I Love You / Romantic</option>
                    <option value="Retirement" className="text-[#332A26]">Retirement / Farewell</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#EADBD2] uppercase">Recipient</label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="e.g. Soulmate, Mom, Brother, Boss"
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-xs text-white placeholder:text-[#A6978E] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerateInscriptions}
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#9C5D4B] hover:bg-[#854C3C] text-white font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#9C5D4B]/20"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{loading ? 'Crafting Inscriptions...' : 'Generate 5 Custom Inscriptions'}</span>
              </button>

              {/* Suggestions */}
              {inscriptions.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <div className="text-[11px] font-bold text-[#E8A593]">Generated Inscriptions (Click to Copy):</div>
                  <div className="space-y-1.5">
                    {inscriptions.map((text, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleCopy(text, idx)}
                        className="p-2.5 bg-white/10 hover:bg-white/15 rounded-xl border border-white/10 flex items-center justify-between text-xs cursor-pointer transition-colors"
                      >
                        <span className="font-serif-display italic text-[#F5EAE4]">"{text}"</span>
                        <span className="text-[10px] font-bold text-[#E8A593] ml-2">
                          {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : 'Copy'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Interactive Cake Sizing Calculator */}
          <div className="lg:col-span-5 bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#9C5D4B] text-white flex items-center justify-center font-bold">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif-display text-lg font-bold text-white">
                    Cake Portion & Weight Guide
                  </h3>
                  <div className="text-[11px] text-[#C4B0A4]">Calculate exact size for your party</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#D4C0B4]">Number of Guests / Servings:</span>
                  <span className="font-bold text-[#E8A593] text-sm">{guestCount} Guests</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={60}
                  step={2}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full accent-[#9C5D4B] cursor-pointer"
                />
              </div>

              <div className="p-4 bg-[#9C5D4B]/15 border border-[#9C5D4B]/30 rounded-2xl space-y-2 text-xs">
                <div className="text-[#C4B0A4]">Recommended Size:</div>
                <div className="text-lg font-bold text-[#F5E6DD]">
                  {calculateWeight(guestCount)}
                </div>
                <div className="text-[11px] text-[#D4C0B4] leading-relaxed">
                  💡 Chef Tip: Standard bakery portions assume 100g-120g of dense cake per adult guest. For wedding or cocktail receptions, 1.5 kg - 2 kg gives generous slices.
                </div>
              </div>
            </div>

            <button
              onClick={onOpenCustomCake}
              className="w-full py-3 rounded-full bg-[#FFFAF7] hover:bg-white text-[#332A26] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
            >
              <span>Launch Custom Cake Studio</span>
              <ChevronRight className="w-4 h-4 text-[#9C5D4B]" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};

import React, { useState, useRef } from 'react';
import { useCart, BAKERY_WHATSAPP_NUMBER } from '../context/CartContext';
import { generateCakeConcept, analyzeUploadedCakeImage, getAIInscriptions } from '../services/geminiService';
import { AIAnalysisResult } from '../types';
import {
  X,
  Sparkles,
  Upload,
  Camera,
  Trash2,
  Calendar,
  Clock,
  Palette,
  Check,
  AlertCircle,
  HelpCircle,
  ShoppingBag,
  Send,
  Wand2,
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';

interface CustomCakeOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout?: () => void;
}

export const CustomCakeOrderModal: React.FC<CustomCakeOrderModalProps> = ({
  isOpen,
  onClose,
  onProceedToCheckout,
}) => {
  const { addItem } = useCart();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [selectedSize, setSelectedSize] = useState<string>('1.0 kg (Serves 8-10)');
  const [selectedFlavour, setSelectedFlavour] = useState<string>('Belgian Chocolate Truffle');
  const [selectedShape, setSelectedShape] = useState<string>('Round');
  const [selectedColorTheme, setSelectedColorTheme] = useState<string>('Pastel Rose & Gold');
  const [isEggless, setIsEggless] = useState<boolean>(true);
  const [cakeMessage, setCakeMessage] = useState<string>('');
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [deliveryDate, setDeliveryDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [preferredDeliveryTime, setPreferredDeliveryTime] = useState<string>('Afternoon (1:00 PM - 5:00 PM)');
  const [quantity, setQuantity] = useState<number>(1);

  // AI Concept Visualizer State (gemini-3-pro-image-preview with 1K/2K/4K)
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [aiResolution, setAiResolution] = useState<'1K' | '2K' | '4K'>('1K');
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiGeneratedConcept, setAiGeneratedConcept] = useState<string | null>(null);

  // AI Analysis of Uploaded Photo
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState<boolean>(false);
  const [photoAnalysis, setPhotoAnalysis] = useState<AIAnalysisResult | null>(null);

  // AI Inscription Assistant
  const [aiInscriptions, setAiInscriptions] = useState<string[]>([]);
  const [loadingInscriptions, setLoadingInscriptions] = useState<boolean>(false);

  // Notification Toast
  const [addedToast, setAddedToast] = useState<boolean>(false);

  if (!isOpen) return null;

  // Price Calculation for Custom Cake
  const calculateCustomPrice = () => {
    let basePrice = 1100; // Base custom cake price per kg

    let weightMultiplier = 1.0;
    if (selectedSize.includes('0.5 kg')) weightMultiplier = 0.65;
    else if (selectedSize.includes('1.0 kg') || selectedSize.includes('1 kg')) weightMultiplier = 1.0;
    else if (selectedSize.includes('1.5 kg')) weightMultiplier = 1.5;
    else if (selectedSize.includes('2.0 kg') || selectedSize.includes('2 kg')) weightMultiplier = 2.0;
    else if (selectedSize.includes('3.0 kg') || selectedSize.includes('3 kg')) weightMultiplier = 2.9;
    else if (selectedSize.includes('4.0 kg')) weightMultiplier = 3.8;
    else if (selectedSize.includes('5.0 kg')) weightMultiplier = 4.7;

    let shapeCost = 0;
    if (selectedShape === 'Tiered' || selectedShape === 'Novelty / 3D') shapeCost = 350;
    else if (selectedShape === 'Heart' || selectedShape === 'Hexagon') shapeCost = 100;

    const unitPrice = Math.round(basePrice * weightMultiplier + shapeCost);
    return {
      unitPrice,
      totalPrice: unitPrice * quantity,
    };
  };

  const { unitPrice, totalPrice } = calculateCustomPrice();

  // Handle Original Image Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newImages: string[] = [];

    for (const file of Array.from(files) as File[]) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target?.result as string);
        reader.readAsDataURL(file);
      });
      newImages.push(dataUrl);
    }

    setReferenceImages((prev) => [...prev, ...newImages]);
    if (fileInputRef.current) fileInputRef.current.value = '';

    // Trigger AI Analysis on the first newly uploaded image
    if (newImages.length > 0) {
      triggerPhotoAnalysis(newImages[0]);
    }
  };

  const removeReferenceImage = (index: number) => {
    setReferenceImages((prev) => prev.filter((_, i) => i !== index));
    if (referenceImages.length <= 1) {
      setPhotoAnalysis(null);
    }
  };

  // AI Photo Analysis (Style, Shape, Theme, Flavor suggestions)
  const triggerPhotoAnalysis = async (imageDataUrl: string) => {
    setIsAnalyzingPhoto(true);
    try {
      const result = await analyzeUploadedCakeImage(imageDataUrl);
      setPhotoAnalysis(result);
      if (result.suggestedShape) {
        if (['Round', 'Heart', 'Square', 'Tiered', 'Hexagon'].includes(result.suggestedShape)) {
          setSelectedShape(result.suggestedShape);
        }
      }
      if (result.recommendedFlavours && result.recommendedFlavours.length > 0) {
        setSelectedFlavour(result.recommendedFlavours[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzingPhoto(false);
    }
  };

  // Generate Dream Cake Concept using gemini-3-pro-image-preview
  const handleGenerateAiConcept = async () => {
    if (!aiPrompt.trim()) return;
    setIsGeneratingAi(true);
    try {
      const result = await generateCakeConcept({
        prompt: aiPrompt,
        imageSize: aiResolution, // 1K, 2K, or 4K
        shape: selectedShape,
        flavour: selectedFlavour,
        theme: selectedColorTheme,
      });

      if (result.imageUrl) {
        setAiGeneratedConcept(result.imageUrl);
        setReferenceImages((prev) => [result.imageUrl, ...prev]);
      }
    } catch (err: any) {
      alert(err.message || 'AI Generation failed. Please try again.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Fetch AI Inscription Ideas
  const handleGetInscriptions = async () => {
    setLoadingInscriptions(true);
    try {
      const suggestions = await getAIInscriptions({
        occasion: selectedColorTheme || 'Custom Celebration',
        theme: specialInstructions || selectedFlavour,
      });
      setAiInscriptions(suggestions);
    } finally {
      setLoadingInscriptions(false);
    }
  };

  // Add to Cart
  const handleAddCustomCakeToCart = () => {
    const allImages = [...referenceImages];
    if (aiGeneratedConcept && !allImages.includes(aiGeneratedConcept)) {
      allImages.unshift(aiGeneratedConcept);
    }

    addItem({
      productId: 'custom-cake-bespoke',
      productName: `Custom Bespoke Cake (${selectedShape})`,
      imageUrl:
        allImages[0] ||
        'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=800&q=80',
      size: selectedSize,
      flavour: selectedFlavour,
      isEggless,
      quantity,
      unitPrice,
      cakeMessage: cakeMessage.trim(),
      specialInstructions: specialInstructions.trim(),
      uploadedImages: allImages,
      shape: selectedShape,
      colorTheme: selectedColorTheme,
      isCustomCake: true,
      customDesignReference: aiPrompt || 'Custom reference photo provided',
    });

    setAddedToast(true);
    setTimeout(() => {
      setAddedToast(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#231C19]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-[#FFFAF7] w-full max-w-5xl rounded-3xl shadow-2xl border border-[#F0E4DC] overflow-hidden relative max-h-[94vh] flex flex-col text-[#332A26]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#3D312C] flex items-center justify-between bg-gradient-to-r from-[#231C19] via-[#332A26] to-[#3D312C] text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#9C5D4B] text-white flex items-center justify-center font-bold shadow-md">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-display text-xl sm:text-2xl font-bold tracking-tight">
                Custom Cake Design Studio
              </h2>
              <p className="text-[#F0DDD2] text-xs">
                Upload your reference photo or generate a concept with AI (1K, 2K, 4K)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice Bar */}
        <div className="bg-[#FAF1EB] border-b border-[#F0E4DC] px-6 py-2.5 flex items-center gap-2 text-xs text-[#7B4232] font-medium">
          <Info className="w-4 h-4 text-[#9C5D4B] shrink-0" />
          <span>
            <strong>Artisan Notice:</strong> Uploaded images are used as a bespoke decorative guide. Our pastry chefs handcraft every detail to match your palette.
          </span>
        </div>

        {/* Scrollable Form Body */}
        <div className="overflow-y-auto p-6 space-y-8 flex-1">
          
          {/* STEP 1: Design Visualizer & Original Photo Upload */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-xl font-bold text-[#332A26] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#9C5D4B] text-white text-xs flex items-center justify-center font-sans font-bold">1</span>
                <span>Upload Design Image or Visualize with AI</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Option: Upload original reference photo */}
              <div className="lg:col-span-6 space-y-3">
                <div className="text-xs font-bold text-[#61524B] uppercase tracking-wide flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-[#9C5D4B]" />
                  <span>Upload Original Photos from Device</span>
                </div>

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#E8D4C8] hover:border-[#9C5D4B] bg-[#FAF1EB]/50 hover:bg-[#FAF1EB] p-6 rounded-2xl text-center cursor-pointer transition-all group"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-[#F5E6DD] text-[#9C5D4B] flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div className="text-sm font-bold text-[#332A26]">
                      Click or drop reference image here
                    </div>
                    <p className="text-xs text-[#8C7E77]">
                      Uncompressed original quality • Multi-image support (front, side, toppers)
                    </p>
                  </div>
                </div>

                {/* Uploaded photos list & AI Analysis Preview */}
                {referenceImages.length > 0 && (
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-[#61524B]">
                      Attached Reference Photos ({referenceImages.length}):
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {referenceImages.map((img, index) => (
                        <div key={index} className="relative rounded-xl overflow-hidden border border-[#F0E4DC] aspect-square group bg-[#FAF1EB]">
                          <img src={img} alt={`Ref ${index + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeReferenceImage(index)}
                            title="Remove image"
                            className="absolute top-1 right-1 bg-rose-600 hover:bg-rose-700 text-white p-1 rounded-full shadow-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Photo AI Analysis Card */}
                {isAnalyzingPhoto && (
                  <div className="p-4 rounded-2xl bg-[#FAF1EB] border border-[#F0E4DC] text-xs text-[#61524B] flex items-center gap-3 animate-pulse">
                    <Sparkles className="w-4 h-4 text-[#9C5D4B] animate-spin" />
                    <span>AI Pastry Chef is analyzing your design elements & color palette...</span>
                  </div>
                )}

                {photoAnalysis && !isAnalyzingPhoto && (
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold text-emerald-950">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                        <span>AI Design Analysis</span>
                      </span>
                      <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full font-bold">
                        {photoAnalysis.detectedTheme || 'Artisan Cake'}
                      </span>
                    </div>

                    {photoAnalysis.colorPalette && photoAnalysis.colorPalette.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-stone-600 text-[11px] font-medium">Palette:</span>
                        <div className="flex gap-1">
                          {photoAnalysis.colorPalette.map((color, i) => (
                            <span
                              key={i}
                              className="w-4 h-4 rounded-full border border-stone-300 shadow-xs"
                              style={{ backgroundColor: color }}
                              title={color}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {photoAnalysis.bakeryNotes && (
                      <p className="text-emerald-900 text-[11px] leading-relaxed">
                        {photoAnalysis.bakeryNotes}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Right Option: Generate with AI (model: gemini-3-pro-image-preview with 1K, 2K, 4K) */}
              <div className="lg:col-span-6 space-y-3 bg-[#FAF1EB]/60 p-4 sm:p-5 rounded-2xl border border-[#F0E4DC]">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[#332A26] uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#9C5D4B]" />
                    <span>AI Cake Concept Artist</span>
                  </div>
                  <span className="text-[10px] font-bold bg-[#F5E6DD] text-[#7B4232] px-2 py-0.5 rounded-full border border-[#E8D4C8]">
                    gemini-3-pro-image-preview
                  </span>
                </div>

                <p className="text-[11px] text-[#61524B]">
                  Don't have a photo? Describe your dream theme and generate an ultra-realistic 1K, 2K, or 4K bakery preview.
                </p>

                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  rows={2}
                  placeholder="e.g. 2-tier enchanted galaxy cake with edible gold foil stars and lavender isomalt crystals..."
                  className="w-full px-3 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B]"
                />

                {/* Resolution selector (1K, 2K, 4K affordance) */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#61524B]">Resolution:</span>
                    <div className="flex bg-white rounded-lg border border-[#F0E4DC] p-0.5 text-[10px] font-bold">
                      {(['1K', '2K', '4K'] as const).map((res) => (
                        <button
                          key={res}
                          type="button"
                          onClick={() => setAiResolution(res)}
                          className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                            aiResolution === res
                              ? 'bg-[#9C5D4B] text-white'
                              : 'text-[#61524B] hover:text-[#332A26]'
                          }`}
                        >
                          {res}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateAiConcept}
                    disabled={isGeneratingAi || !aiPrompt.trim()}
                    className="px-4 py-2 rounded-xl bg-[#9C5D4B] hover:bg-[#7B4232] disabled:opacity-50 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>{isGeneratingAi ? 'Rendering...' : `Generate ${aiResolution} Concept`}</span>
                  </button>
                </div>

                {/* Generated AI Concept Preview */}
                {aiGeneratedConcept && (
                  <div className="relative rounded-2xl overflow-hidden border border-[#9C5D4B]/40 aspect-video group mt-2 shadow-sm">
                    <img src={aiGeneratedConcept} alt="AI Cake Design" className="w-full h-full object-cover" />
                    <div className="absolute bottom-2 left-2 bg-[#231C19]/85 text-white text-[10px] px-2 py-0.5 rounded font-bold">
                      Generated at {aiResolution} Resolution
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* STEP 2: Cake Specifications */}
          <div className="space-y-5 pt-4 border-t border-[#F0E4DC]">
            <h3 className="font-serif-display text-xl font-bold text-[#332A26] flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#9C5D4B] text-white text-xs flex items-center justify-center font-sans font-bold">2</span>
              <span>Cake Specifications & Gourmet Flavour</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              
              {/* Size / Weight */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                  Size / Weight
                </label>
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 text-[#332A26]"
                >
                  <option value="0.5 kg (Serves 4-6)">0.5 kg (Serves 4-6)</option>
                  <option value="1.0 kg (Serves 8-10)">1.0 kg (Serves 8-10) — Recommended</option>
                  <option value="1.5 kg (Serves 12-15)">1.5 kg (Serves 12-15)</option>
                  <option value="2.0 kg (Serves 16-20)">2.0 kg (Serves 16-20)</option>
                  <option value="3.0 kg (Serves 25-30)">3.0 kg (Serves 25-30)</option>
                  <option value="4.0 kg (Serves 35-40)">4.0 kg (Serves 35-40)</option>
                  <option value="5.0 kg (Serves 45-50)">5.0 kg (Serves 45-50)</option>
                </select>
              </div>

              {/* Flavour */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                  Gourmet Flavour
                </label>
                <select
                  value={selectedFlavour}
                  onChange={(e) => setSelectedFlavour(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 text-[#332A26]"
                >
                  <option value="Belgian Chocolate Truffle">🍫 Belgian Chocolate Truffle</option>
                  <option value="Red Velvet Cream Cheese">❤️ Red Velvet Cream Cheese</option>
                  <option value="Vanilla Bean & Mixed Berry">🍓 Madagascar Vanilla Bean & Berry</option>
                  <option value="Ferrero Rocher Hazelnut">🌰 Ferrero Hazelnut Crunch</option>
                  <option value="Lotus Biscoff Caramel">🍪 Lotus Biscoff Speculoos</option>
                  <option value="Black Forest Kirsch">🍒 Black Forest Supreme</option>
                  <option value="Butterscotch Praline">🍯 Butterscotch Praline</option>
                  <option value="Mango Passionfruit Alphonso">🥭 Mango Passionfruit</option>
                  <option value="Pistachio Rose Royal">🌸 Pistachio Saffron & Rose</option>
                </select>
              </div>

              {/* Shape */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                  Cake Shape
                </label>
                <select
                  value={selectedShape}
                  onChange={(e) => setSelectedShape(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 text-[#332A26]"
                >
                  <option value="Round">Round (Classic)</option>
                  <option value="Heart">Heart Shape</option>
                  <option value="Square">Square</option>
                  <option value="Tiered">Multi-Tiered Architectural</option>
                  <option value="Hexagon">Hexagon Geometric</option>
                  <option value="Novelty / 3D">Novelty / 3D Sculpted</option>
                </select>
              </div>

              {/* Color / Theme */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                  Color / Aesthetic Theme
                </label>
                <input
                  type="text"
                  value={selectedColorTheme}
                  onChange={(e) => setSelectedColorTheme(e.target.value)}
                  placeholder="e.g. Pastel Rose & 24k Gold, Lavender Midnight, Tropical Boho..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 text-[#332A26]"
                />
              </div>

              {/* Dietary Egg / Eggless */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                  Dietary Choice
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEggless(true)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      isEggless
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-500'
                        : 'bg-white text-[#61524B] border-[#F0E4DC]'
                    }`}
                  >
                    🌱 100% Eggless
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEggless(false)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      !isEggless
                        ? 'bg-[#FDF6F2] text-[#7B4232] border-[#9C5D4B]'
                        : 'bg-white text-[#61524B] border-[#F0E4DC]'
                    }`}
                  >
                    🥚 With Egg
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* STEP 3: Inscription & Delivery Schedule */}
          <div className="space-y-5 pt-4 border-t border-[#F0E4DC]">
            <h3 className="font-serif-display text-xl font-bold text-[#332A26] flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#9C5D4B] text-white text-xs flex items-center justify-center font-sans font-bold">3</span>
              <span>Inscription & Preferred Delivery Slot</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              
              {/* Message on Cake */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                    Cake Inscription / Name
                  </label>
                  <button
                    type="button"
                    onClick={handleGetInscriptions}
                    disabled={loadingInscriptions}
                    className="text-[11px] font-bold text-[#9C5D4B] hover:text-[#7B4232] flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-[#9C5D4B]" />
                    {loadingInscriptions ? 'Generating...' : 'AI Suggestions ✨'}
                  </button>
                </div>

                <input
                  type="text"
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  placeholder="e.g. Happy 1st Anniversary Emily & Noah 💕"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 text-[#332A26]"
                />

                {aiInscriptions.length > 0 && (
                  <div className="p-2.5 bg-[#FAF1EB] border border-[#F0E4DC] rounded-xl space-y-1 text-xs">
                    <div className="text-[10px] font-bold text-[#7B4232]">Click to apply message:</div>
                    <div className="flex flex-wrap gap-1">
                      {aiInscriptions.map((msg, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setCakeMessage(msg)}
                          className="text-[10px] bg-white text-[#332A26] px-2 py-1 rounded border border-[#F0E4DC] hover:bg-[#F5EAE4] cursor-pointer"
                        >
                          "{msg}"
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Delivery Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#8C7E77]" /> Date
                  </label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs focus:outline-none font-medium text-[#332A26]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#8C7E77]" /> Slot
                  </label>
                  <select
                    value={preferredDeliveryTime}
                    onChange={(e) => setPreferredDeliveryTime(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs font-medium focus:outline-none text-[#332A26]"
                  >
                    <option value="Morning (9:00 AM - 1:00 PM)">Morning (9 AM - 1 PM)</option>
                    <option value="Afternoon (1:00 PM - 5:00 PM)">Afternoon (1 PM - 5 PM)</option>
                    <option value="Evening (5:00 PM - 9:00 PM)">Evening (5 PM - 9 PM)</option>
                    <option value="Midnight Delivery (11:30 PM - 12:15 AM)">Midnight Special</option>
                  </select>
                </div>
              </div>

              {/* Special Instructions */}
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                  Special Design Notes & Custom Details
                </label>
                <textarea
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  rows={2}
                  placeholder="Detail any specifics: e.g. gold acrylic topper with number 30, lighter frosting on outer layer, gluten sensitivity..."
                  className="w-full px-3.5 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 text-[#332A26]"
                />
              </div>

            </div>
          </div>

        </div>

        {/* Footer Order Summary & WhatsApp Action */}
        <div className="p-4 sm:p-6 border-t border-[#F0E4DC] bg-white/90 shrink-0 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] text-[#8C7E77] font-medium">Estimated Custom Order Price</div>
            <div className="text-xl sm:text-2xl font-bold text-[#332A26] flex items-baseline gap-2">
              <span>₹{totalPrice.toLocaleString('en-IN')}</span>
              <span className="text-xs text-[#8C7E77] font-normal">
                ({selectedSize.split('(')[0].trim()}, {selectedShape})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleAddCustomCakeToCart}
              disabled={addedToast}
              className={`px-6 py-3.5 rounded-full font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer ${
                addedToast
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#332A26] hover:bg-[#9C5D4B] text-white shadow-[#332A26]/10'
              }`}
            >
              {addedToast ? (
                <>
                  <Check className="w-4 h-4" /> Added Custom Cake to Cart!
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-[#F0DDD2]" /> Add to Cart (₹{totalPrice.toLocaleString('en-IN')})
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

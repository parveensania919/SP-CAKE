import React, { useState, useRef, useEffect } from 'react';
import { CakeProduct, CartItem } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getAIInscriptions } from '../services/geminiService';
import {
  X,
  Plus,
  Minus,
  Sparkles,
  Upload,
  Trash2,
  Camera,
  Check,
  Info,
  Edit3,
  Heart,
  ShoppingBag,
  ShieldCheck
} from 'lucide-react';

interface ProductDetailModalProps {
  product: CakeProduct | null;
  onClose: () => void;
  onOpenAdminEdit?: (product: CakeProduct) => void;
  initialUploadPhoto?: boolean;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onOpenAdminEdit,
  initialUploadPhoto = false,
}) => {
  const { addItem } = useCart();
  const { isAdmin } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State
  const [selectedSize, setSelectedSize] = useState<string>('0.5 kg (Serves 4-6)');
  const [selectedFlavour, setSelectedFlavour] = useState<string>('Vanilla Truffle');
  const [isEggless, setIsEggless] = useState<boolean>(true);
  const [selectedShape, setSelectedShape] = useState<string>('Round');
  const [cakeMessage, setCakeMessage] = useState<string>('');
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [addedToast, setAddedToast] = useState<boolean>(false);

  // Synchronize state whenever a product is selected
  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || '0.5 kg (Serves 4-6)');
      setSelectedFlavour(product.flavours?.[0] || 'Vanilla Truffle');
      setIsEggless(product.isEggless ?? true);
      setSelectedShape(product.shapes?.[0] || 'Round');
      setCakeMessage('');
      setSpecialInstructions('');
      setQuantity(1);
      setUploadedImages([]);
      setAiSuggestions([]);
    }
  }, [product]);

  if (!product) return null;

  // Calculate dynamic weight-based multiplier
  const calculatePrice = () => {
    let multiplier = 1;
    if (selectedSize.includes('1.0 kg') || selectedSize.includes('1 kg')) multiplier = 1.85;
    else if (selectedSize.includes('1.5 kg')) multiplier = 2.7;
    else if (selectedSize.includes('2.0 kg') || selectedSize.includes('2 kg')) multiplier = 3.5;
    else if (selectedSize.includes('3.0 kg') || selectedSize.includes('3 kg')) multiplier = 5.1;
    else if (selectedSize.includes('4.0 kg')) multiplier = 6.6;
    else if (selectedSize.includes('5.0 kg')) multiplier = 8.0;
    else if (selectedSize.includes('7.0 kg')) multiplier = 11.0;
    else if (selectedSize.includes('0.35 kg')) multiplier = 0.7;

    // Small surcharge for photo printing if photo cake
    const photoSurcharge = uploadedImages.length > 0 && !product.isPhotoCake ? 150 : 0;
    return Math.round(product.price * multiplier) + photoSurcharge;
  };

  const unitPrice = calculatePrice();
  const totalPrice = unitPrice * quantity;

  // Handle Original Image File Upload (Uncompressed raw Data URL)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    (Array.from(files) as File[]).forEach((file: File) => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please upload a valid image file (PNG, JPEG, WebP).');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedImages((prev) => [...prev, event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  // AI Message Inscription Helper
  const fetchAiSuggestions = async () => {
    setLoadingAi(true);
    try {
      const suggestions = await getAIInscriptions({
        occasion: product.category,
        theme: product.name,
      });
      setAiSuggestions(suggestions);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      productName: product.name,
      imageUrl: product.imageUrl,
      size: selectedSize,
      flavour: selectedFlavour,
      isEggless,
      quantity,
      unitPrice,
      cakeMessage: cakeMessage.trim(),
      specialInstructions: specialInstructions.trim(),
      uploadedImages,
      shape: selectedShape,
      isCustomCake: uploadedImages.length > 0 || product.isCustomizable,
    });

    setAddedToast(true);
    setTimeout(() => {
      setAddedToast(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#231C19]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-[#FFFAF7] w-full max-w-4xl rounded-3xl shadow-2xl border border-[#F0E4DC] overflow-hidden relative max-h-[92vh] flex flex-col text-[#332A26]">
        
        {/* Header bar */}
        <div className="px-6 py-4 border-b border-[#F0E4DC] flex items-center justify-between bg-white/80 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7B4232] bg-[#F5E6DD] px-2.5 py-0.5 rounded-full border border-[#E8D4C8]">
              {product.category}
            </span>
            {isAdmin && onOpenAdminEdit && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAdminEdit(product);
                }}
                className="text-xs bg-[#332A26] hover:bg-[#9C5D4B] text-white px-2.5 py-1 rounded-lg flex items-center gap-1 font-medium transition-colors cursor-pointer"
              >
                <Edit3 className="w-3 h-3" /> Edit Product
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white hover:bg-[#F5EAE4] text-[#332A26] flex items-center justify-center border border-[#F0E4DC] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            
            {/* Left: Product Image & Overview */}
            <div className="md:col-span-5 space-y-4">
              <div className="rounded-2xl overflow-hidden bg-[#FAF1EB] border border-[#F0E4DC] relative aspect-square">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {product.isEggless && (
                  <div className="absolute top-3 left-3 bg-emerald-950/90 text-emerald-300 text-[11px] font-bold px-2.5 py-1 rounded-md border border-emerald-500/30 flex items-center gap-1.5 shadow-md">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    100% Eggless Option
                  </div>
                )}
              </div>

              <div className="bg-[#FAF1EB]/60 p-4 rounded-2xl border border-[#F0E4DC] space-y-2 text-xs text-[#61524B]">
                <div className="font-bold text-[#332A26] flex items-center gap-1 text-sm">
                  <Info className="w-4 h-4 text-[#9C5D4B]" /> Pure Bakery Promise
                </div>
                <p>
                  Freshly prepared within 2 hours of dispatch. Uses 100% natural butter, pure Belgian cocoa, and zero artificial preservatives.
                </p>
                {product.ingredients && (
                  <div className="pt-2 border-t border-[#F0E4DC]">
                    <span className="font-semibold text-[#332A26]">Ingredients: </span>
                    <span className="text-[#61524B]">{product.ingredients}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Customization Controls */}
            <div className="md:col-span-7 space-y-5">
              <div>
                <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#332A26]">
                  {product.name}
                </h2>
                <p className="text-[#61524B] text-xs sm:text-sm mt-1 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* 1. Size / Weight Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide flex items-center justify-between">
                  <span>1. Select Size / Weight</span>
                  <span className="text-[#9C5D4B] lowercase font-medium">{selectedSize}</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`p-2.5 rounded-xl text-xs font-semibold text-left border transition-all cursor-pointer ${
                        selectedSize === sz
                          ? 'bg-[#9C5D4B] text-white border-[#7B4232] shadow-xs ring-2 ring-[#9C5D4B]/20'
                          : 'bg-white hover:bg-[#FAF1EB] text-[#332A26] border-[#F0E4DC]'
                      }`}
                    >
                      <div className="font-bold">{sz.split('(')[0]}</div>
                      <div className={`text-[10px] ${selectedSize === sz ? 'text-[#F5E6DD]' : 'text-[#8C7E77]'}`}>
                        {sz.includes('(') ? `(${sz.split('(')[1]}` : ''}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Flavour Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide flex items-center justify-between">
                  <span>2. Select Flavour</span>
                  <span className="text-[#9C5D4B] font-medium">{selectedFlavour}</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {product.flavours.map((flv) => (
                    <button
                      key={flv}
                      onClick={() => setSelectedFlavour(flv)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        selectedFlavour === flv
                          ? 'bg-[#9C5D4B] text-white border-[#7B4232] shadow-xs'
                          : 'bg-white hover:bg-[#FAF1EB] text-[#332A26] border-[#F0E4DC]'
                      }`}
                    >
                      {flv}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Egg / Eggless Preference */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                  3. Dietary Option
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setIsEggless(true)}
                    className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                      isEggless
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'bg-white text-[#61524B] border-[#F0E4DC] hover:bg-[#FAF1EB]'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    🌱 100% Eggless (Pure Veg)
                  </button>
                  <button
                    onClick={() => setIsEggless(false)}
                    className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                      !isEggless
                        ? 'bg-[#FDF6F2] text-[#7B4232] border-[#9C5D4B] ring-2 ring-[#9C5D4B]/20'
                        : 'bg-white text-[#61524B] border-[#F0E4DC] hover:bg-[#FAF1EB]'
                    }`}
                  >
                    🥚 With Egg (Classic Recipe)
                  </button>
                </div>
              </div>

              {/* 4. Shape Selection */}
              {product.shapes && product.shapes.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                    4. Cake Shape
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.shapes.map((shp) => (
                      <button
                        key={shp}
                        onClick={() => setSelectedShape(shp)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          selectedShape === shp
                            ? 'bg-[#332A26] text-white border-[#332A26]'
                            : 'bg-white text-[#332A26] border-[#F0E4DC] hover:bg-[#FAF1EB]'
                        }`}
                      >
                        {shp}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. Cake Message / Inscription with AI Generator */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                    5. Message on Cake / Inscription
                  </label>
                  <button
                    type="button"
                    onClick={fetchAiSuggestions}
                    disabled={loadingAi}
                    className="text-[11px] font-bold text-[#9C5D4B] hover:text-[#7B4232] flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-[#9C5D4B]" />
                    {loadingAi ? 'Generating...' : 'AI Message Ideas ✨'}
                  </button>
                </div>
                <input
                  type="text"
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  maxLength={50}
                  placeholder="e.g. Happy 25th Birthday Sarah! 🎂"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B] placeholder:text-[#A6978E] font-medium"
                />

                {/* AI Inscription pills */}
                {aiSuggestions.length > 0 && (
                  <div className="p-3 bg-[#FAF1EB] border border-[#F0E4DC] rounded-xl space-y-1.5">
                    <div className="text-[11px] font-bold text-[#7B4232]">Suggested Inscriptions (Click to Apply):</div>
                    <div className="flex flex-wrap gap-1.5">
                      {aiSuggestions.map((sug, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setCakeMessage(sug)}
                          className="text-[11px] bg-white hover:bg-[#F5EAE4] text-[#332A26] px-2.5 py-1 rounded-lg border border-[#F0E4DC] font-medium transition-colors text-left cursor-pointer"
                        >
                          "{sug}"
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 6. Original Image Upload (For Photo cakes or custom decorations) */}
              <div className="space-y-3 pt-2 border-t border-[#F0E4DC]">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-[#9C5D4B]" />
                      <span>6. Upload Original Design / Photo</span>
                    </label>
                    <p className="text-[11px] text-[#8C7E77]">
                      Upload original uncompressed photos from your device for edible printing or chef reference.
                    </p>
                  </div>
                </div>

                {/* Upload Action Box */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#E8D4C8] hover:border-[#9C5D4B] bg-[#FAF1EB]/50 hover:bg-[#FAF1EB] p-4 rounded-2xl text-center cursor-pointer transition-all group"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="w-10 h-10 rounded-full bg-[#F5E6DD] text-[#9C5D4B] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold text-[#332A26]">
                      Click to upload photo from your device
                    </div>
                    <div className="text-[10px] text-[#8C7E77]">
                      Supports JPG, PNG, WEBP • Multiple images supported • Stored in original clarity
                    </div>
                  </div>
                </div>

                {/* Uploaded Images Gallery Preview & Remove */}
                {uploadedImages.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-[#61524B]">
                      Uploaded Photos ({uploadedImages.length}):
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {uploadedImages.map((img, idx) => (
                        <div key={idx} className="relative rounded-xl overflow-hidden border border-[#F0E4DC] aspect-square group bg-[#FAF1EB]">
                          <img
                            src={img}
                            alt={`Upload ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            title="Remove photo"
                            className="absolute top-1 right-1 bg-rose-600 text-white p-1 rounded-full shadow-md hover:bg-rose-700 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 7. Special Instructions */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
                  7. Special Chef Instructions (Optional)
                </label>
                <textarea
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  rows={2}
                  placeholder="e.g. Less sugar, extra chocolate curls, add birthday candle set..."
                  className="w-full px-3.5 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B] placeholder:text-[#A6978E]"
                />
              </div>

            </div>
          </div>
        </div>

        {/* Footer with Price Breakdown and Add to Cart */}
        <div className="p-4 sm:p-6 border-t border-[#F0E4DC] bg-white/90 shrink-0 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Quantity Controller */}
            <div className="flex items-center border border-[#F0E4DC] rounded-xl bg-white p-1 shadow-xs">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#61524B] hover:bg-[#FAF1EB] disabled:opacity-30 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-bold text-[#332A26]">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#61524B] hover:bg-[#FAF1EB] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <div className="text-[11px] text-[#8C7E77] font-medium">Total Amount</div>
              <div className="text-xl sm:text-2xl font-bold text-[#332A26]">
                ₹{totalPrice.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            id="modal-add-to-cart-btn"
            disabled={addedToast}
            className={`px-8 py-3.5 rounded-full font-bold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer ${
              addedToast
                ? 'bg-emerald-600 text-white'
                : 'bg-[#332A26] hover:bg-[#9C5D4B] text-white shadow-[#332A26]/10'
            }`}
          >
            {addedToast ? (
              <>
                <Check className="w-4 h-4" /> Added to Cart!
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 text-[#F0DDD2]" /> Add to Cart • ₹{totalPrice.toLocaleString('en-IN')}
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

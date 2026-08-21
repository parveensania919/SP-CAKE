import React from 'react';
import { useCart } from '../context/CartContext';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Camera, Sparkles } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout: () => void;
  onOpenCustomCake: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onProceedToCheckout,
  onOpenCustomCake,
}) => {
  const { items, updateQuantity, removeItem, subtotal, deliveryFee, total, itemCount, clearCart } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#231C19]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FFFAF7] shadow-2xl flex flex-col justify-between text-[#332A26] border-l border-[#F0E4DC]">
          
          {/* Header */}
          <div className="p-6 border-b border-[#F0E4DC] flex items-center justify-between bg-white/80">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#9C5D4B]" />
              <h2 className="font-serif-display text-xl font-bold text-[#332A26]">
                Your Cake Box ({itemCount})
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-[#FAF1EB] text-[#61524B] hover:text-[#332A26] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#FAF1EB] text-[#9C5D4B] mx-auto flex items-center justify-center text-2xl shadow-inner border border-[#F0E4DC]">
                  🍰
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif-display text-xl font-bold text-[#332A26]">
                    Your cake box is empty
                  </h3>
                  <p className="text-xs text-[#8C7E77] max-w-xs mx-auto">
                    Explore our artisan cakes or design a custom photo cake for your special celebration.
                  </p>
                </div>
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    onClick={onClose}
                    className="px-6 py-2.5 rounded-full bg-[#332A26] text-white text-xs font-bold hover:bg-[#9C5D4B] transition-colors cursor-pointer"
                  >
                    Browse Cake Catalogue
                  </button>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenCustomCake();
                    }}
                    className="px-6 py-2.5 rounded-full bg-[#FAF1EB] text-[#7B4232] border border-[#F0E4DC] text-xs font-bold hover:bg-[#F5EAE4] transition-colors cursor-pointer"
                  >
                    Custom Cake Studio
                  </button>
                </div>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl border border-[#F0E4DC] bg-white shadow-xs space-y-3 hover:border-[#9C5D4B]/40 transition-colors"
                >
                  <div className="flex gap-3">
                    {/* Thumbnail */}
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#FAF1EB] shrink-0 border border-[#F0E4DC] relative">
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                      {item.isEggless && (
                        <span className="absolute bottom-1 left-1 bg-emerald-900/90 text-emerald-300 text-[8px] font-bold px-1 rounded">
                          🌱 Veg
                        </span>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-serif-display text-base font-bold text-[#332A26] truncate">
                          {item.productName}
                        </h4>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-[#8C7E77] hover:text-rose-600 p-1 transition-colors cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-[11px] text-[#9C5D4B] font-semibold mt-0.5">
                        {item.flavour}
                      </div>
                      <div className="text-[11px] text-[#8C7E77]">
                        Size: {item.size.split('(')[0]}
                      </div>

                      {item.cakeMessage && (
                        <div className="text-[10px] text-[#7B4232] italic bg-[#FAF1EB] px-2 py-0.5 rounded mt-1 line-clamp-1 border border-[#F0E4DC]">
                          "{item.cakeMessage}"
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Uploaded Design Thumbnail preview if attached */}
                  {item.uploadedImages && item.uploadedImages.length > 0 && (
                    <div className="pt-2 border-t border-[#F0E4DC] flex items-center gap-2">
                      <div className="text-[10px] font-bold text-[#9C5D4B] flex items-center gap-1">
                        <Camera className="w-3 h-3" />
                        <span>Attached Reference ({item.uploadedImages.length}):</span>
                      </div>
                      <div className="flex gap-1 overflow-x-auto">
                        {item.uploadedImages.slice(0, 3).map((img, i) => (
                          <img
                            key={i}
                            src={img}
                            alt="Custom Reference"
                            className="w-7 h-7 rounded-md object-cover border border-[#F0E4DC]"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quantity & Item Subtotal */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center border border-[#F0E4DC] rounded-lg bg-[#FAF1EB]/60 p-0.5">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-6 h-6 rounded flex items-center justify-center text-[#61524B] hover:bg-white cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-[#332A26]">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-6 h-6 rounded flex items-center justify-center text-[#61524B] hover:bg-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-bold text-[#332A26]">
                        ₹{item.totalPrice.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer with Subtotal & Proceed to Checkout */}
          {items.length > 0 && (
            <div className="p-6 border-t border-[#F0E4DC] bg-white/90 space-y-4 shrink-0">
              <div className="space-y-1.5 text-xs text-[#61524B]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#332A26]">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Standard Delivery</span>
                  <span className="font-semibold text-[#332A26]">
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-700 font-bold">FREE (Orders &gt; ₹1,500)</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#332A26] pt-2 border-t border-[#F0E4DC]">
                  <span>Total Amount</span>
                  <span className="text-[#9C5D4B]">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                id="btn-proceed-checkout"
                className="w-full py-3.5 rounded-full bg-[#332A26] hover:bg-[#9C5D4B] text-white text-sm font-bold shadow-md shadow-[#332A26]/10 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4 text-[#F0DDD2]" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

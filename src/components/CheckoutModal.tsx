import React, { useState } from 'react';
import { useCart, BAKERY_WHATSAPP_NUMBER } from '../context/CartContext';
import { submitOrder } from '../firebase/db';
import { CustomerDetails, Order } from '../types';
import {
  X,
  MapPin,
  Calendar,
  Clock,
  Phone,
  User,
  FileText,
  ShieldCheck,
  Send,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderCompleted: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderCompleted,
}) => {
  const { items, subtotal, deliveryFee, total, clearCart, generateWhatsAppLink } = useCart();

  // Form State
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [preferredDeliveryTime, setPreferredDeliveryTime] = useState('Afternoon (1:00 PM - 5:00 PM)');
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');

  if (!isOpen) return null;

  const handleMobileChange = (val: string) => {
    setMobile(val);
    if (sameAsMobile) {
      setWhatsapp(val);
    }
  };

  const handleCheckboxToggle = (checked: boolean) => {
    setSameAsMobile(checked);
    if (checked) {
      setWhatsapp(mobile);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!name.trim()) {
      setValidationError('Please enter your full name.');
      return;
    }
    if (!mobile.trim() || mobile.length < 10) {
      setValidationError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!whatsapp.trim()) {
      setValidationError('Please enter a valid WhatsApp number for order confirmation.');
      return;
    }
    if (!address.trim()) {
      setValidationError('Please enter complete delivery address.');
      return;
    }
    if (!deliveryDate) {
      setValidationError('Please choose a preferred delivery date.');
      return;
    }

    setIsSubmitting(true);

    try {
      const customer: CustomerDetails = {
        name: name.trim(),
        mobile: mobile.trim(),
        whatsapp: (sameAsMobile ? mobile : whatsapp).trim(),
        address: address.trim(),
        landmark: landmark.trim() || undefined,
        deliveryDate,
        preferredDeliveryTime,
        orderNotes: orderNotes.trim() || undefined,
      };

      const savedOrder = await submitOrder({
        customer,
        items,
        deliveryDate,
        deliveryTime: preferredDeliveryTime,
        orderNotes: orderNotes.trim() || undefined,
        subtotal,
        deliveryFee,
        totalAmount: total,
        status: 'New',
        paymentMethod: 'Cash / UPI on Delivery',
        whatsappSentTo: BAKERY_WHATSAPP_NUMBER,
      });

      // Prepare WhatsApp link
      const waLink = generateWhatsAppLink(savedOrder);

      // Attempt immediate dispatch popup
      try {
        window.open(waLink, '_blank', 'noopener,noreferrer');
      } catch (e) {
        console.warn('Popup notice:', e);
      }

      clearCart();
      onClose();
      onOrderCompleted(savedOrder);
    } catch (err: any) {
      console.error('Order submission failed:', err);
      setValidationError('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#231C19]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-[#FFFAF7] w-full max-w-4xl rounded-3xl shadow-2xl border border-[#F0E4DC] overflow-hidden relative max-h-[92vh] flex flex-col text-[#332A26]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#F0E4DC] flex items-center justify-between bg-white/80 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#9C5D4B] text-white flex items-center justify-center font-bold text-sm shadow-xs">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif-display text-xl font-bold text-[#332A26]">
                Delivery Details & Checkout
              </h2>
              <div className="text-[11px] text-[#8C7E77]">
                Instant WhatsApp confirmation dispatched to <strong>{BAKERY_WHATSAPP_NUMBER}</strong>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#FAF1EB] hover:bg-[#F0E4DC] text-[#61524B] hover:text-[#332A26] flex items-center justify-center border border-[#F0E4DC] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmitOrder} className="overflow-y-auto p-6 space-y-6 flex-1">
          {validationError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold">
              {validationError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left: Customer & Address Details */}
            <div className="md:col-span-7 space-y-4">
              <div className="text-xs font-bold text-[#332A26] uppercase tracking-wide flex items-center gap-1.5">
                <User className="w-4 h-4 text-[#9C5D4B]" />
                <span>1. Contact & Recipient Info</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-[#61524B]">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sania Parveen"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#61524B] flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#8C7E77]" /> Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => handleMobileChange(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#61524B] flex items-center gap-1">
                    <Send className="w-3 h-3 text-emerald-600" /> WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={sameAsMobile ? mobile : whatsapp}
                    disabled={sameAsMobile}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B] disabled:opacity-60 disabled:bg-[#FAF1EB]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2 text-xs text-[#61524B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAsMobile}
                      onChange={(e) => handleCheckboxToggle(e.target.checked)}
                      className="rounded text-[#9C5D4B] focus:ring-[#9C5D4B] accent-[#9C5D4B]"
                    />
                    <span>Same WhatsApp number as mobile number</span>
                  </label>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="space-y-3 pt-3 border-t border-[#F0E4DC]">
                <div className="text-xs font-bold text-[#332A26] uppercase tracking-wide flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#9C5D4B]" />
                  <span>2. Delivery Location</span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#61524B]">Full Delivery Address *</label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Flat / House No., Building Name, Street, Area, Pincode"
                    className="w-full px-3.5 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#61524B]">Nearby Landmark (Optional)</label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g. Near Metro Station / Behind City Hospital"
                    className="w-full px-3.5 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none focus:border-[#9C5D4B]"
                  />
                </div>
              </div>

              {/* Schedule */}
              <div className="space-y-3 pt-3 border-t border-[#F0E4DC]">
                <div className="text-xs font-bold text-[#332A26] uppercase tracking-wide flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#9C5D4B]" />
                  <span>3. Delivery Schedule</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#61524B]">Delivery Date *</label>
                    <input
                      type="date"
                      required
                      value={deliveryDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#61524B]">Time Slot *</label>
                    <select
                      value={preferredDeliveryTime}
                      onChange={(e) => setPreferredDeliveryTime(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] font-medium focus:outline-none"
                    >
                      <option value="Morning (9:00 AM - 1:00 PM)">Morning (9 AM - 1 PM)</option>
                      <option value="Afternoon (1:00 PM - 5:00 PM)">Afternoon (1 PM - 5 PM)</option>
                      <option value="Evening (5:00 PM - 9:00 PM)">Evening (5 PM - 9 PM)</option>
                      <option value="Midnight Delivery (11:30 PM - 12:15 AM)">Midnight Special</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#61524B]">Order & Delivery Notes (Optional)</label>
                  <input
                    type="text"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="e.g. Call before ringing doorbell, deliver carefully..."
                    className="w-full px-3.5 py-2 bg-white border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right: Order Summary Breakdown */}
            <div className="md:col-span-5 space-y-4 bg-white p-5 rounded-2xl border border-[#F0E4DC] flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="text-xs font-bold text-[#332A26] uppercase tracking-wide flex items-center justify-between">
                  <span>Order Summary ({items.length} cakes)</span>
                </div>

                {/* Items Mini List */}
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div key={item.id} className="bg-[#FAF1EB]/60 p-2.5 rounded-xl border border-[#F0E4DC] text-xs space-y-1">
                      <div className="flex justify-between font-bold text-[#332A26]">
                        <span className="truncate max-w-[170px]">{item.productName}</span>
                        <span>₹{item.totalPrice.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="text-[11px] text-[#9C5D4B] font-medium">
                        {item.size.split('(')[0]} • {item.flavour}
                      </div>
                      {item.cakeMessage && (
                        <div className="text-[10px] text-[#61524B] italic">
                          Msg: "{item.cakeMessage}"
                        </div>
                      )}
                      {item.uploadedImages && item.uploadedImages.length > 0 && (
                        <div className="text-[10px] text-[#9C5D4B] font-semibold">
                          📸 {item.uploadedImages.length} custom photo(s) attached
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Pricing totals */}
                <div className="pt-3 border-t border-[#F0E4DC] space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#61524B]">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-[#61524B]">
                    <span>Delivery Charge</span>
                    <span>{deliveryFee === 0 ? <strong className="text-emerald-700">FREE</strong> : `₹${deliveryFee}`}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-[#332A26] pt-2 border-t border-[#F0E4DC]">
                    <span>Grand Total</span>
                    <span className="text-[#9C5D4B]">₹{total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="p-3 bg-[#FAF1EB] border border-[#F0E4DC] rounded-xl text-[11px] text-[#332A26] space-y-1">
                  <div className="font-bold flex items-center gap-1 text-[#7B4232]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#9C5D4B]" />
                    <span>Instant Order Confirmation</span>
                  </div>
                  <p className="text-[#61524B]">
                    Your order is automatically sent to the bakery owner and registered with a live Tracking ID. You can download invoices, send SMS, or chat via WhatsApp.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                id="btn-confirm-order"
                className="w-full py-3.5 rounded-full bg-[#332A26] hover:bg-[#9C5D4B] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#332A26]/10 transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
              >
                {isSubmitting ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" /> Saving & Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#F0DDD2]" /> Confirm & Place Order
                  </>
                )}
              </button>
            </div>

          </div>
        </form>

      </div>
    </div>
  );
};

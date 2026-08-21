import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Order } from '../types';
import { useCart, BAKERY_WHATSAPP_NUMBER } from '../context/CartContext';
import {
  CheckCircle2,
  Send,
  Copy,
  Calendar,
  Clock,
  MapPin,
  X,
  Phone,
  Sparkles,
  ShoppingBag,
  ExternalLink,
  Printer,
  MessageSquare,
  Share2,
  Check
} from 'lucide-react';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
  onTrackOrder?: (orderId: string) => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  onClose,
  onTrackOrder,
}) => {
  const { generateWhatsAppLink, generateWhatsAppMessage } = useCart();
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    if (order) {
      // Trigger festive celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#d97706', '#10b981', '#ec4899', '#8b5cf6']
        });
      } catch (e) {
        console.warn(e);
      }
    }
  }, [order]);

  if (!order) return null;

  const whatsappUrl = generateWhatsAppLink(order);
  const rawMessage = generateWhatsAppMessage(order);

  const copyOrderMessage = () => {
    navigator.clipboard.writeText(rawMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `SP Cake Order #${order.orderNumber}`,
          text: `Here is my cake order from SP Cake Studio! Order ID: ${order.orderNumber}. Grand Total: ₹${order.totalAmount}. Delivery on ${order.deliveryDate} (${order.deliveryTime}).`,
          url: window.location.origin
        });
        setShared(true);
        setTimeout(() => setShared(false), 2500);
      } catch (err) {
        // Fallback to copy
        copyOrderMessage();
      }
    } else {
      copyOrderMessage();
    }
  };

  const handleTrackClick = () => {
    const id = order.orderNumber || order.id;
    onClose();
    if (onTrackOrder) {
      onTrackOrder(id);
    } else {
      const trackElem = document.getElementById('order-tracking-section');
      if (trackElem) {
        trackElem.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const smsText = encodeURIComponent(
    `Hi SP Cake Studio, I placed Cake Order #${order.orderNumber} for ${order.customer.name} (Total: Rs ${order.totalAmount}) delivering on ${order.deliveryDate} (${order.deliveryTime}). Address: ${order.customer.address}`
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#231C19]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-[#FFFAF7] w-full max-w-2xl rounded-3xl shadow-2xl border border-[#F0E4DC] overflow-hidden relative max-h-[92vh] flex flex-col text-[#332A26]">
        
        {/* Header with celebration banner */}
        <div className="p-6 bg-[#332A26] text-white text-center relative overflow-hidden shrink-0 border-b border-[#4A3E39]">
          <div className="w-14 h-14 rounded-full bg-[#9C5D4B]/30 border-2 border-[#9C5D4B] text-[#F0DDD2] flex items-center justify-center mx-auto mb-3 shadow-lg">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>

          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight">
            Order Placed Successfully!
          </h2>
          <p className="text-[#F0DDD2] text-xs sm:text-sm mt-1">
            Thank you, {order.customer.name}! Your order has been saved and notified to our bakery.
          </p>

          <div className="mt-3 inline-flex items-center gap-2 bg-black/30 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/15 text-xs font-mono font-bold text-[#F0DDD2]">
            <span>Order ID: {order.orderNumber}</span>
          </div>
        </div>

        {/* Scrollable Order Details Body */}
        <div className="overflow-y-auto p-6 space-y-5 flex-1">
          
          {/* Automated System Sync Notification Banner */}
          <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-start gap-3 text-xs text-emerald-950 shadow-xs">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <div className="font-bold text-sm text-emerald-900 flex items-center gap-1.5">
                <span>Sent Directly to Bakery Owner & Kitchen</span>
                <span className="text-[10px] bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full uppercase font-bold">
                  Auto-Synchronized
                </span>
              </div>
              <p className="text-emerald-800/90 leading-relaxed">
                Your order is safely recorded in the bakery management system for owner <strong>+91 {BAKERY_WHATSAPP_NUMBER}</strong>. Opening WhatsApp is completely optional!
              </p>
            </div>
          </div>

          {/* Quick Actions Row: Print Invoice, Direct SMS, Share, WhatsApp */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <button
              onClick={handlePrintReceipt}
              id="btn-print-order-invoice"
              className="p-3 rounded-2xl bg-white hover:bg-[#FAF1EB] border border-[#E8D4C8] text-[#332A26] font-bold flex flex-col items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer text-center"
            >
              <Printer className="w-4 h-4 text-[#9C5D4B]" />
              <span>Print Invoice</span>
            </button>

            <a
              href={`sms:91${BAKERY_WHATSAPP_NUMBER}?body=${smsText}`}
              id="btn-send-sms-order"
              className="p-3 rounded-2xl bg-white hover:bg-[#FAF1EB] border border-[#E8D4C8] text-[#332A26] font-bold flex flex-col items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer text-center"
            >
              <MessageSquare className="w-4 h-4 text-[#9C5D4B]" />
              <span>Direct SMS</span>
            </a>

            <button
              onClick={handleShare}
              id="btn-share-order"
              className="p-3 rounded-2xl bg-white hover:bg-[#FAF1EB] border border-[#E8D4C8] text-[#332A26] font-bold flex flex-col items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer text-center"
            >
              <Share2 className="w-4 h-4 text-[#9C5D4B]" />
              <span>{shared ? 'Shared!' : 'Share Details'}</span>
            </button>

            <button
              onClick={copyOrderMessage}
              id="btn-copy-order-text"
              className="p-3 rounded-2xl bg-white hover:bg-[#FAF1EB] border border-[#E8D4C8] text-[#332A26] font-bold flex flex-col items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer text-center"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-[#9C5D4B]" />}
              <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
            </button>
          </div>

          {/* Optional WhatsApp Fast-Track Box */}
          <div className="bg-gradient-to-br from-[#FAF1EB] to-white p-4 rounded-2xl border border-[#F0E4DC] space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-[#332A26] flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-emerald-700" />
                <span>Optional: Chat with Head Pastry Chef</span>
              </div>
              <span className="text-[10px] text-[#8C7E77] font-medium">+91 {BAKERY_WHATSAPP_NUMBER}</span>
            </div>
            <p className="text-[11px] text-[#61524B]">
              If you wish to send instant custom design reference messages or chat directly with the chef on WhatsApp:
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              id="btn-whatsapp-confirm"
              className="w-full px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Open WhatsApp Chat (+91 {BAKERY_WHATSAPP_NUMBER})</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
          </div>

          {/* Live Kitchen Tracking Notice */}
          <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-amber-950">
              <Clock className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Monitor live kitchen status in real time right on the homepage anytime.
              </span>
            </div>
            <button
              onClick={handleTrackClick}
              className="px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs shrink-0 flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Track Live Status</span>
            </button>
          </div>

          {/* Delivery & Recipient summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-white p-4 rounded-2xl border border-[#F0E4DC] shadow-xs">
            <div className="space-y-1">
              <span className="text-[#8C7E77] font-medium">Customer Details</span>
              <div className="font-bold text-[#332A26] text-sm">{order.customer.name}</div>
              <div className="text-[#61524B]">Phone: {order.customer.mobile}</div>
              <div className="text-[#61524B]">WhatsApp: {order.customer.whatsapp}</div>
            </div>

            <div className="space-y-1">
              <span className="text-[#8C7E77] font-medium">Delivery Schedule & Address</span>
              <div className="font-bold text-[#332A26] flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#9C5D4B]" /> {order.deliveryDate} ({order.deliveryTime})
              </div>
              <div className="text-[#61524B] flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#9C5D4B] shrink-0 mt-0.5" />
                <span>{order.customer.address} {order.customer.landmark ? `(Landmark: ${order.customer.landmark})` : ''}</span>
              </div>
            </div>
          </div>

          {/* Ordered Items List */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-[#332A26] uppercase tracking-wide">
              Ordered Items ({order.items.length})
            </div>

            <div className="space-y-2">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-white rounded-xl border border-[#F0E4DC] text-xs flex gap-3 items-center justify-between shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=200&q=80'}
                      alt={item.productName}
                      className="w-12 h-12 rounded-lg object-cover border border-[#F0E4DC]"
                    />
                    <div>
                      <div className="font-bold text-[#332A26]">{item.productName} (x{item.quantity})</div>
                      <div className="text-[#8C7E77] text-[11px]">
                        {item.size} • {item.flavour} • {item.isEggless ? '🌱 Eggless' : '🥚 With Egg'}
                      </div>
                      {item.cakeMessage && (
                        <div className="text-[10px] text-[#7B4232] italic">
                          Message: "{item.cakeMessage}"
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="font-bold text-[#332A26] text-sm">
                    ₹{item.totalPrice.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="pt-2 flex justify-between items-center text-sm font-bold text-[#332A26] border-t border-[#F0E4DC] px-2">
              <span>Total Paid / Payable on Delivery</span>
              <span className="text-[#9C5D4B] text-lg">₹{order.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#F0E4DC] bg-white shrink-0 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleTrackClick}
            className="px-5 py-2 rounded-full bg-[#FAF1EB] hover:bg-[#F5EAE4] text-[#7B4232] border border-[#F0E4DC] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5 text-[#9C5D4B]" />
            <span>Track This Order Live</span>
          </button>
          
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-full bg-[#332A26] hover:bg-[#9C5D4B] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Done & Continue Browsing
          </button>
        </div>

      </div>
    </div>
  );
};

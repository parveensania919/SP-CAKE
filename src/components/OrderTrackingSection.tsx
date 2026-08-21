import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Clock,
  CheckCircle2,
  ChefHat,
  PackageCheck,
  Truck,
  Sparkles,
  Phone,
  Send,
  Calendar,
  MapPin,
  AlertCircle,
  ShoppingBag,
  ExternalLink,
  RotateCw,
  Cake,
  MessageSquare,
  Copy,
  Check,
  Radio,
  Share2
} from 'lucide-react';
import { Order, OrderStatus } from '../types';
import {
  findOrderByNumberOrId,
  subscribeToOrderByIdOrNumber,
  getRecentLocalOrders,
  BAKERY_WHATSAPP_NUMBER
} from '../firebase/db';
import { useCart } from '../context/CartContext';

interface OrderTrackingSectionProps {
  initialOrderId?: string;
  onOrderFound?: (order: Order) => void;
}

const STATUS_STEPS: { key: OrderStatus; label: string; description: string; icon: any; color: string }[] = [
  {
    key: 'New',
    label: 'Order Received',
    description: 'Logged in bakery system & awaiting chef queue',
    icon: ShoppingBag,
    color: 'bg-[#9C5D4B]',
  },
  {
    key: 'Preparing',
    label: 'Baking & Decorating',
    description: 'Pastry chef handcrafting sponge, frosting & artwork',
    icon: ChefHat,
    color: 'bg-amber-600',
  },
  {
    key: 'Ready',
    label: 'Boxed & Ready',
    description: 'Quality inspected & chilled in ribbon gift packaging',
    icon: PackageCheck,
    color: 'bg-blue-600',
  },
  {
    key: 'Out for Delivery',
    label: 'Out for Delivery',
    description: 'Express temperature-controlled courier en route',
    icon: Truck,
    color: 'bg-purple-600',
  },
  {
    key: 'Delivered',
    label: 'Delivered',
    description: 'Safely arrived for sweet celebrations',
    icon: CheckCircle2,
    color: 'bg-emerald-600',
  },
];

export const OrderTrackingSection: React.FC<OrderTrackingSectionProps> = ({ initialOrderId, onOrderFound }) => {
  const { generateWhatsAppLink } = useCart();
  const [searchInput, setSearchInput] = useState(initialOrderId || '');
  const [activeTrackingId, setActiveTrackingId] = useState(initialOrderId || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());
  const [linkCopied, setLinkCopied] = useState(false);
  const [isAutoTracked, setIsAutoTracked] = useState(false);

  // 1. Automatic Detection on load (URL query, initialOrderId, or latest local order)
  useEffect(() => {
    const recents = getRecentLocalOrders();
    setRecentOrders(recents);

    // Check URL search params for auto tracking
    const urlParams = new URLSearchParams(window.location.search);
    const urlTrack = urlParams.get('track') || urlParams.get('order') || urlParams.get('orderId');
    const hashTrack = window.location.hash.startsWith('#track-')
      ? window.location.hash.replace('#track-', '')
      : '';

    const targetId = initialOrderId || urlTrack || hashTrack || (recents.length > 0 ? recents[0].orderNumber || recents[0].id : '');

    if (targetId && targetId !== activeTrackingId) {
      setSearchInput(targetId);
      setActiveTrackingId(targetId);
      setIsAutoTracked(true);
    }
  }, [initialOrderId]);

  // 2. Real-time live Firestore listener whenever activeTrackingId changes
  useEffect(() => {
    if (!activeTrackingId.trim()) {
      setOrder(null);
      return;
    }

    setIsLoading(true);
    setSearchError('');

    const unsubscribe = subscribeToOrderByIdOrNumber(activeTrackingId, (liveOrder) => {
      setIsLoading(false);
      setHasSearched(true);
      setLastSyncTime(new Date());

      if (liveOrder) {
        setOrder(liveOrder);
        setSearchError('');
        if (onOrderFound) {
          onOrderFound(liveOrder);
        }

        // Update URL query parameter automatically without reloading
        try {
          const currentUrl = new URL(window.location.href);
          if (currentUrl.searchParams.get('track') !== liveOrder.orderNumber) {
            currentUrl.searchParams.set('track', liveOrder.orderNumber);
            window.history.replaceState({}, '', currentUrl.toString());
          }
        } catch (e) {
          // ignore in sandboxed iframes
        }
      } else {
        setOrder(null);
        setSearchError(`No active cake order found for "${activeTrackingId}". Please verify your Order ID or mobile number.`);
      }
    });

    return () => unsubscribe();
  }, [activeTrackingId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) {
      setSearchError('Please enter an Order ID or 10-digit mobile number.');
      return;
    }
    setIsAutoTracked(false);
    setActiveTrackingId(searchInput.trim());
  };

  const handleSelectRecent = (recent: Order) => {
    const id = recent.orderNumber || recent.id;
    setSearchInput(id);
    setActiveTrackingId(id);
    setIsAutoTracked(true);
  };

  const handleCopyTrackingLink = () => {
    if (!order) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?track=${order.orderNumber}`;
    navigator.clipboard.writeText(shareUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2500);
  };

  // Helper to determine step index
  const getStepIndex = (status: OrderStatus): number => {
    switch (status) {
      case 'New':
        return 0;
      case 'Preparing':
        return 1;
      case 'Ready':
        return 2;
      case 'Out for Delivery':
        return 3;
      case 'Delivered':
        return 4;
      case 'Cancelled':
        return -1;
      default:
        return 0;
    }
  };

  const currentStepIdx = order ? getStepIndex(order.status) : 0;
  const isCancelled = order?.status === 'Cancelled';

  return (
    <section
      id="order-tracking-section"
      className="py-14 bg-gradient-to-b from-[#FAF1EB]/80 via-[#FFF8F5] to-[#FAF1EB]/60 border-y border-[#F0E4DC] relative overflow-hidden"
    >
      {/* Background ambient accents */}
      <div className="absolute top-0 left-1/4 w-80 h-80 bg-[#9C5D4B]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#E8A593]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F5E6DD] text-[#7B4232] border border-[#E8D4C8] text-xs font-semibold shadow-xs">
            <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span>Automatic Live Kitchen & Delivery Tracking</span>
          </div>

          <h2 className="font-serif-display text-3xl sm:text-4xl font-bold tracking-tight text-[#332A26]">
            Real-Time Order Tracking
          </h2>
          <p className="text-xs sm:text-sm text-[#61524B]">
            Orders placed on this device are <strong>automatically loaded & tracked in real time</strong> directly with our pastry kitchen.
          </p>
        </div>

        {/* Search Bar & Auto-Detected Orders Toolbar */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl shadow-[#332A26]/5 border border-[#F0E4DC] max-w-2xl mx-auto mb-8">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                type="text"
                id="order-tracking-input"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter Order ID (e.g. SD-2026-...) or Mobile"
                className="w-full pl-11 pr-4 py-3.5 bg-[#FFFAF7] border border-[#EADBD0] rounded-2xl text-sm text-[#332A26] placeholder:text-[#8C7E77] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B] transition-all font-medium"
              />
              <Search className="w-5 h-5 text-[#8C7E77] absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            <button
              type="submit"
              id="btn-track-order-submit"
              disabled={isLoading}
              className="px-6 py-3.5 rounded-2xl bg-[#332A26] hover:bg-[#9C5D4B] text-white text-sm font-bold shadow-md shadow-[#332A26]/10 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin text-[#F0DDD2]" />
                  <span>Syncing...</span>
                </>
              ) : (
                <>
                  <span>Track Status</span>
                  <Sparkles className="w-4 h-4 text-[#F0DDD2]" />
                </>
              )}
            </button>
          </form>

          {/* Quick Select Chips from Local History */}
          {recentOrders.length > 0 && (
            <div className="mt-3.5 pt-3 border-t border-[#F0E4DC] flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#8C7E77] font-medium text-[11px] flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#9C5D4B]" /> Your Orders:
              </span>
              {recentOrders.slice(0, 4).map((rec) => {
                const idDisplay = rec.orderNumber || rec.id;
                const isCurrent = activeTrackingId.toLowerCase() === idDisplay.toLowerCase();
                return (
                  <button
                    key={rec.id}
                    onClick={() => handleSelectRecent(rec)}
                    type="button"
                    className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                      isCurrent
                        ? 'bg-[#9C5D4B] text-white font-bold shadow-xs'
                        : 'bg-[#FAF1EB] text-[#7B4232] hover:bg-[#F5EAE4] border border-[#F0E4DC]'
                    }`}
                  >
                    <span>{idDisplay}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-sans font-bold ${
                      isCurrent ? 'bg-white/20 text-white' : 'bg-[#EADBD0] text-[#5E514B]'
                    }`}>
                      {rec.status}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Search Error Message */}
        {searchError && (
          <div className="max-w-2xl mx-auto mb-8 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">Order Not Found</div>
              <div>{searchError}</div>
              <div className="text-[11px] text-amber-800 pt-1">
                Tip: Need instant assistance? Contact our WhatsApp bakery desk at{' '}
                <a
                  href={`https://wa.me/91${BAKERY_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold underline"
                >
                  +91 {BAKERY_WHATSAPP_NUMBER}
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Live Order Details & Status Stepper Display */}
        {order && (
          <div className="bg-white rounded-3xl shadow-xl border border-[#F0E4DC] overflow-hidden animate-in fade-in slide-in-from-bottom-2">
            
            {/* Top Order Badge Banner with Automatic Sync Info */}
            <div className="bg-[#332A26] text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#4A3E39]">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm sm:text-base font-bold text-[#F0DDD2] bg-white/10 px-3 py-1 rounded-xl border border-white/15">
                    {order.orderNumber}
                  </span>
                  
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    Automatic Live Sync Active
                  </span>

                  {isAutoTracked && (
                    <span className="text-[11px] text-[#F0DDD2]/70 bg-white/5 px-2 py-0.5 rounded-lg border border-white/10 hidden sm:inline-block">
                      Auto-loaded latest order
                    </span>
                  )}
                </div>

                <div className="text-xs text-[#F0DDD2]/80 flex flex-wrap items-center gap-3">
                  <span>Customer: <strong>{order.customer.name}</strong></span>
                  <span>•</span>
                  <span>Placed: {new Date(order.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  <span>•</span>
                  <span className="text-emerald-300/90 text-[11px]">Synced: {lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                </div>
              </div>

              {/* Status Pill & Share Link */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyTrackingLink}
                  title="Copy shareable direct tracking link"
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#F0DDD2] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {linkCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{linkCopied ? 'Link Copied' : 'Share Link'}</span>
                </button>

                <div
                  className={`px-4 py-2 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-xs ${
                    order.status === 'Delivered'
                      ? 'bg-emerald-600 text-white'
                      : order.status === 'Preparing'
                      ? 'bg-amber-600 text-white'
                      : order.status === 'Ready'
                      ? 'bg-blue-600 text-white'
                      : order.status === 'Out for Delivery'
                      ? 'bg-purple-600 text-white'
                      : order.status === 'Cancelled'
                      ? 'bg-rose-600 text-white'
                      : 'bg-[#9C5D4B] text-white'
                  }`}
                >
                  Status: {order.status}
                </div>
              </div>
            </div>

            {/* Stepper Progress Bar */}
            <div className="p-6 sm:p-8 bg-[#FFFBF9] border-b border-[#F0E4DC]">
              {isCancelled ? (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                  <div>
                    <strong>This order was marked as Cancelled.</strong> If you believe this is in error, please message our bakery team on WhatsApp.
                  </div>
                </div>
              ) : (
                <div>
                  <div className="hidden md:grid grid-cols-5 gap-2 relative mb-6">
                    {/* Connecting progress line */}
                    <div className="absolute top-5 left-8 right-8 h-1 bg-[#EADBD0] -z-0">
                      <div
                        className="h-full bg-[#9C5D4B] transition-all duration-700 ease-out"
                        style={{
                          width: `${(Math.max(0, currentStepIdx) / (STATUS_STEPS.length - 1)) * 100}%`,
                        }}
                      />
                    </div>

                    {STATUS_STEPS.map((step, idx) => {
                      const isComplete = currentStepIdx > idx;
                      const isCurrent = currentStepIdx === idx;
                      const IconComponent = step.icon;

                      return (
                        <div key={step.key} className="flex flex-col items-center text-center relative z-10 px-1">
                          <div
                            className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm transition-all duration-300 shadow-xs mb-2 ${
                              isComplete
                                ? 'bg-emerald-600 text-white shadow-emerald-600/20'
                                : isCurrent
                                ? 'bg-[#9C5D4B] text-white ring-4 ring-[#9C5D4B]/20 scale-110 shadow-lg'
                                : 'bg-white text-[#8C7E77] border border-[#EADBD0]'
                            }`}
                          >
                            <IconComponent className="w-5 h-5" />
                          </div>
                          <div className={`text-xs font-bold ${isCurrent ? 'text-[#9C5D4B]' : isComplete ? 'text-emerald-900' : 'text-[#8C7E77]'}`}>
                            {step.label}
                          </div>
                          <div className="text-[10px] text-[#8C7E77] leading-tight mt-0.5 line-clamp-2">
                            {step.description}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Mobile Vertical Stepper View */}
                  <div className="md:hidden space-y-4">
                    {STATUS_STEPS.map((step, idx) => {
                      const isComplete = currentStepIdx > idx;
                      const isCurrent = currentStepIdx === idx;
                      const IconComponent = step.icon;

                      return (
                        <div key={step.key} className="flex items-start gap-3">
                          <div
                            className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-xs font-bold ${
                              isComplete
                                ? 'bg-emerald-600 text-white'
                                : isCurrent
                                ? 'bg-[#9C5D4B] text-white ring-2 ring-[#9C5D4B]/20'
                                : 'bg-white text-[#8C7E77] border border-[#EADBD0]'
                            }`}
                          >
                            <IconComponent className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <div className={`text-xs font-bold ${isCurrent ? 'text-[#9C5D4B]' : isComplete ? 'text-emerald-900' : 'text-[#8C7E77]'}`}>
                              {step.label} {isCurrent && <span className="ml-1 text-[10px] font-normal text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-full">Current Stage</span>}
                            </div>
                            <div className="text-[11px] text-[#8C7E77]">{step.description}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Order Content Summary Grid */}
            <div className="p-6 sm:p-8 space-y-6">
              
              {/* Delivery info & Quick Communication Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Delivery details card */}
                <div className="bg-[#FAF1EB]/60 rounded-2xl p-4 border border-[#F0E4DC] space-y-2.5 text-xs text-[#61524B]">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#332A26] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#9C5D4B]" />
                    <span>Delivery Schedule & Address</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-[#332A26]">
                      <Calendar className="w-3.5 h-3.5 text-[#9C5D4B]" />
                      <span>{order.deliveryDate} ({order.deliveryTime})</span>
                    </div>
                    <div><strong>Address:</strong> {order.customer.address}</div>
                    {order.customer.landmark && <div><strong>Landmark:</strong> {order.customer.landmark}</div>}
                    <div><strong>Recipient:</strong> {order.customer.name} ({order.customer.mobile})</div>
                  </div>
                </div>

                {/* Direct Action Card (WhatsApp & Direct SMS) */}
                <div className="bg-gradient-to-br from-emerald-50 to-[#FAF1EB] rounded-2xl p-4 border border-emerald-300 space-y-2.5 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-950 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Send className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Direct Bakery Coordination</span>
                      </div>
                      <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full font-bold">
                        +91 {BAKERY_WHATSAPP_NUMBER}
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-900/90 mt-1">
                      Need custom changes, real-time photo of your cake before dispatch, or delivery address adjustments?
                    </p>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-2">
                    <a
                      href={generateWhatsAppLink(order)}
                      target="_blank"
                      rel="noreferrer"
                      id="btn-track-whatsapp-chat"
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat with Pastry Chef</span>
                      <ExternalLink className="w-3 h-3 opacity-80" />
                    </a>

                    <a
                      href={`sms:91${BAKERY_WHATSAPP_NUMBER}?body=${encodeURIComponent(`Hi SP Cake Studio, I am tracking my Cake Order #${order.orderNumber}. Could you please update me on delivery timing?`)}`}
                      className="px-3 py-2.5 rounded-xl bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Phone className="w-3 h-3 text-[#9C5D4B]" />
                      <span>Send SMS</span>
                    </a>
                  </div>
                </div>

              </div>

              {/* Items in order */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#332A26] flex items-center gap-1.5">
                  <Cake className="w-3.5 h-3.5 text-[#9C5D4B]" />
                  <span>Cake Items ({order.items.length})</span>
                </div>

                <div className="space-y-2.5">
                  {order.items.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="p-3.5 rounded-2xl bg-[#FFFAF7] border border-[#F0E4DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl || 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=200&q=80'}
                          alt={item.productName}
                          className="w-14 h-14 rounded-xl object-cover border border-[#F0E4DC] shrink-0"
                        />
                        <div>
                          <div className="font-serif-display text-sm font-bold text-[#332A26]">
                            {item.productName}
                          </div>
                          <div className="text-[#8C7E77] flex flex-wrap gap-2 text-[11px] mt-0.5">
                            <span>{item.flavour}</span>
                            <span>•</span>
                            <span>{item.size}</span>
                            <span>•</span>
                            <span>Qty: {item.quantity}</span>
                            <span>•</span>
                            <span className={item.isEggless ? 'text-emerald-700 font-semibold' : 'text-amber-800'}>
                              {item.isEggless ? '🌱 Eggless' : '🥚 With Egg'}
                            </span>
                          </div>
                          {item.cakeMessage && (
                            <div className="text-[10px] text-[#7B4232] italic bg-[#FAF1EB] px-2 py-0.5 rounded mt-1 inline-block border border-[#F0E4DC]">
                              Inscription: "{item.cakeMessage}"
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-right sm:shrink-0 font-bold text-sm text-[#9C5D4B]">
                        ₹{item.totalPrice.toLocaleString('en-IN')}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total Calculation breakdown */}
                <div className="p-4 rounded-2xl bg-[#FAF1EB]/40 border border-[#F0E4DC] flex flex-wrap items-center justify-between text-xs text-[#61524B]">
                  <div className="space-x-3">
                    <span>Subtotal: <strong>₹{order.subtotal.toLocaleString('en-IN')}</strong></span>
                    <span>•</span>
                    <span>Delivery: <strong>{order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}</strong></span>
                  </div>
                  <div className="text-sm font-bold text-[#332A26] pt-1 sm:pt-0">
                    Grand Total: <span className="text-[#9C5D4B]">₹{order.totalAmount.toLocaleString('en-IN')}</span> (Pay on Delivery)
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </section>
  );
};


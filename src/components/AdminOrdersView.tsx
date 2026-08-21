import React, { useState, useEffect, useRef } from 'react';
import { Order, OrderStatus } from '../types';
import { subscribeToOrders, updateOrderStatus } from '../firebase/db';
import { BAKERY_WHATSAPP_NUMBER } from '../context/CartContext';
import {
  X,
  Search,
  Filter,
  Calendar,
  Clock,
  Phone,
  Send,
  MapPin,
  Camera,
  CheckCircle2,
  AlertCircle,
  Truck,
  PackageCheck,
  RotateCcw,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Printer,
  Volume2,
  VolumeX,
  MessageSquare,
  FileText,
  ChefHat,
  Bell
} from 'lucide-react';

interface AdminOrdersViewProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS: OrderStatus[] = [
  'New',
  'Confirmed',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

// Web Audio API chime synthesizer for incoming bakery orders
function playOrderChime() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    const playTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.15, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + duration);
    };

    // 3-note pleasant bakery bell arpeggio (C5 -> E5 -> G5)
    playTone(523.25, 0, 0.35);
    playTone(659.25, 0.18, 0.35);
    playTone(783.99, 0.36, 0.55);
  } catch (e) {
    console.warn('Audio chime notification not supported:', e);
  }
}

export const AdminOrdersView: React.FC<AdminOrdersViewProps> = ({
  isOpen,
  onClose,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [selectedPhotoPreview, setSelectedPhotoPreview] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [lastOrderCount, setLastOrderCount] = useState<number>(0);
  const isFirstLoadRef = useRef<boolean>(true);

  useEffect(() => {
    if (!isOpen) return;
    const unsubscribe = subscribeToOrders((liveOrders) => {
      if (!isFirstLoadRef.current && liveOrders.length > lastOrderCount && soundEnabled) {
        playOrderChime();
      }
      isFirstLoadRef.current = false;
      setLastOrderCount(liveOrders.length);
      setOrders(liveOrders);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [isOpen, lastOrderCount, soundEnabled]);

  if (!isOpen) return null;

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
    } catch (err) {
      console.error('Failed to update status:', err);
      alert('Could not update order status.');
    }
  };

  const handlePrintKOT = (order: Order) => {
    const kotWindow = window.open('', '_blank');
    if (!kotWindow) {
      window.print();
      return;
    }

    const itemsHtml = order.items
      .map(
        (item) => `
        <div style="padding: 8px 0; border-bottom: 1px dashed #ccc;">
          <div style="font-weight: bold; font-size: 14px;">${item.productName} (x${item.quantity})</div>
          <div style="font-size: 12px; color: #444;">Size: ${item.size} | Flavor: ${item.flavour} | ${item.isEggless ? 'EGGLESS' : 'WITH EGG'}</div>
          ${item.cakeMessage ? `<div style="font-size: 12px; font-weight: bold; color: #9C5D4B; margin-top: 4px;">Inscription: "${item.cakeMessage}"</div>` : ''}
          ${item.specialInstructions ? `<div style="font-size: 11px; color: #666;">Notes: ${item.specialInstructions}</div>` : ''}
        </div>
      `
      )
      .join('');

    kotWindow.document.write(`
      <html>
        <head>
          <title>KITCHEN ORDER TICKET - ${order.orderNumber}</title>
          <style>
            body { font-family: 'Courier New', monospace; padding: 20px; max-width: 400px; margin: 0 auto; line-height: 1.4; }
            .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 10px; }
            .meta { font-size: 12px; margin-bottom: 10px; }
            .total { font-weight: bold; font-size: 16px; margin-top: 15px; border-top: 2px solid #000; padding-top: 8px; text-align: right; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2 style="margin:0;">SP CAKE STUDIO</h2>
            <p style="margin:4px 0 0;">KITCHEN ORDER TICKET (KOT)</p>
            <h3 style="margin:6px 0 0;">ORDER #${order.orderNumber}</h3>
          </div>
          <div class="meta">
            <div><strong>Date Placed:</strong> ${new Date(order.createdAt).toLocaleString('en-IN')}</div>
            <div><strong>DELIVERY DUE:</strong> ${order.deliveryDate} (${order.deliveryTime})</div>
            <div><strong>Customer:</strong> ${order.customer.name} (${order.customer.mobile})</div>
            <div><strong>Address:</strong> ${order.customer.address}</div>
            ${order.customer.landmark ? `<div><strong>Landmark:</strong> ${order.customer.landmark}</div>` : ''}
            ${order.orderNotes ? `<div><strong>Special Notes:</strong> ${order.orderNotes}</div>` : ''}
          </div>
          <div style="border-top: 1px solid #000; padding-top: 8px;">
            <div style="font-weight: bold; margin-bottom: 6px;">CAKE ITEMS TO PREPARE:</div>
            ${itemsHtml}
          </div>
          <div class="total">
            TOTAL AMOUNT: Rs. ${order.totalAmount} (COD/UPI)
          </div>
          <div style="text-align:center; font-size:10px; margin-top: 20px;">
            Head Pastry Chef Desk • SP Cake Studio
          </div>
        </body>
      </html>
    `);
    kotWindow.document.close();
    kotWindow.focus();
    setTimeout(() => {
      kotWindow.print();
    }, 300);
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.mobile.includes(searchQuery) ||
      order.customer.whatsapp.includes(searchQuery);

    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const newOrdersCount = orders.filter((o) => o.status === 'New').length;

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'New':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Confirmed':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Preparing':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Ready':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'Out for Delivery':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Cancelled':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-stone-100 text-stone-800 border-stone-300';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#231C19]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-[#FFFAF7] w-full max-w-6xl rounded-3xl shadow-2xl border border-[#F0E4DC] overflow-hidden relative max-h-[94vh] flex flex-col text-[#332A26]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#4A3E39] flex items-center justify-between bg-[#332A26] text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#9C5D4B] text-white flex items-center justify-center font-bold shadow-xs">
              🎂
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif-display text-xl sm:text-2xl font-bold">
                  Bakery Order Management Dashboard
                </h2>
                {newOrdersCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-xs font-bold animate-pulse">
                    {newOrdersCount} New Orders
                  </span>
                )}
              </div>
              <div className="text-xs text-[#F0DDD2] flex items-center gap-2">
                <span>Owner channel: +91 {BAKERY_WHATSAPP_NUMBER}</span>
                <span>•</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Live Sync (No WhatsApp required)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Mute order chimes' : 'Enable audio chimes'}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#F0DDD2] flex items-center gap-1 text-xs font-semibold transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#F0DDD2] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="p-4 sm:p-6 border-b border-[#F0E4DC] bg-white flex flex-wrap items-center justify-between gap-4 shrink-0">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order ID, customer, phone..."
              className="w-full pl-9 pr-4 py-2 bg-[#FAF1EB]/60 border border-[#F0E4DC] rounded-xl text-xs text-[#332A26] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B]"
            />
            <Search className="w-4 h-4 text-[#8C7E77] absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            <span className="text-xs font-semibold text-[#61524B] shrink-0">Status:</span>
            <button
              onClick={() => setStatusFilter('All')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                statusFilter === 'All'
                  ? 'bg-[#332A26] text-white'
                  : 'bg-white text-[#61524B] border border-[#F0E4DC] hover:bg-[#FAF1EB]'
              }`}
            >
              All ({orders.length})
            </button>
            {STATUS_OPTIONS.map((st) => {
              const count = orders.filter((o) => o.status === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#332A26] text-white'
                      : 'bg-white text-[#61524B] border border-[#F0E4DC] hover:bg-[#FAF1EB]'
                  }`}
                >
                  {st} {count > 0 ? `(${count})` : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Orders List */}
        <div className="overflow-y-auto p-6 space-y-4 flex-1">
          {loading ? (
            <div className="text-center py-16 space-y-3">
              <Sparkles className="w-8 h-8 text-[#9C5D4B] animate-spin mx-auto" />
              <div className="text-sm font-bold text-[#332A26]">Connecting to Firestore live orders...</div>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <div className="text-3xl">📋</div>
              <div className="text-base font-bold text-[#332A26]">No matching orders found</div>
              <p className="text-xs text-[#8C7E77]">
                Try adjusting your search query or status filter.
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const isExpanded = expandedOrderId === order.id;
              const hasPhotos = order.items.some(
                (item) => item.uploadedImages && item.uploadedImages.length > 0
              );

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-[#F0E4DC] shadow-xs hover:border-[#9C5D4B]/40 transition-all overflow-hidden"
                >
                  {/* Order Top Bar */}
                  <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-[#FAF1EB]/40">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#332A26]">
                            {order.orderNumber}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadge(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                          {hasPhotos && (
                            <span className="bg-[#FAF1EB] text-[#7B4232] text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-[#F0E4DC]">
                              <Camera className="w-3 h-3 text-[#9C5D4B]" /> Custom Photos
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#8C7E77] mt-0.5">
                          Placed: {new Date(order.createdAt).toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    {/* Right side: Amount, Print KOT, Status Dropdown & Expand */}
                    <div className="flex items-center gap-2 sm:gap-3">
                      <button
                        onClick={() => handlePrintKOT(order)}
                        title="Print Kitchen Order Ticket (KOT)"
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#FAF1EB] border border-[#F0E4DC] text-[#332A26] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <Printer className="w-3.5 h-3.5 text-[#9C5D4B]" />
                        <span className="hidden sm:inline">Print KOT</span>
                      </button>

                      <div className="text-right">
                        <div className="text-[11px] text-[#8C7E77]">Amount</div>
                        <div className="text-sm sm:text-base font-bold text-[#332A26]">
                          ₹{order.totalAmount.toLocaleString('en-IN')}
                        </div>
                      </div>

                      {/* Status Selector */}
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className="px-2.5 py-1.5 bg-white border border-[#F0E4DC] rounded-xl text-xs font-bold text-[#332A26] focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() =>
                          setExpandedOrderId(isExpanded ? null : order.id)
                        }
                        className="p-2 rounded-xl hover:bg-[#FAF1EB] text-[#61524B] transition-colors cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Quick Summary Row */}
                  <div className="px-5 py-3 border-t border-[#F0E4DC] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#61524B]">
                    <div>
                      <strong className="text-[#332A26]">Customer: </strong>
                      <span>{order.customer.name} ({order.customer.mobile})</span>
                    </div>
                    <div>
                      <strong className="text-[#332A26]">Delivery Slot: </strong>
                      <span>{order.deliveryDate} • {order.deliveryTime}</span>
                    </div>
                    <div>
                      <strong className="text-[#332A26]">Items: </strong>
                      <span>
                        {order.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Full Order Detail */}
                  {isExpanded && (
                    <div className="p-5 border-t border-[#F0E4DC] bg-[#FAF1EB]/30 space-y-4 text-xs animate-in fade-in">
                      
                      {/* Customer Address Details & Direct Non-WhatsApp Communication */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-4 rounded-xl border border-[#F0E4DC]">
                        <div className="space-y-1">
                          <div className="font-bold text-[#332A26] text-sm">Delivery Information</div>
                          <div><strong>Address:</strong> {order.customer.address}</div>
                          {order.customer.landmark && <div><strong>Landmark:</strong> {order.customer.landmark}</div>}
                          <div><strong>Delivery Date:</strong> {order.deliveryDate}</div>
                          <div><strong>Time Slot:</strong> {order.deliveryTime}</div>
                          {order.orderNotes && <div><strong>Customer Notes:</strong> {order.orderNotes}</div>}
                        </div>

                        <div className="space-y-2">
                          <div className="font-bold text-[#332A26] text-sm">Direct Customer Actions</div>
                          <div><strong>Primary Mobile:</strong> {order.customer.mobile}</div>
                          <div><strong>WhatsApp Number:</strong> {order.customer.whatsapp}</div>
                          
                          <div className="pt-1 flex flex-wrap gap-2">
                            <a
                              href={`tel:${order.customer.mobile}`}
                              className="px-3 py-1.5 rounded-lg bg-[#332A26] hover:bg-[#9C5D4B] text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5" /> Call Directly
                            </a>

                            <a
                              href={`sms:${order.customer.mobile}?body=${encodeURIComponent(`Hi ${order.customer.name}, your SP Cake Order #${order.orderNumber} is now ${order.status}. Delivery scheduled for ${order.deliveryDate} (${order.deliveryTime}).`)}`}
                              className="px-3 py-1.5 rounded-lg bg-[#FAF1EB] hover:bg-[#F0E4DC] text-[#332A26] font-bold text-xs flex items-center gap-1.5 border border-[#F0E4DC] transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-[#9C5D4B]" /> Send SMS
                            </a>

                            <a
                              href={`https://wa.me/91${order.customer.whatsapp.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(order.customer.name)},%20this%20is%20SP%20Cake%20Studio%20regarding%20your%20Order%20${order.orderNumber}.`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
                            >
                              <Send className="w-3.5 h-3.5" /> WhatsApp
                            </a>
                          </div>
                        </div>
                      </div>

                      {/* Item Breakdown with Full Photo Inspection */}
                      <div className="space-y-3">
                        <div className="font-bold text-[#332A26] text-sm flex items-center justify-between">
                          <span>Order Items Breakdown</span>
                          <button
                            onClick={() => handlePrintKOT(order)}
                            className="text-xs text-[#9C5D4B] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" /> Print Kitchen Slip
                          </button>
                        </div>

                        <div className="space-y-3">
                          {order.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="bg-white p-4 rounded-xl border border-[#F0E4DC] space-y-3 shadow-xs"
                            >
                              <div className="flex gap-3">
                                <img
                                  src={item.imageUrl || 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=200&q=80'}
                                  alt={item.productName}
                                  className="w-16 h-16 rounded-xl object-cover border border-[#F0E4DC]"
                                />
                                <div className="flex-1">
                                  <div className="flex justify-between font-bold text-sm text-[#332A26]">
                                    <span>{item.productName} (Quantity: {item.quantity})</span>
                                    <span>₹{item.totalPrice.toLocaleString('en-IN')}</span>
                                  </div>
                                  <div className="text-[#61524B] mt-0.5">
                                    <strong>Size:</strong> {item.size} • <strong>Flavour:</strong> {item.flavour} • {item.isEggless ? '🌱 100% Eggless' : '🥚 With Egg'}
                                  </div>
                                  {item.cakeMessage && (
                                    <div className="text-[#7B4232] font-medium bg-[#FAF1EB] px-2 py-1 rounded mt-1 border border-[#F0E4DC]">
                                      🎂 Message on Cake: "{item.cakeMessage}"
                                    </div>
                                  )}
                                  {item.specialInstructions && (
                                    <div className="text-[#61524B] mt-1">
                                      Chef Notes: {item.specialInstructions}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Uploaded Customer Photos / Original Images Inspection */}
                              {item.uploadedImages && item.uploadedImages.length > 0 && (
                                <div className="pt-3 border-t border-[#F0E4DC]">
                                  <div className="text-xs font-bold text-[#7B4232] mb-2 flex items-center gap-1.5">
                                    <Camera className="w-4 h-4 text-[#9C5D4B]" />
                                    <span>Customer Uploaded Original Design Reference ({item.uploadedImages.length}):</span>
                                  </div>
                                  <div className="flex flex-wrap gap-3">
                                    {item.uploadedImages.map((img, photoIdx) => (
                                      <div
                                        key={photoIdx}
                                        onClick={() => setSelectedPhotoPreview(img)}
                                        className="relative w-24 h-24 rounded-xl overflow-hidden border-2 border-[#9C5D4B]/40 hover:border-[#9C5D4B] cursor-pointer group shadow-xs"
                                        title="Click to view full high-res photo"
                                      >
                                        <img
                                          src={img}
                                          alt={`Customer Upload ${photoIdx + 1}`}
                                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-opacity">
                                          View HD
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* High Res Customer Photo Inspection Lightbox */}
        {selectedPhotoPreview && (
          <div
            className="fixed inset-0 z-60 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedPhotoPreview(null)}
          >
            <div className="relative max-w-4xl max-h-[90vh] bg-[#332A26] rounded-2xl overflow-hidden p-2 border border-[#F0E4DC]/20">
              <img
                src={selectedPhotoPreview}
                alt="Full resolution customer design"
                className="max-h-[80vh] w-auto mx-auto object-contain"
              />
              <div className="p-3 flex items-center justify-between text-white text-xs">
                <span>Original Customer Reference (Uncompressed)</span>
                <button
                  onClick={() => setSelectedPhotoPreview(null)}
                  className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-white font-bold cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

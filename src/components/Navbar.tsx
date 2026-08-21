import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Sparkles,
  Cake,
  Search,
  ShieldCheck,
  User,
  LogOut,
  Phone,
  PlusCircle,
  Menu,
  X,
  Palette,
  ClipboardList,
  Clock,
  Bell
} from 'lucide-react';
import { useCart, BAKERY_WHATSAPP_NUMBER } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { CakeCategory, Order } from '../types';
import { CATEGORIES } from '../data/seedProducts';
import { subscribeToOrders } from '../firebase/db';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenCustomCake: () => void;
  onOpenAdminOrders: () => void;
  onOpenAddProduct: () => void;
  onOpenAdminLogin: () => void;
  onOpenTracking?: () => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCart,
  onOpenCustomCake,
  onOpenAdminOrders,
  onOpenAddProduct,
  onOpenAdminLogin,
  onOpenTracking,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}) => {
  const { itemCount, total } = useCart();
  const { user, isAdmin, adminEmail, signInWithGoogle, signOut, logoutAdmin, toggleAdminMode } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  const [pendingOrdersCount, setPendingOrdersCount] = useState<number>(0);

  useEffect(() => {
    const unsubscribe = subscribeToOrders((orders) => {
      const pending = orders.filter((o) => o.status === 'New' || o.status === 'Confirmed' || o.status === 'Preparing').length;
      setPendingOrdersCount(pending);
    });
    return () => unsubscribe();
  }, []);

  const handleTrackOrderClick = () => {
    if (onOpenTracking) {
      onOpenTracking();
    } else {
      const elem = document.getElementById('order-tracking-section');
      if (elem) {
        elem.scrollIntoView({ behavior: 'smooth' });
        const inputElem = document.getElementById('order-tracking-input');
        if (inputElem) {
          setTimeout(() => inputElem.focus(), 400);
        }
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFAF7]/95 backdrop-blur-md border-b border-[#F0E4DC] shadow-xs transition-all">
      {/* Top micro announcement bar */}
      <div className="bg-[#332A26] text-[#F5EAE4] text-xs py-1.5 px-4 text-center font-medium flex items-center justify-between">
        <div className="hidden sm:flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>100% Freshly Baked Daily • Pure Vegetarian / Eggless Options</span>
        </div>
        <div className="mx-auto sm:mx-0 flex items-center gap-3">
          <span>WhatsApp Orders:</span>
          <a
            href={`https://wa.me/91${BAKERY_WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noreferrer"
            className="font-bold text-[#E8A593] hover:text-white flex items-center gap-1 underline underline-offset-2"
          >
            <Phone className="w-3 h-3" /> +91 {BAKERY_WHATSAPP_NUMBER}
          </a>
        </div>
        <div className="hidden md:flex items-center gap-2 text-[#E2D2C9]">
          <span>Same Day 3-Hour Delivery Available</span>
        </div>
      </div>

      {/* Main navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                onSelectCategory('All');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#9C5D4B] to-[#7B4232] flex items-center justify-center text-white shadow-md shadow-[#9C5D4B]/20 group-hover:scale-105 transition-transform">
                <Cake className="w-6 h-6" />
              </div>
              <div>
                <div className="font-serif-display text-2xl font-bold tracking-tight text-[#332A26] group-hover:text-[#9C5D4B] transition-colors">
                  SP
                </div>
                <div className="text-[10px] tracking-widest uppercase font-semibold text-[#9C5D4B]">
                  Artisan Cake Studio
                </div>
              </div>
            </button>
          </div>

          {/* Search bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search flavors, birthday, truffle, photo cakes..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#F0E4DC] rounded-full focus:outline-none focus:ring-2 focus:ring-[#9C5D4B]/20 focus:border-[#9C5D4B] transition-all placeholder:text-[#8C7E77]"
              />
              <Search className="w-4 h-4 text-[#8C7E77] absolute left-3.5 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C7E77] hover:text-[#332A26] text-xs"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Right Action buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Track Order Button */}
            <button
              onClick={handleTrackOrderClick}
              id="btn-track-order-header"
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-[#5E514B] hover:text-[#332A26] bg-[#FAF1EB] hover:bg-[#F5EAE4] border border-[#F0E4DC] transition-all cursor-pointer"
              title="Track real-time order status"
            >
              <Clock className="w-3.5 h-3.5 text-[#9C5D4B]" />
              <span>Track Order</span>
            </button>

            {/* Custom Cake Button */}
            <button
              onClick={onOpenCustomCake}
              id="btn-custom-cake-header"
              className="hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#F7EBE4] text-[#7B4232] hover:bg-[#F0DDD2] border border-[#E8D4C8] transition-all hover:shadow-xs group cursor-pointer"
            >
              <Palette className="w-4 h-4 text-[#9C5D4B] group-hover:rotate-12 transition-transform" />
              <span>Custom Cake Studio</span>
              <span className="bg-[#9C5D4B] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                AI + Photo
              </span>
            </button>

            {/* Admin toggle badge / menu */}
            <div className="relative">
              <button
                onClick={() => {
                  if (!isAdmin) {
                    onOpenAdminLogin();
                  } else {
                    setShowAdminMenu(!showAdminMenu);
                  }
                }}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                  isAdmin
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-xs'
                    : 'bg-white text-[#5E514B] border-[#F0E4DC] hover:bg-[#FBF4F0]'
                }`}
                title={isAdmin ? `Admin Mode Active (${adminEmail || 'SP@GMAIL.COM'})` : 'Sign in as SP Admin'}
              >
                <ShieldCheck className={`w-3.5 h-3.5 ${isAdmin ? 'text-emerald-600' : 'text-[#8C7E77]'}`} />
                <span className="hidden sm:inline font-bold">
                  {isAdmin ? 'SP Admin' : 'Admin Login'}
                </span>
                {isAdmin && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
                {pendingOrdersCount > 0 && (
                  <span className="bg-rose-600 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full animate-pulse">
                    {pendingOrdersCount}
                  </span>
                )}
              </button>

              {isAdmin && showAdminMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#F0E4DC] p-2.5 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-3 py-2 border-b border-[#F0E4DC]">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-[#332A26]">SP Admin Console</div>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">Active</span>
                    </div>
                    <div className="text-[11px] font-mono text-[#7B4232] truncate mt-0.5">
                      {adminEmail || 'SP@GMAIL.COM'}
                    </div>
                  </div>
                  <div className="py-1 space-y-1">
                    <button
                      onClick={() => {
                        onOpenAdminOrders();
                        setShowAdminMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between hover:bg-[#F7EBE4] text-[#7B4232] font-medium cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-[#9C5D4B]" />
                        <span>Orders Dashboard</span>
                      </div>
                      {pendingOrdersCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px]">
                          {pendingOrdersCount} pending
                        </span>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        onOpenAddProduct();
                        setShowAdminMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2 hover:bg-[#F7EBE4] text-[#7B4232] font-medium cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4 text-[#9C5D4B]" />
                      <span>Add New Cake</span>
                    </button>

                    <button
                      onClick={() => {
                        onOpenAdminLogin();
                        setShowAdminMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2 hover:bg-[#FAF4F0] text-[#5E514B] font-medium cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#8C7E77]" />
                      <span>Admin Account Info</span>
                    </button>

                    <div className="pt-1 border-t border-[#F0E4DC]">
                      <button
                        onClick={async () => {
                          await logoutAdmin();
                          setShowAdminMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2 hover:bg-rose-50 text-rose-700 font-medium cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-rose-600" />
                        <span>Log Out Admin</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User Auth */}
            {user ? (
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#F0E4DC]">
                <span className="text-xs text-[#5E514B] truncate max-w-[120px]">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
                <button
                  onClick={signOut}
                  title="Sign out"
                  className="p-1.5 rounded-full hover:bg-[#F7EBE4] text-[#8C7E77] hover:text-[#332A26]"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-full text-xs text-[#5E514B] hover:bg-[#F7EBE4] border border-[#F0E4DC] transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#8C7E77]" />
                <span>Sign In</span>
              </button>
            )}

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              id="btn-cart-header"
              className="relative flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full bg-[#332A26] hover:bg-[#9C5D4B] text-white transition-all shadow-md shadow-[#332A26]/10 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#F0DDD2]" />
              <span className="text-xs font-bold">
                {itemCount > 0 ? `₹${total.toLocaleString('en-IN')}` : 'Cart'}
              </span>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#9C5D4B] text-white text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-stone-600 hover:bg-stone-100 md:hidden"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search & Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-amber-100 space-y-3 animate-in fade-in">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search cakes..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-amber-50 border border-amber-200 rounded-full focus:outline-none"
              />
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  handleTrackOrderClick();
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#FAF1EB] text-[#7B4232] border border-[#F0E4DC] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Clock className="w-4 h-4 text-[#9C5D4B]" /> Track Order
              </button>
              <button
                onClick={() => {
                  onOpenCustomCake();
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold flex items-center justify-center gap-2"
              >
                <Palette className="w-4 h-4" /> Custom Cake
              </button>
              <button
                onClick={() => {
                  if (isAdmin) {
                    onOpenAdminOrders();
                  } else {
                    onOpenAdminLogin();
                  }
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                  isAdmin
                    ? 'bg-emerald-800 text-white'
                    : 'bg-[#332A26] text-white'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                <span>{isAdmin ? 'Orders' : 'Admin'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2">
              <button
                onClick={() => {
                  onSelectCategory('All');
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  selectedCategory === 'All'
                    ? 'bg-amber-700 text-white'
                    : 'bg-stone-100 text-stone-700'
                }`}
              >
                All Cakes
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    onSelectCategory(cat);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    selectedCategory === cat
                      ? 'bg-amber-700 text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

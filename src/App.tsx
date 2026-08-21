import React, { useState, useEffect, useMemo } from 'react';
import { CakeProduct, Order, CakeCategory, OrderStatus } from './types';
import {
  subscribeToProducts,
  ensureProductsSeeded,
  getRecentLocalOrders,
  subscribeToOrderByIdOrNumber
} from './firebase/db';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { CategoryFilter } from './components/CategoryFilter';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CustomCakeOrderModal } from './components/CustomCakeOrderModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { AdminProductModal } from './components/AdminProductModal';
import { AdminOrdersView } from './components/AdminOrdersView';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AIInspirationStudio } from './components/AIInspirationStudio';
import { OrderTrackingSection } from './components/OrderTrackingSection';
import { Footer } from './components/Footer';

import {
  Sparkles,
  Plus,
  AlertCircle,
  ShoppingBag,
  Palette,
  Upload,
  Clock,
  ChevronRight,
  X,
  ChefHat,
  Truck,
  CheckCircle2,
  PackageCheck
} from 'lucide-react';

function MainApp() {
  const { isAdmin } = useAuth();

  // Real-time products from Firestore
  const [products, setProducts] = useState<CakeProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);

  // Filters & Search
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [egglessOnly, setEgglessOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  // Modals
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<CakeProduct | null>(null);
  const [isCustomCakeModalOpen, setIsCustomCakeModalOpen] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string>('');
  const [activeLiveOrder, setActiveLiveOrder] = useState<Order | null>(null);
  const [isFloatingTrackerDismissed, setIsFloatingTrackerDismissed] = useState<boolean>(false);
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState<boolean>(false);
  const [isAdminOrdersOpen, setIsAdminOrdersOpen] = useState<boolean>(false);
  const [productToEdit, setProductToEdit] = useState<CakeProduct | null>(null);
  const [isAdminProductModalOpen, setIsAdminProductModalOpen] = useState<boolean>(false);

  // Real-time Firestore sync listener for products
  useEffect(() => {
    ensureProductsSeeded();
    const unsubscribe = subscribeToProducts((liveProducts) => {
      setProducts(liveProducts);
      setLoadingProducts(false);
    });
    return () => unsubscribe();
  }, []);

  // Automatic Order Tracking Initialization on App Mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlTrack = urlParams.get('track') || urlParams.get('order') || urlParams.get('orderId');
    const hashTrack = window.location.hash.startsWith('#track-')
      ? window.location.hash.replace('#track-', '')
      : '';

    const recents = getRecentLocalOrders();
    const targetOrderId = urlTrack || hashTrack || (recents.length > 0 ? recents[0].orderNumber || recents[0].id : '');

    if (targetOrderId) {
      setTrackingOrderId(targetOrderId);
    }
  }, []);

  // Live subscription to active tracking order to power the floating live status pill
  useEffect(() => {
    if (!trackingOrderId) {
      setActiveLiveOrder(null);
      return;
    }

    const unsubscribe = subscribeToOrderByIdOrNumber(trackingOrderId, (order) => {
      if (order) {
        setActiveLiveOrder(order);
      }
    });

    return () => unsubscribe();
  }, [trackingOrderId]);

  // Category counts
  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category Filter
        if (selectedCategory !== 'All' && p.category !== selectedCategory) {
          return false;
        }
        // Eggless Filter
        if (egglessOnly && !p.isEggless) {
          return false;
        }
        // Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchDesc = p.description?.toLowerCase().includes(q);
          const matchFlavour = p.flavours?.some((f) => f.toLowerCase().includes(q));
          const matchCat = p.category.toLowerCase().includes(q);
          if (!matchName && !matchDesc && !matchFlavour && !matchCat) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        // Default: featured first, then popular, then id
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        if (a.isPopular && !b.isPopular) return -1;
        if (!a.isPopular && b.isPopular) return 1;
        return 0;
      });
  }, [products, selectedCategory, egglessOnly, searchQuery, sortBy]);

  // Handler shortcuts
  const handleOpenProductDetail = (prod: CakeProduct) => {
    setSelectedProductForDetail(prod);
  };

  const handleEditProduct = (prod: CakeProduct) => {
    setProductToEdit(prod);
    setIsAdminProductModalOpen(true);
  };

  const handleAddNewProduct = () => {
    setProductToEdit(null);
    setIsAdminProductModalOpen(true);
  };

  const handleOrderNowHero = () => {
    const catalogElem = document.getElementById('cake-catalogue-section');
    if (catalogElem) {
      catalogElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTracking = () => {
    const el = document.getElementById('order-tracking-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FFFAF7] text-[#332A26] flex flex-col selection:bg-[#F0E4DC] selection:text-[#9C5D4B]">
      
      {/* Top Navigation */}
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenCustomCake={() => setIsCustomCakeModalOpen(true)}
        onOpenAdminOrders={() => setIsAdminOrdersOpen(true)}
        onOpenAddProduct={handleAddNewProduct}
        onOpenAdminLogin={() => setIsAdminLoginModalOpen(true)}
        onOpenTracking={scrollToTracking}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Hero Banner with Order Now, Customize Cake, and Upload Design CTAs */}
      <HeroBanner
        onOrderNow={handleOrderNowHero}
        onCustomizeCake={() => setIsCustomCakeModalOpen(true)}
        onUploadDesign={() => setIsCustomCakeModalOpen(true)}
      />

      {/* Main Container */}
      <main id="cake-catalogue-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        
        {/* Section Heading with Admin Add Cake Button */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Gourmet Bakery Collection</span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
              {selectedCategory === 'All' ? 'Artisan Celebration Cakes' : selectedCategory}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={handleAddNewProduct}
                className="px-4 py-2 rounded-full bg-stone-900 hover:bg-amber-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-300" /> Add New Cake
              </button>
            )}

            <button
              onClick={() => setIsCustomCakeModalOpen(true)}
              className="px-4 py-2 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition-all border border-amber-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Palette className="w-4 h-4 text-amber-700" /> Custom Cake Studio
            </button>
          </div>
        </div>

        {/* Category Filters & Eggless Switch */}
        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          egglessOnly={egglessOnly}
          onToggleEggless={() => setEgglessOnly(!egglessOnly)}
          sortBy={sortBy}
          onSortChange={setSortBy}
          countsByCategory={countsByCategory}
          totalCount={filteredProducts.length}
        />

        {/* Products Grid */}
        {loadingProducts ? (
          <div className="py-24 text-center space-y-3">
            <Sparkles className="w-10 h-10 text-amber-600 animate-spin mx-auto" />
            <div className="font-serif-display text-2xl font-bold text-stone-800">
              Loading Artisan Bakery Catalogue...
            </div>
            <p className="text-xs text-stone-500">
              Synchronizing fresh cake items from live database.
            </p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-3xl border border-stone-200 p-8 space-y-4 max-w-lg mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-800 flex items-center justify-center mx-auto text-2xl">
              🎂
            </div>
            <div className="space-y-1">
              <h3 className="font-serif-display text-xl font-bold text-stone-900">
                No cakes match your criteria
              </h3>
              <p className="text-xs text-stone-500">
                Try clearing search terms, or design a custom cake in our custom studio.
              </p>
            </div>
            <div className="flex justify-center gap-2 pt-2">
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                  setEgglessOnly(false);
                }}
                className="px-4 py-2 rounded-full bg-stone-900 text-white text-xs font-bold hover:bg-stone-800"
              >
                Reset Filters
              </button>
              <button
                onClick={() => setIsCustomCakeModalOpen(true)}
                className="px-4 py-2 rounded-full bg-amber-100 text-amber-900 text-xs font-bold hover:bg-amber-200"
              >
                Custom Cake Studio
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={handleOpenProductDetail}
                onEditProduct={handleEditProduct}
                onQuickUploadPhoto={(p) => setSelectedProductForDetail(p)}
              />
            ))}
          </div>
        )}

        {/* AI Inspiration Studio (Gemini Inscription writer & portion calculator) */}
        <AIInspirationStudio
          onOpenCustomCake={() => setIsCustomCakeModalOpen(true)}
        />

      </main>

      {/* Real-time Order Tracking Section on Homepage (Automatic Sync & Detection) */}
      <OrderTrackingSection
        initialOrderId={trackingOrderId}
        onOrderFound={(order) => setActiveLiveOrder(order)}
      />

      {/* Persistent Floating Live Order Status Pill (Automatic Tracking) */}
      {activeLiveOrder && !isFloatingTrackerDismissed && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 animate-in slide-in-from-bottom-5">
          <div className="bg-[#2B221E] text-white p-3 sm:p-3.5 rounded-2xl shadow-2xl border border-[#9C5D4B]/40 flex items-center justify-between gap-3">
            <div
              onClick={scrollToTracking}
              className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#9C5D4B] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                {activeLiveOrder.status === 'Preparing' ? (
                  <ChefHat className="w-5 h-5 text-amber-200 animate-pulse" />
                ) : activeLiveOrder.status === 'Out for Delivery' ? (
                  <Truck className="w-5 h-5 text-purple-200 animate-bounce" />
                ) : activeLiveOrder.status === 'Delivered' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                ) : (
                  <PackageCheck className="w-5 h-5 text-[#F0DDD2]" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-mono font-bold text-[#F0DDD2]">
                    #{activeLiveOrder.orderNumber}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[11px] font-bold text-amber-300">
                    {activeLiveOrder.status}
                  </span>
                </div>
                <div className="text-[11px] text-[#D8C6BD] truncate">
                  Delivery: {activeLiveOrder.deliveryDate} ({activeLiveOrder.deliveryTime})
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={scrollToTracking}
                className="px-2.5 py-1.5 rounded-xl bg-[#9C5D4B] hover:bg-[#B36E5B] text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>Track</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsFloatingTrackerDismissed(true)}
                title="Minimize banner"
                className="p-1.5 text-[#A89890] hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      
      {/* 1. Product Detail & Customizer Modal */}
      <ProductDetailModal
        product={selectedProductForDetail}
        onClose={() => setSelectedProductForDetail(null)}
        onOpenAdminEdit={handleEditProduct}
      />

      {/* 2. Custom Cake Studio (Upload Photo & AI Concept Visualizer) */}
      <CustomCakeOrderModal
        isOpen={isCustomCakeModalOpen}
        onClose={() => setIsCustomCakeModalOpen(false)}
        onProceedToCheckout={() => {
          setIsCustomCakeModalOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* 3. Slide-out Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        onOpenCustomCake={() => {
          setIsCartOpen(false);
          setIsCustomCakeModalOpen(true);
        }}
      />

      {/* 4. Checkout Details & Dispatch Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderCompleted={(order) => {
          setCompletedOrder(order);
          setTrackingOrderId(order.orderNumber || order.id);
          setIsFloatingTrackerDismissed(false);
          // Set automatic URL tracking
          try {
            const url = new URL(window.location.href);
            url.searchParams.set('track', order.orderNumber);
            window.history.replaceState({}, '', url.toString());
          } catch (e) {}
        }}
      />

      {/* 5. Order Success Confirmation Modal */}
      <OrderSuccessModal
        order={completedOrder}
        onClose={() => setCompletedOrder(null)}
        onTrackOrder={(orderId) => {
          setTrackingOrderId(orderId);
          setIsFloatingTrackerDismissed(false);
          scrollToTracking();
        }}
      />

      {/* 6. Admin Product Modal (Add/Edit Cake) */}
      <AdminProductModal
        isOpen={isAdminProductModalOpen}
        onClose={() => setIsAdminProductModalOpen(false)}
        productToEdit={productToEdit}
        onProductSaved={() => {
          // Handled by Firestore snapshot listener
        }}
      />

      {/* 7. Admin Orders Dashboard */}
      <AdminOrdersView
        isOpen={isAdminOrdersOpen}
        onClose={() => setIsAdminOrdersOpen(false)}
      />

      {/* 8. Admin Credentials Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginModalOpen}
        onClose={() => setIsAdminLoginModalOpen(false)}
        onOpenAdminOrders={() => setIsAdminOrdersOpen(true)}
        onOpenAddProduct={handleAddNewProduct}
      />

      {/* Footer */}
      <Footer
        onSelectCategory={setSelectedCategory}
        onOpenCustomCake={() => setIsCustomCakeModalOpen(true)}
        onOpenTracking={scrollToTracking}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainApp />
      </CartProvider>
    </AuthProvider>
  );
}


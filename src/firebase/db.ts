import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './config';
import { CakeProduct, Order, OrderStatus, CustomerDetails, CartItem } from '../types';
import { INITIAL_PRODUCTS } from '../data/seedProducts';

export const BAKERY_WHATSAPP_NUMBER = '8017279378';

const PRODUCTS_COLLECTION = 'products';
const ORDERS_COLLECTION = 'orders';

let isSeedingInProgress = false;

// Helper: Seed initial products if collection is empty
export async function ensureProductsSeeded() {
  if (isSeedingInProgress) return;
  isSeedingInProgress = true;
  try {
    const productsRef = collection(db, PRODUCTS_COLLECTION);
    const snapshot = await getDocs(productsRef);
    if (snapshot.empty) {
      console.log('Seeding initial bakery products into Firestore...');
      for (const prod of INITIAL_PRODUCTS) {
        await setDoc(doc(db, PRODUCTS_COLLECTION, prod.id), {
          ...prod,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
      console.log('Seeding complete.');
    }
  } catch (err: any) {
    console.warn('Initial product verification notice:', err?.message || err);
  } finally {
    isSeedingInProgress = false;
  }
}

// Real-time products listener
export function subscribeToProducts(onUpdate: (products: CakeProduct[]) => void) {
  const productsRef = collection(db, PRODUCTS_COLLECTION);
  return onSnapshot(
    productsRef,
    (snapshot) => {
      if (snapshot.empty) {
        // If empty, return initial products and trigger seed in background
        onUpdate(INITIAL_PRODUCTS);
        ensureProductsSeeded();
        return;
      }
      const products: CakeProduct[] = snapshot.docs.map((docSnap) => ({
        ...(docSnap.data() as CakeProduct),
        id: docSnap.id
      }));
      onUpdate(products);
    },
    (error) => {
      console.warn('Firestore products listener error, falling back to local dataset:', error);
      onUpdate(INITIAL_PRODUCTS);
    }
  );
}

// Admin: Add new product
export async function saveProduct(product: Omit<CakeProduct, 'id'> & { id?: string }): Promise<string> {
  const id = product.id || `prod-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
  const productDocRef = doc(db, PRODUCTS_COLLECTION, id);
  const now = new Date().toISOString();
  
  const payload = {
    ...product,
    id,
    updatedAt: now,
    createdAt: (product as any).createdAt || now
  };

  const cleanedPayload = JSON.parse(JSON.stringify(cleanFirestoreData(payload)));
  await setDoc(productDocRef, cleanedPayload, { merge: true });
  return id;
}

// Admin: Delete product
export async function removeProduct(productId: string): Promise<void> {
  const productDocRef = doc(db, PRODUCTS_COLLECTION, productId);
  await deleteDoc(productDocRef);
}

// Recursively clean undefined values to prevent Firestore unsupported field value errors
export function cleanFirestoreData<T>(obj: T): T {
  if (obj === undefined) {
    return null as unknown as T;
  }
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj
      .filter((item) => item !== undefined)
      .map((item) => cleanFirestoreData(item)) as unknown as T;
  }
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = cleanFirestoreData(value);
    }
  }
  return cleaned as T;
}

// Local Storage helpers for customer order history & tracking resilience
const LOCAL_ORDERS_KEY = 'sd_placed_orders';

export function getRecentLocalOrders(): Order[] {
  try {
    const saved = localStorage.getItem(LOCAL_ORDERS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveRecentLocalOrder(order: Order): void {
  try {
    const existing = getRecentLocalOrders();
    const filtered = existing.filter((o) => o.id !== order.id && o.orderNumber !== order.orderNumber);
    const updated = [order, ...filtered].slice(0, 10);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Could not save order locally:', e);
  }
}

// Customer: Save new order
export async function submitOrder(orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>): Promise<Order> {
  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `SD-${dateStr}-${rand}`;
  const orderId = `order-${Date.now()}`;
  const now = new Date().toISOString();

  // Sanitize customer data so no property is undefined
  const sanitizedCustomer: CustomerDetails = {
    name: orderData.customer?.name || '',
    mobile: orderData.customer?.mobile || '',
    whatsapp: orderData.customer?.whatsapp || orderData.customer?.mobile || '',
    address: orderData.customer?.address || '',
    landmark: orderData.customer?.landmark || '',
    email: orderData.customer?.email || '',
    deliveryDate: orderData.customer?.deliveryDate || orderData.deliveryDate || '',
    preferredDeliveryTime: orderData.customer?.preferredDeliveryTime || orderData.deliveryTime || '',
    orderNotes: orderData.customer?.orderNotes || orderData.orderNotes || '',
  };

  const sanitizedItems: CartItem[] = (orderData.items || []).map((item) => ({
    id: item.id || `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    productId: item.productId || 'custom',
    productName: item.productName || 'Artisan Cake',
    imageUrl: item.imageUrl || '',
    size: item.size || '1.0 kg',
    flavour: item.flavour || 'Standard',
    isEggless: Boolean(item.isEggless),
    quantity: Number(item.quantity) || 1,
    unitPrice: Number(item.unitPrice) || 0,
    totalPrice: Number(item.totalPrice) || (Number(item.unitPrice) || 0) * (Number(item.quantity) || 1),
    cakeMessage: item.cakeMessage || '',
    specialInstructions: item.specialInstructions || '',
    uploadedImages: item.uploadedImages || [],
    shape: item.shape || 'Round',
    colorTheme: item.colorTheme || '',
    isCustomCake: Boolean(item.isCustomCake),
    customDesignReference: item.customDesignReference || '',
  }));

  const newOrder: Order = {
    ...orderData,
    id: orderId,
    orderNumber,
    customer: sanitizedCustomer,
    items: sanitizedItems,
    deliveryDate: orderData.deliveryDate || sanitizedCustomer.deliveryDate || '',
    deliveryTime: orderData.deliveryTime || sanitizedCustomer.preferredDeliveryTime || '',
    orderNotes: orderData.orderNotes || sanitizedCustomer.orderNotes || '',
    subtotal: Number(orderData.subtotal) || 0,
    deliveryFee: Number(orderData.deliveryFee) || 0,
    totalAmount: Number(orderData.totalAmount) || 0,
    status: orderData.status || 'New',
    paymentMethod: orderData.paymentMethod || 'Cash / UPI on Delivery',
    whatsappSentTo: orderData.whatsappSentTo || BAKERY_WHATSAPP_NUMBER,
    createdAt: now,
    updatedAt: now,
  };

  // 1. Immediately store to local history
  saveRecentLocalOrder(newOrder);

  // 2. Clean and save to Firestore
  try {
    const rawCleaned = cleanFirestoreData(newOrder);
    const cleanedOrder = JSON.parse(JSON.stringify(rawCleaned));
    const orderDocRef = doc(db, ORDERS_COLLECTION, orderId);
    await setDoc(orderDocRef, cleanedOrder);
  } catch (err: any) {
    console.warn('Firestore setDoc notice (order preserved locally):', err?.message || err);
  }

  // 3. Automated server dispatch notification (logs and notifies owner without requiring WhatsApp)
  try {
    fetch('/api/orders/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order: newOrder }),
    }).catch((e) => console.warn('Background notify call completed:', e));
  } catch (e) {
    // Non-blocking
  }

  return newOrder;
}

// Tracking: Look up order by Order ID, Order Number, or Customer Mobile Phone
export async function findOrderByNumberOrId(queryStr: string): Promise<Order | null> {
  const normalized = queryStr.trim();
  if (!normalized) return null;

  // 1. Check local storage first for instant response
  const localOrders = getRecentLocalOrders();
  const localMatch = localOrders.find(
    (o) =>
      o.orderNumber.toLowerCase() === normalized.toLowerCase() ||
      o.id.toLowerCase() === normalized.toLowerCase() ||
      o.customer.mobile.replace(/\D/g, '') === normalized.replace(/\D/g, '') ||
      o.customer.whatsapp.replace(/\D/g, '') === normalized.replace(/\D/g, '')
  );

  try {
    const ordersRef = collection(db, ORDERS_COLLECTION);
    
    // Direct ID doc get
    if (normalized.startsWith('order-')) {
      const docRef = doc(db, ORDERS_COLLECTION, normalized);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const order = { ...(docSnap.data() as Order), id: docSnap.id };
        saveRecentLocalOrder(order);
        return order;
      }
    }

    // Query by orderNumber
    const snap = await getDocs(ordersRef);
    const allOrders: Order[] = snap.docs.map((d) => ({
      ...(d.data() as Order),
      id: d.id,
    }));

    const match = allOrders.find(
      (o) =>
        o.orderNumber?.toLowerCase() === normalized.toLowerCase() ||
        o.id?.toLowerCase() === normalized.toLowerCase() ||
        o.customer?.mobile?.replace(/\D/g, '') === normalized.replace(/\D/g, '') ||
        o.customer?.whatsapp?.replace(/\D/g, '') === normalized.replace(/\D/g, '')
    );

    if (match) {
      saveRecentLocalOrder(match);
      return match;
    }
  } catch (err) {
    console.warn('Error querying Firestore for order tracking:', err);
  }

  return localMatch || null;
}

// Tracking: Real-time listener for a single order
export function subscribeToOrderByIdOrNumber(
  identifier: string,
  onUpdate: (order: Order | null) => void
): () => void {
  const normalized = identifier.trim();
  if (!normalized) {
    onUpdate(null);
    return () => {};
  }

  const ordersRef = collection(db, ORDERS_COLLECTION);
  const q = query(ordersRef);

  return onSnapshot(
    q,
    (snapshot) => {
      const allOrders: Order[] = snapshot.docs.map((d) => ({
        ...(d.data() as Order),
        id: d.id,
      }));

      const match = allOrders.find(
        (o) =>
          o.orderNumber?.toLowerCase() === normalized.toLowerCase() ||
          o.id?.toLowerCase() === normalized.toLowerCase() ||
          o.customer?.mobile?.replace(/\D/g, '') === normalized.replace(/\D/g, '') ||
          o.customer?.whatsapp?.replace(/\D/g, '') === normalized.replace(/\D/g, '')
      );

      if (match) {
        saveRecentLocalOrder(match);
        onUpdate(match);
      } else {
        // Check local storage fallback
        const local = getRecentLocalOrders().find(
          (o) =>
            o.orderNumber.toLowerCase() === normalized.toLowerCase() ||
            o.id.toLowerCase() === normalized.toLowerCase() ||
            o.customer.mobile.replace(/\D/g, '') === normalized.replace(/\D/g, '')
        );
        onUpdate(local || null);
      }
    },
    (err) => {
      console.warn('Order subscription notice:', err);
      // Fallback
      findOrderByNumberOrId(normalized).then(onUpdate);
    }
  );
}

// Admin: Subscribe to all orders
export function subscribeToOrders(onUpdate: (orders: Order[]) => void) {
  const ordersRef = collection(db, ORDERS_COLLECTION);
  const q = query(ordersRef);

  return onSnapshot(
    q,
    (snapshot) => {
      const orders: Order[] = snapshot.docs.map((docSnap) => ({
        ...(docSnap.data() as Order),
        id: docSnap.id
      }));
      // Sort orders descending by createdAt
      orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(orders);
    },
    (err) => {
      console.error('Firestore orders subscription error:', err);
    }
  );
}

// Admin: Update order status
export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const orderDocRef = doc(db, ORDERS_COLLECTION, orderId);
  await updateDoc(orderDocRef, {
    status,
    updatedAt: new Date().toISOString()
  });
}

// Admin: Update general order details
export async function updateOrderDetails(orderId: string, updates: Partial<Order>): Promise<void> {
  const orderDocRef = doc(db, ORDERS_COLLECTION, orderId);
  await updateDoc(orderDocRef, {
    ...updates,
    updatedAt: new Date().toISOString()
  });
}

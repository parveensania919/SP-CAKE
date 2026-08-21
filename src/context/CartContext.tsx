import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, CustomerDetails, Order } from '../types';

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'id' | 'totalPrice'>) => void;
  updateQuantity: (id: string, delta: number) => void;
  updateItemCustomization: (id: string, updates: Partial<CartItem>) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  subtotal: number;
  deliveryFee: number;
  total: number;
  itemCount: number;
  generateWhatsAppLink: (order: Order) => string;
  generateWhatsAppMessage: (order: Order) => string;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const BAKERY_WHATSAPP_NUMBER = '8017279378'; // Primary WhatsApp order dispatch number

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('sd_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sd_cart', JSON.stringify(items));
    } catch (e) {
      console.warn('Unable to persist cart in local storage:', e);
    }
  }, [items]);

  const addItem = (item: Omit<CartItem, 'id' | 'totalPrice'>) => {
    const id = `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const totalPrice = item.unitPrice * item.quantity;
    
    setItems((prev) => [...prev, { ...item, id, totalPrice }]);
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return null;
            return {
              ...item,
              quantity: nextQty,
              totalPrice: item.unitPrice * nextQty,
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const updateItemCustomization = (id: string, updates: Partial<CartItem>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated = { ...item, ...updates };
          const qty = updated.quantity || item.quantity;
          const unitP = updated.unitPrice || item.unitPrice;
          return {
            ...updated,
            quantity: qty,
            unitPrice: unitP,
            totalPrice: unitP * qty,
          };
        }
        return item;
      })
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setItems([]);
  };

  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const deliveryFee = subtotal > 1500 || subtotal === 0 ? 0 : 79; // Free delivery above 1500
  const total = subtotal + deliveryFee;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const generateWhatsAppMessage = (order: Order): string => {
    const lines: string[] = [
      `🍰 *NEW CAKE ORDER CONFIRMATION* 🍰`,
      `━━━━━━━━━━━━━━━━━━━━━━`,
      `*Order ID:* ${order.orderNumber}`,
      `*Customer Name:* ${order.customer.name}`,
      `*Phone/Mobile:* ${order.customer.mobile}`,
      `*WhatsApp:* ${order.customer.whatsapp}`,
      `*Delivery Address:* ${order.customer.address}`,
      order.customer.landmark ? `*Landmark:* ${order.customer.landmark}` : null,
      `*Delivery Date:* ${order.deliveryDate}`,
      `*Preferred Time:* ${order.deliveryTime}`,
      `━━━━━━━━━━━━━━━━━━━━━━`,
      `*ORDERED ITEMS (${order.items.length}):*`,
    ].filter(Boolean) as string[];

    order.items.forEach((item, index) => {
      lines.push(
        `\n🎂 *Item ${index + 1}: ${item.productName}*`,
        `  • *Quantity:* ${item.quantity}`,
        `  • *Size/Weight:* ${item.size}`,
        `  • *Flavour:* ${item.flavour}`,
        `  • *Dietary:* ${item.isEggless ? '🌱 100% Eggless' : '🥚 With Egg'}`,
        item.shape ? `  • *Shape:* ${item.shape}` : null,
        item.colorTheme ? `  • *Color Theme:* ${item.colorTheme}` : null,
        item.cakeMessage ? `  • *Cake Message:* "${item.cakeMessage}"` : `  • *Cake Message:* (None)`,
        item.specialInstructions ? `  • *Special Instructions:* ${item.specialInstructions}` : null,
        item.uploadedImages && item.uploadedImages.length > 0
          ? `  • *Design Photos:* 📸 ${item.uploadedImages.length} Reference image(s) attached`
          : null,
        `  • *Price:* ₹${item.totalPrice.toLocaleString('en-IN')}`
      );
    });

    lines.push(
      `\n━━━━━━━━━━━━━━━━━━━━━━`,
      order.orderNotes ? `*Order Notes:* ${order.orderNotes}` : null,
      `*Subtotal:* ₹${order.subtotal.toLocaleString('en-IN')}`,
      `*Delivery Charge:* ${order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}`,
      `*TOTAL AMOUNT:* *₹${order.totalAmount.toLocaleString('en-IN')}*`,
      `*Payment:* Pay on Delivery / UPI upon confirmation`,
      `━━━━━━━━━━━━━━━━━━━━━━`,
      `✨ _SP Cake Studio • WhatsApp Dispatch 8017279378_`
    );

    return lines.filter((l) => l !== null).join('\n');
  };

  const generateWhatsAppLink = (order: Order): string => {
    const rawMessage = generateWhatsAppMessage(order);
    const encoded = encodeURIComponent(rawMessage);
    // WhatsApp format with India country code prefix: 91 + 8017279378 (compatible with WhatsApp Web & Mobile)
    return `https://api.whatsapp.com/send?phone=91${BAKERY_WHATSAPP_NUMBER}&text=${encoded}`;
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        updateItemCustomization,
        removeItem,
        clearCart,
        subtotal,
        deliveryFee,
        total,
        itemCount,
        generateWhatsAppLink,
        generateWhatsAppMessage,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

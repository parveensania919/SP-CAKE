export type CakeCategory =
  | 'Birthday Cakes'
  | 'Anniversary Cakes'
  | 'Wedding Cakes'
  | 'Photo Cakes'
  | 'Chocolate Cakes'
  | 'Customized Cakes'
  | 'Theme Cakes'
  | 'Other Cakes';

export interface CakeProduct {
  id: string;
  name: string;
  category: CakeCategory;
  price: number; // Base price for standard weight (e.g., 0.5kg or 1kg)
  description: string;
  ingredients: string;
  imageUrl: string;
  galleryImages?: string[];
  sizes: string[];
  flavours: string[];
  isEggless: boolean;
  allowEggChoice?: boolean; // Can user pick Egg or Eggless
  isCustomizable: boolean;
  isPhotoCake: boolean;
  isFeatured?: boolean;
  isPopular?: boolean;
  isNewArrival?: boolean;
  inStock: boolean;
  rating?: number;
  reviewsCount?: number;
  shapes?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  id: string; // Unique cart item key
  productId: string;
  productName: string;
  imageUrl: string;
  size: string;
  flavour: string;
  isEggless: boolean;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  cakeMessage?: string;
  specialInstructions?: string;
  uploadedImages: string[]; // Original uploaded photos
  shape?: string;
  colorTheme?: string;
  isCustomCake?: boolean;
  customDesignReference?: string;
}

export interface CustomerDetails {
  name: string;
  mobile: string;
  whatsapp: string;
  address: string;
  landmark?: string;
  email?: string;
  deliveryDate: string;
  preferredDeliveryTime: string;
  orderNotes?: string;
}

export type OrderStatus =
  | 'New'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  customer: CustomerDetails;
  items: CartItem[];
  deliveryDate: string;
  deliveryTime: string;
  orderNotes?: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: string;
  whatsappSentTo: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIAnalysisResult {
  detectedTheme?: string;
  style?: string;
  suggestedShape?: string;
  colorPalette?: string[];
  recommendedFlavours?: string[];
  designHighlights?: string[];
  estimatedWeight?: string;
  bakeryNotes?: string;
}

export interface CustomCakeOrderDraft {
  referenceImages: string[];
  size: string;
  flavour: string;
  shape: string;
  colorTheme: string;
  cakeMessage: string;
  specialInstructions: string;
  deliveryDate: string;
  preferredDeliveryTime: string;
  isEggless: boolean;
  quantity: number;
  estimatedPrice: number;
  aiConceptUrl?: string;
}

/* ============================================
   REMO.MA — Global TypeScript Types
   ============================================ */

// ---- Localisation ----
export type Locale = 'fr' | 'ar';
export type Direction = 'ltr' | 'rtl';

export interface LocalizedString {
  fr: string;
  ar: string;
}

// ---- Category ----
export interface Category {
  id: string;
  slug: string;
  name: LocalizedString;
  description?: LocalizedString;
  imageUrl: string;
  icon?: string;
  parentId?: string;
  children?: Category[];
  productCount?: number;
  featured?: boolean;
  sortOrder?: number;
}

// ---- Product ----
export type ProductStatus = 'active' | 'inactive' | 'out_of_stock' | 'draft';

export interface ProductVariant {
  id: string;
  name: LocalizedString;
  value: string;
  price?: number;          // override base price if different
  stock: number;
  sku?: string;
  imageUrl?: string;
}

export interface ProductVariantGroup {
  id: string;
  name: LocalizedString;  // e.g. "Couleur", "Taille"
  variants: ProductVariant[];
}

export interface ProductImage {
  id: string;
  url: string;
  alt?: string;
  position: number;
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedString;
  description: LocalizedString;
  shortDescription?: LocalizedString;
  price: number;
  originalPrice?: number;      // for showing discount
  currency: 'MAD';
  images: ProductImage[];
  categoryId: string;
  category?: Category;
  brand?: string;
  /** Maker of the accessory itself (WooCommerce attribute « Marque », e.g. Avizar) — structured data only */
  manufacturer?: string;
  sku: string;
  stock: number;
  status: ProductStatus;
  variantGroups?: ProductVariantGroup[];
  tags?: string[];
  /** In the "2nd item" offer (lib/offers/second-item.ts) */
  inSecondItemOffer?: boolean;
  /** Average (1–5) and number of VERIFIED reviews: delivered orders only (lib/reviews) */
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  /** WooCommerce total_sales (real orders) */
  salesCount?: number;
  weight?: number;             // kg, for shipping
  createdAt: string;
  updatedAt: string;
}

// ---- Cart ----
export interface CartItem {
  id: string;              // unique item id (product + variant combo)
  productId: string;
  product: Product;
  quantity: number;
  selectedVariants?: Record<string, string>; // groupId -> variantId
  unitPrice: number;
  totalPrice: number;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  couponCode?: string;
  itemCount: number;
}

// ---- Address ----
export interface Address {
  id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  region: string;
  postalCode?: string;
  isDefault?: boolean;
}

// ---- Order ----
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentMethod = 'cod';  // cash on delivery, the only method offered

export interface OrderItem {
  productId: string;
  productName: LocalizedString;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  imageUrl?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  items: OrderItem[];
  shippingAddress: Address;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ---- User ----
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  addresses?: Address[];
  preferredLocale?: Locale;
  createdAt: string;
}

// ---- Search ----
export interface SearchFilters {
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string[];
  inStock?: boolean;
  rating?: number;
  sortBy?: 'price_asc' | 'price_desc' | 'newest' | 'popular' | 'rating';
}

export interface SearchResult {
  products: Product[];
  total: number;
  page: number;
  perPage: number;
  facets?: {
    brands: Array<{ name: string; count: number }>;
    priceRange: { min: number; max: number };
    categories: Array<{ id: string; name: LocalizedString; count: number }>;
  };
}

// ---- UI State ----
export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
  duration?: number;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

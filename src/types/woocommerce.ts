/* ============================================================
   REMO.MA — WooCommerce REST API v3 Response Types
   These reflect the exact shape of data returned by the WC API.
   We transform these into our internal types (types/index.ts)
   before passing them to UI components.
   ============================================================ */

export interface WCImage {
  id: number;
  src: string;
  name: string;
  alt: string;
}

export interface WCCategory {
  id: number;
  name: string;
  slug: string;
  parent: number;
  description: string;
  display: string;
  image: WCImage | null;
  menu_order: number;
  count: number;
}

export interface WCAttribute {
  id: number;
  name: string;
  slug: string;
  position: number;
  visible: boolean;
  variation: boolean;
  options: string[];
}

export interface WCVariation {
  id: number;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  stock_status: 'instock' | 'outofstock' | 'onbackorder';
  stock_quantity: number | null;
  attributes: Array<{ id: number; name: string; option: string }>;
  image: WCImage | null;
}

export interface WCProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  type: 'simple' | 'variable' | 'grouped' | 'external';
  status: 'publish' | 'draft' | 'private';
  featured: boolean;
  description: string;
  short_description: string;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  purchasable: boolean;
  total_sales: number;
  stock_status: 'instock' | 'outofstock' | 'onbackorder';
  stock_quantity: number | null;
  manage_stock: boolean;
  weight: string;
  images: WCImage[];
  categories: Array<{ id: number; name: string; slug: string }>;
  tags: Array<{ id: number; name: string; slug: string }>;
  attributes: WCAttribute[];
  variations: number[];
  average_rating: string;
  rating_count: number;
  related_ids: number[];
  upsell_ids: number[];
  cross_sell_ids: number[];
  date_created: string;
  date_modified: string;
  // Custom meta fields (if added via ACF / WC product meta)
  meta_data: Array<{ id: number; key: string; value: unknown }>;
}

export interface WCProductsQuery {
  page?: number;
  per_page?: number;
  search?: string;
  category?: string;         // category slug or id
  tag?: string;
  status?: 'publish' | 'draft';
  featured?: boolean;
  on_sale?: boolean;
  min_price?: string;
  max_price?: string;
  stock_status?: 'instock' | 'outofstock';
  orderby?: 'date' | 'id' | 'title' | 'price' | 'popularity' | 'rating' | 'include';
  order?: 'asc' | 'desc';
  attribute?: string;
  attribute_term?: string;
  include?: number[];
  exclude?: number[];
}

export interface WCCategoriesQuery {
  page?: number;
  per_page?: number;
  parent?: number;           // 0 = top-level only
  hide_empty?: boolean;
  orderby?: 'id' | 'include' | 'name' | 'slug' | 'term_group' | 'description' | 'count';
  order?: 'asc' | 'desc';
}

/** WooCommerce Store API — Cart (no auth needed, cookie-based) */
export interface WCCartItem {
  key: string;
  id: number;
  quantity: number;
  name: string;
  short_description: string;
  sku: string;
  low_stock_remaining: number | null;
  backorders_allowed: boolean;
  show_backorder_badge: boolean;
  sold_individually: boolean;
  permalink: string;
  images: WCImage[];
  variation: Array<{ attribute: string; value: string }>;
  item_data: unknown[];
  prices: {
    price: string;
    regular_price: string;
    sale_price: string;
    price_range: null;
    currency_code: string;
    currency_symbol: string;
    currency_minor_unit: number;
    currency_decimal_separator: string;
    currency_thousand_separator: string;
    currency_prefix: string;
    currency_suffix: string;
  };
  totals: {
    line_subtotal: string;
    line_subtotal_tax: string;
    line_total: string;
    line_total_tax: string;
    currency_code: string;
    currency_symbol: string;
    currency_minor_unit: number;
    currency_decimal_separator: string;
    currency_thousand_separator: string;
    currency_prefix: string;
    currency_suffix: string;
  };
}

export interface WCCart {
  coupons: unknown[];
  shipping_rates: unknown[];
  shipping_address: unknown;
  billing_address: unknown;
  items: WCCartItem[];
  items_count: number;
  items_weight: number;
  cross_sells: unknown[];
  needs_payment: boolean;
  needs_shipping: boolean;
  has_calculated_shipping: boolean;
  fees: unknown[];
  totals: {
    subtotal: string;
    subtotal_tax: string;
    fee_total: string;
    fee_tax: string;
    shipping_total: string;
    shipping_tax: string;
    discount_total: string;
    discount_tax: string;
    tax_total: string;
    total_tax: string;
    total: string;
    currency_code: string;
    currency_symbol: string;
    currency_minor_unit: number;
    currency_decimal_separator: string;
    currency_thousand_separator: string;
    currency_prefix: string;
    currency_suffix: string;
  };
  errors: unknown[];
  payment_requirements: string[];
  extensions: unknown;
}

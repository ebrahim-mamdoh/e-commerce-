export type AppRole = "customer" | "staff" | "admin";
export type ProductStatus = "draft" | "published" | "archived";
export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "returned";
export type PaymentMethod = "cod" | "card_on_delivery" | "online_card" | "instapay";
export type PaymentStatus = "unpaid" | "paid" | "refunded";
export type Theme = "red" | "gold" | "dark" | "navy" | "light";

export type Category = {
  id: string;
  parent_id: string | null;
  slug: string;
  name_ar: string;
  name_en: string | null;
  description: string | null;
  image_url: string | null;
  icon: string | null;
  sort_order: number;
  is_visible: boolean;
  is_featured: boolean;
};

export type CategoryNode = Category & { children: Category[] };

export type Brand = {
  id: string;
  slug: string;
  name: string;
  name_ar: string | null;
  logo_url: string | null;
  description: string | null;
  country: string | null;
  sort_order: number;
  is_featured: boolean;
};

export type ProductImage = { id: string; url: string; alt: string | null; sort_order: number };
export type ProductSpec = { id: string; group_name: string; label: string; value: string; is_key: boolean; sort_order: number };
export type ProductAttribute = { key: string; label: string; value: string; numeric_value: number | null };

export type ProductCard = {
  id: string;
  slug: string;
  sku: string;
  name_ar: string;
  name_en: string | null;
  model: string | null;
  price: number;
  compare_at_price: number | null;
  is_new: boolean;
  is_best_seller: boolean;
  is_featured: boolean;
  rating_avg: number;
  rating_count: number;
  created_at: string;
  brand: Pick<Brand, "id" | "slug" | "name" | "name_ar"> | null;
  category: Pick<Category, "id" | "slug" | "name_ar"> | null;
  images: Pick<ProductImage, "url" | "alt" | "sort_order">[];
  inventory: { quantity: number; low_stock_threshold: number } | null;
};

export type ProductDetail = ProductCard & {
  short_description: string | null;
  description: string | null;
  key_features: string[];
  warranty_months: number | null;
  warranty_text: string | null;
  color: string | null;
  tags: string[];
  status: ProductStatus;
  category_id: string;
  brand_id: string | null;
  specs: ProductSpec[];
  attributes: ProductAttribute[];
};

export type Banner = {
  id: string;
  placement: "hero" | "promo" | "strip";
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  cta_label: string | null;
  cta_href: string | null;
  image_url: string | null;
  theme: Theme;
  sort_order: number;
  is_active: boolean;
};

export type HomepageSection = {
  id: string;
  key: string;
  title: string;
  subtitle: string | null;
  section_type: "product_rail" | "category_grid" | "brand_rail" | "promo_banners" | "bridal" | "festival" | "trust" | "testimonials";
  config: Record<string, unknown>;
  sort_order: number;
  is_visible: boolean;
};

export type BridalPackage = {
  id: string;
  slug: string;
  name: string;
  tier: "essential" | "kitchen" | "large" | "complete" | "premium" | "custom";
  tagline: string | null;
  description: string | null;
  highlights: string[];
  image_url: string | null;
  package_price: number | null;
  is_published: boolean;
  sort_order: number;
};

export type BridalPackageWithItems = BridalPackage & {
  items: { quantity: number; is_optional: boolean; sort_order: number; product: ProductCard }[];
};

export type Promotion = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  badge: string | null;
  image_url: string | null;
  theme: Theme;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  sort_order: number;
};

export type StoreSettings = {
  id: number;
  store_name: string;
  store_name_en: string;
  legal_name: string | null;
  tagline: string | null;
  logo_url: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  map_url: string | null;
  working_hours: string | null;
  social: { facebook?: string; instagram?: string; tiktok?: string; youtube?: string };
  currency: string;
  default_shipping_fee: number;
  free_shipping_threshold: number | null;
  delivery_note: string | null;
  announcement: string | null;
  footer_about: string | null;
  payment_methods: Record<PaymentMethod, boolean>;
  demo_mode: boolean;
};

export type Order = {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_id: string | null;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  shipping_address: { governorate?: string; city?: string; street?: string; building?: string; floor?: string; notes?: string };
  subtotal: number;
  discount_total: number;
  shipping_fee: number;
  total: number;
  coupon_code: string | null;
  customer_notes: string | null;
  admin_notes: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  product_id: string | null;
  product_name: string;
  product_model: string | null;
  image_url: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  brand: string | null;
  model: string | null;
  image: string | null;
  price: number;
  compareAt: number | null;
  quantity: number;
  maxQuantity: number;
};

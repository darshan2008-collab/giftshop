export interface User {
  id: number;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone: string;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: number;
  product_count?: number;
}

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  description: string;
  materialDetails: string;
  deliveryInfo: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercent: number;
  badge: string | null;
  isFeatured: boolean;
  isCustomizable: boolean;
  requirePhotoUpload: boolean;
  requireCustomName: boolean;
  requireCustomMessage: boolean;
  availableSizes: string[];
  availableColors: string[];
  images: string[];
  stock: number;
  salesCount: number;
  ratingAvg: number;
  reviewCount: number;
  createdAt?: string;
}

export interface CustomizationDetails {
  size?: string;
  color?: string;
  customName?: string;
  customMessage?: string;
  photoUrl?: string;
  specialInstructions?: string;
}

export interface CartItem {
  id: string;
  dbId?: number;
  productId: number;
  name: string;
  slug: string;
  image: string;
  originalPrice: number;
  discountedPrice: number;
  quantity: number;
  stock: number;
  customization: CustomizationDetails;
}

export interface Review {
  id: number;
  customer_name: string;
  rating: number;
  comment: string;
  verified_purchase: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_image: string;
  unit_original_price: number;
  unit_discounted_price: number;
  quantity: number;
  customization: CustomizationDetails;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_mobile: string;
  delivery_address: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: 'UPI' | 'COD' | 'ONLINE_GATEWAY';
  payment_status: 'Pending' | 'Awaiting Verification' | 'Paid' | 'Refunded' | 'Failed';
  order_status: 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  subtotal: number;
  discount_total: number;
  delivery_fee: number;
  final_amount: number;
  upi_reference?: string;
  tracking_note?: string;
  created_at: string;
  updated_at?: string;
  items?: OrderItem[];
}

export interface Address {
  id: number;
  full_name: string;
  email: string;
  mobile_number: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  is_default: number;
}

export interface StoreInfo {
  businessEmail: string;
  whatsappNumber: string;
  instagramUrl: string;
  businessAddress: string;
  businessHours: string;
  upiId: string;
  freeShippingThreshold: number;
  defaultDeliveryFee: number;
  paymentGatewayConfigured: boolean;
  paymentGatewayProvider: string | null;
}

export interface ContactInquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'In Progress' | 'Resolved';
  created_at: string;
}

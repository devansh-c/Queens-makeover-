export type AppTab = 'home' | 'makeup' | 'lehengas' | 'cosmetics' | 'account' | 'admin';

export type MakeupCategory =
  | 'Bridal Makeup'
  | 'HD Bridal Makeup'
  | 'Airbrush Makeup'
  | 'Engagement Makeup'
  | 'Party Makeup'
  | 'Reception Makeup'
  | 'Haldi Makeup'
  | 'Mehndi Makeup';

export interface MakeupPackage {
  id: string;
  name: string;
  category: MakeupCategory;
  description: string;
  price: number;
  duration: string;
  includedServices: string[];
  visualPalette: 'crimson' | 'rose' | 'champagne' | 'blush' | 'onyx' | 'gold' | 'marigold' | 'emerald';
  featured?: boolean;
  venueSupport: string;
  imageUrl?: string;
}

export type PaymentMethod = 'Cash Only (Pay at Studio / Delivery)';

export interface MakeupAppointment {
  bookingId: string;
  userId: string | null;
  packageId: string;
  packageName: string;
  category: MakeupCategory;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  price: number;
  paidAmount: number;
  paymentPlan: 'Full Payment' | '25% Booking Advance';
  paymentMethod: PaymentMethod;
  status: 'Confirmed' | 'Artist Assigned' | 'Completed' | 'Cancelled';
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  venueType: 'Queens Studio' | 'Client Venue';
  address: string;
  notes: string;
  createdAt: string;
}

export type LehengaCategory = 'Bridal' | 'Engagement' | 'Reception' | 'Haldi & Mehndi';

export interface LehengaColorOption {
  name: string;
  hex: string;
  accentHex: string;
}

export interface LehengaGallerySlide {
  id: string;
  label: string;
  view: 'full' | 'embroidery' | 'dupatta';
}

export interface LehengaItem {
  id: string;
  name: string;
  category: LehengaCategory;
  description: string;
  fabric: string;
  embroidery: string;
  sizes: string[];
  colors: LehengaColorOption[];
  rentalPrice: number; // Base 3-day rental
  extraDayPrice: number;
  purchasePrice: number;
  securityDeposit: number;
  availabilityStatus: 'Available' | 'Limited Dates' | 'Made to Order';
  gallery: LehengaGallerySlide[];
  featured?: boolean;
  imageUrl?: string;
  unavailableDates?: string[];
}

export interface LehengaBooking {
  bookingId: string;
  userId: string | null;
  lehengaId: string;
  lehengaName: string;
  mode: 'rent' | 'buy';
  size: string;
  colorName: string;
  colorHex: string;
  eventDate: string; // YYYY-MM-DD
  rentalDays: number;
  endDate: string; // YYYY-MM-DD
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: 'Confirmed' | 'Fitting Scheduled' | 'Dispatched' | 'Returned';
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;
  createdAt: string;
}

export type CosmeticCategory =
  | 'Makeup'
  | 'Lipsticks'
  | 'Foundation'
  | 'Kajal & Eyeliner'
  | 'Skincare'
  | 'Face Wash'
  | 'Moisturizers'
  | 'Beauty Accessories';

export type ProductVisualType =
  | 'lipstick'
  | 'foundation'
  | 'kajal'
  | 'serum'
  | 'facewash'
  | 'moisturizer'
  | 'palette'
  | 'brushes';

export interface CosmeticProduct {
  id: string;
  name: string;
  brand: string;
  category: CosmeticCategory;
  description: string;
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  volume: string;
  shadeOrNote: string;
  visualType: ProductVisualType;
  accentHex: string;
  bestSeller?: boolean;
  inStock: boolean;
  imageUrl?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CosmeticOrderItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  visualType: ProductVisualType;
  accentHex: string;
}

export interface CosmeticOrder {
  orderId: string;
  userId: string | null;
  items: CosmeticOrderItem[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  shipping: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: 'Confirmed' | 'Packed' | 'Shipped' | 'Delivered';
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;
  createdAt: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  passwordHash: string;
  authMethod?: 'Form Register' | 'Google Sign-In';
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  event: string;
  city: string;
  service: string;
  quote: string;
  rating: number;
}

export interface StudioSettings {
  brandName: string;
  tagline: string;
  promoEnabled: boolean;
  promoLabel: string;
  promoMessage: string;
  promoCode: string;
  promoDiscountPercent: number;
  freeShippingThreshold: number;
  whatsappPhone: string;
  studioAddress: string;
  studioHours: string;
  hidePrices: boolean;
  fcmVapidKey?: string;
}

export type PriceInquiryItemType = 'makeup' | 'lehenga' | 'cosmetic' | 'general';

export interface PriceRequestTarget {
  itemType: PriceInquiryItemType;
  itemId: string;
  itemName: string;
  itemCategory: string;
  itemImageUrl?: string;
}

export interface PriceInquiry {
  inquiryId: string;
  itemType: PriceInquiryItemType;
  itemId: string;
  itemName: string;
  itemCategory: string;
  itemImageUrl?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  eventDate: string;
  notes: string;
  status: 'New' | 'Contacted' | 'Quoted' | 'Closed';
  adminNote: string;
  createdAt: string;
}

export type PushNotificationType = 'appointment_reminder' | 'exclusive_offer' | 'studio_update';

export interface NotificationPreferences {
  enabled: boolean;
  appointmentReminders: boolean;
  exclusiveOffers: boolean;
}

export interface FcmDeviceToken {
  deviceId: string;
  token: string;
  hasFcmToken: boolean;
  permissionState: 'granted' | 'default' | 'denied';
  platform: 'web' | 'pwa' | 'android' | 'ios';
  appointmentReminders: boolean;
  exclusiveOffers: boolean;
  customerName: string;
  customerPhone: string;
  userId: string;
  recipientHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface PushNotificationCampaign {
  id: string;
  type: PushNotificationType;
  title: string;
  body: string;
  promoCode: string;
  targetTab: 'home' | 'makeup' | 'lehengas' | 'cosmetics' | 'account';
  audience: 'all_customers' | 'specific_customer';
  recipientHash: string;
  recipientLabel: string;
  appointmentId: string;
  appointmentDate: string;
  appointmentTime: string;
  recipientCount: number;
  createdAt: string;
}

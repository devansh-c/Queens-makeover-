import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  APP_MODE,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  addDaysISO,
  COSMETIC_PRODUCTS,
  getTomorrowISO,
  LEHENGAS,
  MAKEUP_PACKAGES,
  TESTIMONIALS,
} from '../data/catalog';
import {
  AppTab,
  CartItem,
  CosmeticOrder,
  CosmeticProduct,
  CustomerUser,
  LehengaBooking,
  FcmDeviceToken,
  LehengaItem,
  MakeupAppointment,
  MakeupPackage,
  NotificationPreferences,
  PaymentMethod,
  PriceInquiry,
  PriceRequestTarget,
  PushNotificationCampaign,
  StudioSettings,
  Testimonial,
} from '../types';
import {
  detectDevicePlatform,
  generateSecureDeviceId,
  getNotificationPermission,
  hashRecipientKey,
  NotificationPermissionState,
  requestFcmToken,
  showDeviceNotification,
  subscribeForegroundFcm,
} from '../utils/fcm';

const STORAGE_KEYS = {
  users: 'qm_users_v1',
  session: 'qm_session_user_id_v1',
  appointments: 'qm_appointments_v1',
  lehengaBookings: 'qm_lehenga_bookings_v1',
  orders: 'qm_orders_v1',
  cart: 'qm_cart_v1',
  wishlist: 'qm_wishlist_v1',
  makeupPackages: 'qm_makeup_packages_v1',
  lehengas: 'qm_lehengas_v1',
  cosmetics: 'qm_cosmetics_v1',
  testimonials: 'qm_testimonials_v1',
  settings: 'qm_studio_settings_v1',
  manualBlockedSlots: 'qm_manual_blocked_slots_v1',
  adminPinHash: 'qm_admin_pass_hash_v2',
  adminUnlocked: 'qm_admin_unlocked_v1',
  pendingCloudSync: 'qm_pending_cloud_sync_v1',
  priceInquiries: 'qm_price_inquiries_v1',
  fcmDeviceId: 'qm_fcm_device_id_v1',
  fcmToken: 'qm_fcm_token_v1',
  notificationPrefs: 'qm_notification_prefs_v1',
  pushNotifications: 'qm_push_notifications_v1',
  seenNotificationIds: 'qm_seen_notification_ids_v1',
  readNotificationIds: 'qm_read_notification_ids_v1',
  autoRemindedKeys: 'qm_auto_reminded_appts_v1',
};

const DEFAULT_ADMIN_PASS_SHA256 =
  'd0b595bd5ab08cf75e1263e09a33d2b45abc2282dc334c08c4dd2a140744a4b2';
const DEFAULT_ADMIN_PASS_FB = 'fb_32cb6825';

function safeHashEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeUnavailableDates(dates?: string[]): string[] {
  if (!Array.isArray(dates)) return [];
  const valid = new Set<string>();
  for (const d of dates) {
    if (typeof d === 'string' && ISO_DATE_RE.test(d)) {
      valid.add(d);
    }
  }
  return Array.from(valid).sort().slice(0, 366);
}

function isAdminUrlRequested(): boolean {
  if (typeof window === 'undefined' || APP_MODE !== 'combined') return false;
  const hash = window.location.hash.toLowerCase();
  const pathname = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return hash === '#admin' || pathname === '/admin' || params.has('admin');
}

const DEFAULT_WHATSAPP_PHONE = '918299076808';

function normalizeWhatsAppPhone(raw?: string): string {
  const digits = (raw ?? '').replace(/\D/g, '');
  if (!digits || digits === '919876543210' || digits === '9876543210') {
    return DEFAULT_WHATSAPP_PHONE;
  }
  return (digits.length === 10 ? `91${digits}` : digits).slice(0, 20);
}

const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  brandName: 'QUEENS MAKEOVER',
  tagline: 'Your Beauty, Our Royal Touch',
  promoEnabled: true,
  promoLabel: 'Bridal Season Privilege',
  promoMessage: 'for 15% off luxury cosmetics & complimentary studio lehenga fitting',
  promoCode: 'ROYAL15',
  promoDiscountPercent: 15,
  freeShippingThreshold: 1999,
  whatsappPhone: DEFAULT_WHATSAPP_PHONE,
  studioAddress: '14 Royal Arcade, Linking Road, Mumbai',
  studioHours: '07:00 AM – 09:00 PM',
  hidePrices: false,
  fcmVapidKey: '',
};

interface CloudSlotLock {
  key: string;
  date: string;
  timeSlot: string;
  source: 'booked' | 'admin_blocked';
  bookingId?: string;
  ownerUid: string;
}

function makeSlotKey(date: string, timeSlot: string): string {
  const safeSlot = timeSlot.replace(/[^a-zA-Z0-9]/g, '');
  return `${date}_${safeSlot}`;
}

function toISOStringSafe(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string' && val.length > 0) return val;
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

async function hashSecret(secret: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(`queens_makeover_salt::${secret}`);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Deterministic fallback if Web Crypto is unavailable
  }
  let hash = 5381;
  for (let i = 0; i < secret.length; i++) {
    hash = (hash * 33) ^ secret.charCodeAt(i);
  }
  return `fb_${(hash >>> 0).toString(16)}`;
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors (e.g. multiple high-res photos cached locally)
  }
}

function toFirestoreStudioSettings(s: StudioSettings) {
  return {
    brandName: (s.brandName || DEFAULT_STUDIO_SETTINGS.brandName).slice(0, 80),
    tagline: (s.tagline || DEFAULT_STUDIO_SETTINGS.tagline).slice(0, 140),
    promoEnabled: Boolean(s.promoEnabled),
    promoLabel: (s.promoLabel ?? '').slice(0, 80),
    promoMessage: (s.promoMessage ?? '').slice(0, 200),
    promoCode: (s.promoCode ?? '').slice(0, 32),
    promoDiscountPercent: Math.min(90, Math.max(0, Number(s.promoDiscountPercent) || 0)),
    freeShippingThreshold: Math.min(100000, Math.max(0, Number(s.freeShippingThreshold) || 0)),
    whatsappPhone: normalizeWhatsAppPhone(s.whatsappPhone),
    studioAddress: (s.studioAddress ?? '').slice(0, 240),
    studioHours: (s.studioHours ?? '').slice(0, 80),
    hidePrices: Boolean(s.hidePrices),
    fcmVapidKey: (s.fcmVapidKey ?? '').trim().slice(0, 220),
    updatedAt: serverTimestamp(),
  };
}

function toFirestoreMakeupPackage(pkg: MakeupPackage) {
  const cleanImageUrl = (pkg.imageUrl ?? '').trim().slice(0, 350000);
  return {
    id: pkg.id,
    name: (pkg.name || 'Signature Package').slice(0, 120),
    category: pkg.category,
    description: (pkg.description ?? '').slice(0, 600),
    price: Math.min(500000, Math.max(0, Number(pkg.price) || 0)),
    duration: (pkg.duration || '2 hrs').slice(0, 40),
    includedServices: Array.isArray(pkg.includedServices)
      ? pkg.includedServices.filter((s): s is string => typeof s === 'string').slice(0, 20)
      : [],
    visualPalette: pkg.visualPalette,
    featured: Boolean(pkg.featured),
    venueSupport: (pkg.venueSupport ?? '').slice(0, 80),
    ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
  };
}

function toFirestoreLehenga(l: LehengaItem) {
  const cleanImageUrl = (l.imageUrl ?? '').trim().slice(0, 350000);
  const cleanUnavailable = sanitizeUnavailableDates(l.unavailableDates);
  const sizes =
    Array.isArray(l.sizes) && l.sizes.length > 0 ? l.sizes.slice(0, 12) : ['S', 'M', 'L'];
  const colors =
    Array.isArray(l.colors) && l.colors.length > 0
      ? l.colors.slice(0, 12)
      : [{ name: 'Royal Rose', hex: '#BE185D', accentHex: '#D4AF37' }];
  const gallery =
    Array.isArray(l.gallery) && l.gallery.length > 0
      ? l.gallery.slice(0, 10)
      : [{ id: 'v1', label: 'Full Silhouette', view: 'full' as const }];
  return {
    id: l.id,
    name: (l.name || 'Couture Lehenga').slice(0, 120),
    category: l.category,
    description: (l.description ?? '').slice(0, 600),
    fabric: (l.fabric ?? '').slice(0, 100),
    embroidery: (l.embroidery ?? '').slice(0, 120),
    sizes,
    colors,
    rentalPrice: Math.min(500000, Math.max(0, Number(l.rentalPrice) || 0)),
    extraDayPrice: Math.min(100000, Math.max(0, Number(l.extraDayPrice) || 0)),
    purchasePrice: Math.min(2000000, Math.max(0, Number(l.purchasePrice) || 0)),
    securityDeposit: Math.min(200000, Math.max(0, Number(l.securityDeposit) || 0)),
    availabilityStatus: l.availabilityStatus,
    gallery,
    featured: Boolean(l.featured),
    unavailableDates: cleanUnavailable,
    ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
  };
}

function toFirestoreCosmeticProduct(p: CosmeticProduct) {
  const cleanImageUrl = (p.imageUrl ?? '').trim().slice(0, 350000);
  const accentHex =
    typeof p.accentHex === 'string' && p.accentHex.length >= 4
      ? p.accentHex.slice(0, 16)
      : '#BE185D';
  return {
    id: p.id,
    name: (p.name || 'Beauty Product').slice(0, 140),
    brand: (p.brand || 'Queens Atelier').slice(0, 80),
    category: p.category,
    description: (p.description ?? '').slice(0, 600),
    price: Math.min(100000, Math.max(0, Number(p.price) || 0)),
    mrp: Math.min(100000, Math.max(0, Number(p.mrp) || 0)),
    rating: Math.min(5, Math.max(0, Number(p.rating) || 4.8)),
    reviewCount: Math.min(1000000, Math.max(0, Number(p.reviewCount) || 0)),
    volume: (p.volume ?? '').slice(0, 40),
    shadeOrNote: (p.shadeOrNote ?? '').slice(0, 80),
    visualType: p.visualType,
    accentHex,
    bestSeller: Boolean(p.bestSeller),
    inStock: Boolean(p.inStock),
    ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
  };
}

function toFirestoreTestimonial(t: Testimonial) {
  return {
    id: t.id,
    name: (t.name || 'Queens Client').slice(0, 80),
    event: (t.event ?? '').slice(0, 80),
    city: (t.city ?? '').slice(0, 60),
    service: (t.service ?? '').slice(0, 120),
    quote: (t.quote || 'Wonderful experience!').slice(0, 600),
    rating: Math.min(5, Math.max(1, Number(t.rating) || 5)),
  };
}

function generateBookingId(prefix: string): string {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `QM-${prefix}-${random}`;
}

function getInitialSeededAppointments(): MakeupAppointment[] {
  const tomorrow = getTomorrowISO(1);
  const dayAfter = getTomorrowISO(2);
  return [
    {
      bookingId: 'QM-MKP-410289',
      userId: 'seed-studio-1',
      packageId: MAKEUP_PACKAGES[1].id,
      packageName: MAKEUP_PACKAGES[1].name,
      category: MAKEUP_PACKAGES[1].category,
      date: tomorrow,
      timeSlot: '09:30 AM',
      price: MAKEUP_PACKAGES[1].price,
      paidAmount: MAKEUP_PACKAGES[1].price,
      paymentPlan: 'Full Payment',
      paymentMethod: 'Cash Only (Pay at Studio / Delivery)',
      status: 'Artist Assigned',
      customerName: 'Riya Sharma',
      customerPhone: '9820112233',
      customerEmail: 'riya@example.com',
      venueType: 'Queens Studio',
      address: 'Queens Makeover Royal Studio',
      notes: 'Bridal drape included',
      createdAt: new Date().toISOString(),
    },
    {
      bookingId: 'QM-MKP-410312',
      userId: 'seed-studio-2',
      packageId: MAKEUP_PACKAGES[0].id,
      packageName: MAKEUP_PACKAGES[0].name,
      category: MAKEUP_PACKAGES[0].category,
      date: tomorrow,
      timeSlot: '02:30 PM',
      price: MAKEUP_PACKAGES[0].price,
      paidAmount: MAKEUP_PACKAGES[0].price,
      paymentPlan: 'Full Payment',
      paymentMethod: 'Cash Only (Pay at Studio / Delivery)',
      status: 'Confirmed',
      customerName: 'Neha Verma',
      customerPhone: '9820445566',
      customerEmail: 'neha@example.com',
      venueType: 'Client Venue',
      address: 'Taj Ballroom Suite',
      notes: '',
      createdAt: new Date().toISOString(),
    },
    {
      bookingId: 'QM-MKP-410498',
      userId: 'seed-studio-3',
      packageId: MAKEUP_PACKAGES[2].id,
      packageName: MAKEUP_PACKAGES[2].name,
      category: MAKEUP_PACKAGES[2].category,
      date: dayAfter,
      timeSlot: '07:00 AM',
      price: MAKEUP_PACKAGES[2].price,
      paidAmount: MAKEUP_PACKAGES[2].price,
      paymentPlan: 'Full Payment',
      paymentMethod: 'Cash Only (Pay at Studio / Delivery)',
      status: 'Confirmed',
      customerName: 'Priya Nair',
      customerPhone: '9820778899',
      customerEmail: 'priya@example.com',
      venueType: 'Queens Studio',
      address: 'Queens Makeover Royal Studio',
      notes: '',
      createdAt: new Date().toISOString(),
    },
  ];
}

function getInitialSeededLehengaBookings(): LehengaBooking[] {
  const start = getTomorrowISO(4);
  return [
    {
      bookingId: 'QM-LHG-772104',
      userId: 'seed-studio-1',
      lehengaId: LEHENGAS[4].id,
      lehengaName: LEHENGAS[4].name,
      mode: 'rent',
      size: 'M',
      colorName: LEHENGAS[4].colors[0].name,
      colorHex: LEHENGAS[4].colors[0].hex,
      eventDate: start,
      rentalDays: 3,
      endDate: addDaysISO(start, 2),
      totalAmount: LEHENGAS[4].rentalPrice + LEHENGAS[4].securityDeposit,
      paymentMethod: 'Cash Only (Pay at Studio / Delivery)',
      status: 'Confirmed',
      customerName: 'Aarohi Kapoor',
      customerPhone: '9811223344',
      customerEmail: 'aarohi@example.com',
      address: 'Bandra West, Mumbai',
      createdAt: new Date().toISOString(),
    },
  ];
}

export interface BookMakeupInput {
  packageId: string;
  date: string;
  timeSlot: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  venueType: 'Queens Studio' | 'Client Venue';
  address: string;
  notes: string;
  paymentMethod: PaymentMethod;
  paymentPlan: 'Full Payment' | '25% Booking Advance';
}

export interface BookLehengaInput {
  lehengaId: string;
  mode: 'rent' | 'buy';
  size: string;
  colorName: string;
  colorHex: string;
  eventDate: string;
  rentalDays: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;
  paymentMethod: PaymentMethod;
}

export interface PlaceOrderInput {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;
  paymentMethod: PaymentMethod;
  promoCode: string | null;
}

export interface SubmitPriceInquiryInput {
  itemType: PriceRequestTarget['itemType'];
  itemId: string;
  itemName: string;
  itemCategory: string;
  itemImageUrl?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  eventDate: string;
  notes: string;
}

interface StoreContextValue {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  selectedMakeupPackageId: string | null;
  setSelectedMakeupPackageId: (id: string | null) => void;
  navigateToMakeupBooking: (packageId?: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (message: string) => void;

  // Request for Price Modal & Live Leads
  priceRequestTarget: PriceRequestTarget | null;
  openPriceRequest: (target: PriceRequestTarget) => void;
  closePriceRequest: () => void;
  priceInquiries: PriceInquiry[];
  submitPriceInquiry: (
    input: SubmitPriceInquiryInput
  ) => Promise<{ ok: boolean; inquiry?: PriceInquiry; error?: string }>;
  updatePriceInquiry: (
    inquiryId: string,
    updates: { status?: PriceInquiry['status']; adminNote?: string }
  ) => void;
  deletePriceInquiry: (inquiryId: string) => void;

  // Firebase Cloud Messaging (FCM) Push Notifications, Reminders & Exclusive Offers
  fcmPermission: NotificationPermissionState;
  fcmToken: string;
  fcmDeviceId: string;
  notificationPrefs: NotificationPreferences;
  notificationsDrawerOpen: boolean;
  setNotificationsDrawerOpen: (open: boolean) => void;
  pushNotifications: PushNotificationCampaign[];
  customerNotifications: PushNotificationCampaign[];
  unreadNotificationCount: number;
  activePushBanner: PushNotificationCampaign | null;
  dismissPushBanner: () => void;
  markNotificationsRead: () => void;
  enablePushNotifications: () => Promise<{ ok: boolean; hasFcmToken?: boolean; error?: string }>;
  updateNotificationPrefs: (updates: Partial<NotificationPreferences>) => Promise<void>;
  fcmDevices: FcmDeviceToken[];
  sendExclusiveOfferNotification: (input: {
    title: string;
    body: string;
    promoCode?: string;
    targetTab?: PushNotificationCampaign['targetTab'];
  }) => Promise<{ ok: boolean; error?: string }>;
  sendAppointmentReminderNotification: (input: {
    appointment?: MakeupAppointment;
    title: string;
    body: string;
    customerPhone?: string;
    customerName?: string;
    appointmentDate?: string;
    appointmentTime?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  deletePushNotification: (notificationId: string) => void;
  deleteFcmDevice: (deviceId: string) => void;

  // Firebase Cloud Auth & Live Sync State
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  isCloudAdmin: boolean;
  cloudConnected: boolean;
  pendingCloudSync: boolean;
  isSyncingCloud: boolean;
  adminCloudStatus:
    | 'connected'
    | 'needs_email_provider'
    | 'needs_verification'
    | 'needs_password_link'
    | 'idle';
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  connectAdminCloudWithPassword: (password: string) => Promise<{ ok: boolean; error?: string }>;
  refreshAdminVerification: () => Promise<boolean>;
  resendAdminVerification: () => Promise<void>;
  sendAdminPasswordLink: () => Promise<void>;
  seedCloudCatalog: () => Promise<void>;

  // Dynamic Catalog & Settings (Controlled by Admin Panel & Synced via Firestore)
  makeupPackages: MakeupPackage[];
  lehengas: LehengaItem[];
  cosmeticProducts: CosmeticProduct[];
  testimonials: Testimonial[];
  studioSettings: StudioSettings;
  manualBlockedSlots: Record<string, string[]>;

  // Admin Access & Controls
  isAdminUnlocked: boolean;
  unlockAdmin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  lockAdmin: () => void;
  updateAdminPin: (newPin: string) => Promise<{ ok: boolean; error?: string }>;
  updateStudioSettings: (updates: Partial<StudioSettings>) => void;
  toggleManualBlockedSlot: (date: string, timeSlot: string) => void;
  resetDemoData: () => void;

  // Admin CRUD: Makeup Packages & Appointments
  addMakeupPackage: (pkg: Omit<MakeupPackage, 'id'>) => void;
  updateMakeupPackage: (id: string, updates: Partial<MakeupPackage>) => void;
  deleteMakeupPackage: (id: string) => void;
  updateAppointmentStatus: (bookingId: string, status: MakeupAppointment['status']) => void;
  deleteAppointment: (bookingId: string) => void;

  // Admin CRUD: Lehengas & Bookings
  addLehenga: (item: Omit<LehengaItem, 'id'>) => void;
  updateLehenga: (id: string, updates: Partial<LehengaItem>) => void;
  deleteLehenga: (id: string) => void;
  toggleLehengaUnavailableDate: (lehengaId: string, dateISO: string) => void;
  setLehengaUnavailableRange: (
    lehengaId: string,
    startDate: string,
    endDate: string,
    markUnavailable: boolean
  ) => void;
  clearLehengaUnavailableDates: (lehengaId: string, monthPrefix?: string) => void;
  updateLehengaBookingStatus: (bookingId: string, status: LehengaBooking['status']) => void;
  deleteLehengaBooking: (bookingId: string) => void;

  // Admin CRUD: Cosmetics & Orders
  addCosmeticProduct: (item: Omit<CosmeticProduct, 'id'>) => void;
  updateCosmeticProduct: (id: string, updates: Partial<CosmeticProduct>) => void;
  deleteCosmeticProduct: (id: string) => void;
  updateOrderStatus: (orderId: string, status: CosmeticOrder['status']) => void;
  deleteOrder: (orderId: string) => void;

  // Admin CRUD: Testimonials & Customers
  users: CustomerUser[];
  deleteCustomer: (customerId: string) => void;
  addTestimonial: (t: Omit<Testimonial, 'id'>) => void;
  deleteTestimonial: (id: string) => void;

  // Auth & Profile
  currentUser: CustomerUser | null;
  signUp: (input: {
    name: string;
    email: string;
    phone: string;
    address: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: {
    name: string;
    email: string;
    phone: string;
    address: string;
  }) => { ok: boolean; error?: string };
  requestPasswordReset: (identifier: string) => { ok: boolean; code?: string; error?: string };
  confirmPasswordReset: (
    identifier: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;

  // Makeup Appointments
  appointments: MakeupAppointment[];
  userAppointments: MakeupAppointment[];
  getBookedSlotsForDate: (date: string) => string[];
  isSlotBooked: (date: string, timeSlot: string) => boolean;
  bookMakeupAppointment: (
    input: BookMakeupInput
  ) => { ok: boolean; appointment?: MakeupAppointment; error?: string };
  cancelAppointment: (bookingId: string) => void;

  // Lehenga Bookings
  lehengaBookings: LehengaBooking[];
  userLehengaBookings: LehengaBooking[];
  checkLehengaAvailability: (
    lehengaId: string,
    startDate: string,
    rentalDays: number
  ) => { available: boolean; conflictRange?: string; reason?: 'booked' | 'admin_unavailable' };
  bookLehenga: (
    input: BookLehengaInput
  ) => { ok: boolean; booking?: LehengaBooking; error?: string };

  // Cosmetics Cart & Orders
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (productId: string, qty?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  orders: CosmeticOrder[];
  userOrders: CosmeticOrder[];
  placeCosmeticOrder: (
    input: PlaceOrderInput
  ) => { ok: boolean; order?: CosmeticOrder; error?: string };

  // Wishlist (Lehenga & Cosmetic IDs)
  wishlist: string[];
  toggleWishlist: (itemId: string, label?: string) => void;
  isWishlisted: (itemId: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<AppTab>(() =>
    APP_MODE === 'admin' || isAdminUrlRequested() ? 'admin' : 'home'
  );
  const [fatalError, setFatalError] = useState<Error | null>(null);

  // Firebase Auth & Cloud Sync State
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isCloudAdmin, setIsCloudAdmin] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [adminCloudStatus, setAdminCloudStatus] = useState<
    'connected' | 'needs_email_provider' | 'needs_verification' | 'needs_password_link' | 'idle'
  >('idle');
  const [pendingCloudSync, setPendingCloudSync] = useState<boolean>(() =>
    loadFromStorage<boolean>(STORAGE_KEYS.pendingCloudSync, false)
  );
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [cloudSlotLocks, setCloudSlotLocks] = useState<CloudSlotLock[]>([]);
  const [cloudProfile, setCloudProfile] = useState<CustomerUser | null>(null);
  const hasAttemptedAutoSeed = useRef(false);
  const firestorePackagesCount = useRef<number | null>(null);
  const pendingCloudSyncRef = useRef(pendingCloudSync);
  pendingCloudSyncRef.current = pendingCloudSync;

  const [makeupPackages, setMakeupPackages] = useState<MakeupPackage[]>(() =>
    loadFromStorage<MakeupPackage[]>(STORAGE_KEYS.makeupPackages, MAKEUP_PACKAGES)
  );
  const [lehengas, setLehengas] = useState<LehengaItem[]>(() =>
    loadFromStorage<LehengaItem[]>(STORAGE_KEYS.lehengas, LEHENGAS)
  );
  const [cosmeticProducts, setCosmeticProducts] = useState<CosmeticProduct[]>(() =>
    loadFromStorage<CosmeticProduct[]>(STORAGE_KEYS.cosmetics, COSMETIC_PRODUCTS)
  );
  const [testimonials, setTestimonials] = useState<Testimonial[]>(() =>
    loadFromStorage<Testimonial[]>(STORAGE_KEYS.testimonials, TESTIMONIALS)
  );
  const [studioSettings, setStudioSettings] = useState<StudioSettings>(() => {
    const saved = loadFromStorage<Partial<StudioSettings>>(
      STORAGE_KEYS.settings,
      DEFAULT_STUDIO_SETTINGS
    );
    return {
      ...DEFAULT_STUDIO_SETTINGS,
      ...saved,
      whatsappPhone: normalizeWhatsAppPhone(saved.whatsappPhone),
    };
  });
  const [manualBlockedSlots, setManualBlockedSlots] = useState<Record<string, string[]>>(() =>
    loadFromStorage<Record<string, string[]>>(STORAGE_KEYS.manualBlockedSlots, {})
  );
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() =>
    loadFromStorage<boolean>(STORAGE_KEYS.adminUnlocked, false)
  );
  const [adminPinHash, setAdminPinHash] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.adminPinHash, null)
  );

  const [selectedMakeupPackageId, setSelectedMakeupPackageId] = useState<string | null>(
    () => makeupPackages[1]?.id ?? makeupPackages[0]?.id ?? null
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [priceRequestTarget, setPriceRequestTarget] = useState<PriceRequestTarget | null>(null);
  const [priceInquiries, setPriceInquiries] = useState<PriceInquiry[]>(() =>
    loadFromStorage<PriceInquiry[]>(STORAGE_KEYS.priceInquiries, [])
  );

  // Firebase Cloud Messaging (FCM) & Push Notifications State
  const [fcmDeviceId, setFcmDeviceId] = useState<string>(() => {
    const existing = loadFromStorage<string | null>(STORAGE_KEYS.fcmDeviceId, null);
    if (existing && /^[a-zA-Z0-9_-]{8,128}$/.test(existing)) return existing;
    const fresh = generateSecureDeviceId();
    saveToStorage(STORAGE_KEYS.fcmDeviceId, fresh);
    return fresh;
  });
  const [fcmToken, setFcmToken] = useState<string>(() =>
    loadFromStorage<string>(STORAGE_KEYS.fcmToken, '')
  );
  const [fcmPermission, setFcmPermission] = useState<NotificationPermissionState>(() =>
    getNotificationPermission()
  );
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>(() =>
    loadFromStorage<NotificationPreferences>(STORAGE_KEYS.notificationPrefs, {
      enabled: false,
      appointmentReminders: true,
      exclusiveOffers: true,
    })
  );
  const [notificationsDrawerOpen, setNotificationsDrawerOpen] = useState(false);
  const [pushNotifications, setPushNotifications] = useState<PushNotificationCampaign[]>(() =>
    loadFromStorage<PushNotificationCampaign[]>(STORAGE_KEYS.pushNotifications, [])
  );
  const [fcmDevices, setFcmDevices] = useState<FcmDeviceToken[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.readNotificationIds, [])
  );
  const [activePushBanner, setActivePushBanner] = useState<PushNotificationCampaign | null>(null);
  const [myRecipientHash, setMyRecipientHash] = useState<string>('');
  const seenNotificationIdsRef = useRef<Set<string>>(
    new Set(loadFromStorage<string[]>(STORAGE_KEYS.seenNotificationIds, []))
  );
  const pushFeedHydratedRef = useRef(false);

  const [users, setUsers] = useState<CustomerUser[]>(() =>
    loadFromStorage<CustomerUser[]>(STORAGE_KEYS.users, [])
  );
  const [sessionUserId, setSessionUserId] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.session, null)
  );
  const [appointments, setAppointments] = useState<MakeupAppointment[]>(() =>
    loadFromStorage<MakeupAppointment[]>(
      STORAGE_KEYS.appointments,
      getInitialSeededAppointments()
    )
  );
  const [lehengaBookings, setLehengaBookings] = useState<LehengaBooking[]>(() =>
    loadFromStorage<LehengaBooking[]>(
      STORAGE_KEYS.lehengaBookings,
      getInitialSeededLehengaBookings()
    )
  );
  const [orders, setOrders] = useState<CosmeticOrder[]>(() =>
    loadFromStorage<CosmeticOrder[]>(STORAGE_KEYS.orders, [])
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.wishlist, [LEHENGAS[0].id])
  );

  const reportFirestoreError = useCallback(
    (error: unknown, operationType: OperationType, path: string | null) => {
      try {
        handleFirestoreError(error, operationType, path);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
    []
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  // LocalStorage fallback cache sync (quota-safe for compressed photos)
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.users, users);
  }, [users]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.session, sessionUserId);
  }, [sessionUserId]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.appointments, appointments);
  }, [appointments]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.lehengaBookings, lehengaBookings);
  }, [lehengaBookings]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.wishlist, wishlist);
  }, [wishlist]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.makeupPackages, makeupPackages);
  }, [makeupPackages]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.lehengas, lehengas);
  }, [lehengas]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.cosmetics, cosmeticProducts);
  }, [cosmeticProducts]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.testimonials, testimonials);
  }, [testimonials]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.settings, studioSettings);
  }, [studioSettings]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.manualBlockedSlots, manualBlockedSlots);
  }, [manualBlockedSlots]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.adminUnlocked, isAdminUnlocked);
  }, [isAdminUnlocked]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.pendingCloudSync, pendingCloudSync);
  }, [pendingCloudSync]);
  useEffect(() => {
    if (adminPinHash) {
      saveToStorage(STORAGE_KEYS.adminPinHash, adminPinHash);
    }
  }, [adminPinHash]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.priceInquiries, priceInquiries);
  }, [priceInquiries]);

  // Listen for direct #admin URL navigation in combined web mode
  useEffect(() => {
    if (APP_MODE !== 'combined') return;
    const onHashChange = () => {
      if (isAdminUrlRequested()) {
        setActiveTab('admin');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // 1. Firebase Auth State Listener & Admin Role Verification
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        setIsCloudAdmin(false);
        setAdminCloudStatus('idle');
        setCloudProfile(null);
        setAuthReady(true);
        return;
      }

      const isOwnerEmail =
        (fbUser.email ?? '').toLowerCase() === ADMIN_EMAIL.toLowerCase();
      const emailMatchesOwner = fbUser.emailVerified && isOwnerEmail;

      let verifiedAdmin = false;
      if (emailMatchesOwner) {
        verifiedAdmin = true;
      } else if (fbUser.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', fbUser.uid));
          verifiedAdmin = adminDoc.exists();
        } catch {
          verifiedAdmin = false;
        }
      }
      setIsCloudAdmin(verifiedAdmin);
      if (verifiedAdmin) {
        setAdminCloudStatus('connected');
        const storedLock = localStorage.getItem(STORAGE_KEYS.adminUnlocked);
        if (storedLock !== 'false') {
          setIsAdminUnlocked(true);
        }
      } else if (isOwnerEmail && !fbUser.emailVerified) {
        setAdminCloudStatus('needs_verification');
      } else {
        setAdminCloudStatus('idle');
      }

      // Ensure private user profile doc exists in Firestore & sync registration directory for Admin
      if (fbUser.emailVerified) {
        const userRef = doc(db, 'users', fbUser.uid);
        const safeName = (fbUser.displayName || 'Queens Guest').slice(0, 100);
        const safeEmail = (fbUser.email || '').toLowerCase().slice(0, 160);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            await setDoc(userRef, {
              id: fbUser.uid,
              name: safeName,
              email: safeEmail,
              phone: '',
              address: '',
              wishlist: wishlist.slice(0, 100),
              cart: cart.slice(0, 50),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            void setDoc(doc(db, 'customerRegistrations', fbUser.uid), {
              id: fbUser.uid,
              name: safeName,
              phone: '',
              email: safeEmail,
              address: '',
              authMethod: 'Google Sign-In',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            }).catch(() => {});
          }
        } catch (err) {
          reportFirestoreError(err, OperationType.WRITE, `users/${fbUser.uid}`);
        }
      }

      setAuthReady(true);
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportFirestoreError]);

  // 2. Public Real-Time Catalog & Slot Locks Subscriptions
  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'studioSettings', 'main'),
      (snap) => {
        setCloudConnected(true);
        if (pendingCloudSyncRef.current) return;
        if (snap.exists()) {
          const d = snap.data();
          setStudioSettings({
            brandName: String(d.brandName ?? DEFAULT_STUDIO_SETTINGS.brandName),
            tagline: String(d.tagline ?? DEFAULT_STUDIO_SETTINGS.tagline),
            promoEnabled: Boolean(d.promoEnabled ?? DEFAULT_STUDIO_SETTINGS.promoEnabled),
            promoLabel: String(d.promoLabel ?? DEFAULT_STUDIO_SETTINGS.promoLabel),
            promoMessage: String(d.promoMessage ?? DEFAULT_STUDIO_SETTINGS.promoMessage),
            promoCode: String(d.promoCode ?? DEFAULT_STUDIO_SETTINGS.promoCode),
            promoDiscountPercent: Number(
              d.promoDiscountPercent ?? DEFAULT_STUDIO_SETTINGS.promoDiscountPercent
            ),
            freeShippingThreshold: Number(
              d.freeShippingThreshold ?? DEFAULT_STUDIO_SETTINGS.freeShippingThreshold
            ),
            whatsappPhone: normalizeWhatsAppPhone(
              String(d.whatsappPhone ?? DEFAULT_STUDIO_SETTINGS.whatsappPhone)
            ),
            studioAddress: String(d.studioAddress ?? DEFAULT_STUDIO_SETTINGS.studioAddress),
            studioHours: String(d.studioHours ?? DEFAULT_STUDIO_SETTINGS.studioHours),
            hidePrices: Boolean(d.hidePrices ?? false),
            fcmVapidKey: String(d.fcmVapidKey ?? ''),
          });
        }
      },
      (err) => reportFirestoreError(err, OperationType.GET, 'studioSettings/main')
    );

    const unsubPackages = onSnapshot(
      collection(db, 'makeupPackages'),
      (snap) => {
        setCloudConnected(true);
        firestorePackagesCount.current = snap.size;
        if (pendingCloudSyncRef.current) return;
        if (!snap.empty) {
          const list = snap.docs.map((d) => d.data() as MakeupPackage);
          setMakeupPackages(list);
        }
      },
      (err) => reportFirestoreError(err, OperationType.LIST, 'makeupPackages')
    );

    const unsubLehengas = onSnapshot(
      collection(db, 'lehengas'),
      (snap) => {
        if (pendingCloudSyncRef.current) return;
        if (!snap.empty) {
          setLehengas(snap.docs.map((d) => d.data() as LehengaItem));
        }
      },
      (err) => reportFirestoreError(err, OperationType.LIST, 'lehengas')
    );

    const unsubProducts = onSnapshot(
      collection(db, 'cosmeticProducts'),
      (snap) => {
        if (pendingCloudSyncRef.current) return;
        if (!snap.empty) {
          setCosmeticProducts(snap.docs.map((d) => d.data() as CosmeticProduct));
        }
      },
      (err) => reportFirestoreError(err, OperationType.LIST, 'cosmeticProducts')
    );

    const unsubTestimonials = onSnapshot(
      collection(db, 'testimonials'),
      (snap) => {
        if (pendingCloudSyncRef.current) return;
        if (!snap.empty) {
          setTestimonials(snap.docs.map((d) => d.data() as Testimonial));
        }
      },
      (err) => reportFirestoreError(err, OperationType.LIST, 'testimonials')
    );

    const unsubSlotLocks = onSnapshot(
      collection(db, 'slotLocks'),
      (snap) => {
        const locks: CloudSlotLock[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            key: d.id,
            date: String(data.date ?? ''),
            timeSlot: String(data.timeSlot ?? ''),
            source: data.source === 'admin_blocked' ? 'admin_blocked' : 'booked',
            bookingId: data.bookingId ? String(data.bookingId) : undefined,
            ownerUid: String(data.ownerUid ?? ''),
          };
        });
        setCloudSlotLocks(locks);

        // Reflect admin_blocked locks inside manualBlockedSlots map for Admin UI
        const adminMap: Record<string, string[]> = {};
        for (const l of locks) {
          if (l.source === 'admin_blocked' && l.date && l.timeSlot) {
            if (!adminMap[l.date]) adminMap[l.date] = [];
            if (!adminMap[l.date].includes(l.timeSlot)) {
              adminMap[l.date].push(l.timeSlot);
            }
          }
        }
        setManualBlockedSlots(adminMap);
      },
      (err) => reportFirestoreError(err, OperationType.LIST, 'slotLocks')
    );

    const unsubPushNotifications = onSnapshot(
      collection(db, 'pushNotifications'),
      (snap) => {
        const list: PushNotificationCampaign[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: String(data.id ?? d.id),
              type: (data.type ?? 'exclusive_offer') as PushNotificationCampaign['type'],
              title: String(data.title ?? ''),
              body: String(data.body ?? ''),
              promoCode: String(data.promoCode ?? ''),
              targetTab: (data.targetTab ?? 'home') as PushNotificationCampaign['targetTab'],
              audience: (data.audience === 'specific_customer'
                ? 'specific_customer'
                : 'all_customers') as PushNotificationCampaign['audience'],
              recipientHash: String(data.recipientHash ?? ''),
              recipientLabel: String(data.recipientLabel ?? ''),
              appointmentId: String(data.appointmentId ?? ''),
              appointmentDate: String(data.appointmentDate ?? ''),
              appointmentTime: String(data.appointmentTime ?? ''),
              recipientCount: Number(data.recipientCount ?? 0),
              createdAt: toISOStringSafe(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

        if (!pushFeedHydratedRef.current) {
          pushFeedHydratedRef.current = true;
          // Mark historical notifications as already seen so opening the app doesn't spam alerts
          list.forEach((n) => seenNotificationIdsRef.current.add(n.id));
          saveToStorage(
            STORAGE_KEYS.seenNotificationIds,
            Array.from(seenNotificationIdsRef.current).slice(-200)
          );
        }

        setPushNotifications(list);
        saveToStorage(STORAGE_KEYS.pushNotifications, list.slice(0, 60));
      },
      (err) => reportFirestoreError(err, OperationType.LIST, 'pushNotifications')
    );

    return () => {
      unsubSettings();
      unsubPackages();
      unsubLehengas();
      unsubProducts();
      unsubTestimonials();
      unsubSlotLocks();
      unsubPushNotifications();
    };
  }, [reportFirestoreError]);

  // 3. Authenticated Private User & Admin Real-Time Subscriptions
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return;

    const unsubProfile = onSnapshot(
      doc(db, 'users', firebaseUser.uid),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          const profile: CustomerUser = {
            id: String(d.id ?? firebaseUser.uid),
            name: String(d.name ?? firebaseUser.displayName ?? 'Queens Guest'),
            email: String(d.email ?? firebaseUser.email ?? ''),
            phone: String(d.phone ?? ''),
            address: String(d.address ?? ''),
            passwordHash: '',
            createdAt: toISOStringSafe(d.createdAt),
          };
          setCloudProfile(profile);
          if (Array.isArray(d.wishlist)) {
            setWishlist(d.wishlist.filter((x): x is string => typeof x === 'string'));
          }
          if (Array.isArray(d.cart)) {
            setCart(d.cart as CartItem[]);
          }
        }
      },
      (err) => reportFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`)
    );

    const apptQuery = isCloudAdmin
      ? collection(db, 'appointments')
      : query(collection(db, 'appointments'), where('userId', '==', firebaseUser.uid));

    const unsubAppointments = onSnapshot(
      apptQuery,
      (snap) => {
        const list: MakeupAppointment[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              bookingId: String(data.bookingId ?? d.id),
              userId: String(data.userId ?? ''),
              packageId: String(data.packageId ?? ''),
              packageName: String(data.packageName ?? ''),
              category: data.category as MakeupAppointment['category'],
              date: String(data.date ?? ''),
              timeSlot: String(data.timeSlot ?? ''),
              price: Number(data.price ?? 0),
              paidAmount: Number(data.paidAmount ?? 0),
              paymentPlan: data.paymentPlan as MakeupAppointment['paymentPlan'],
              paymentMethod: data.paymentMethod as PaymentMethod,
              status: data.status as MakeupAppointment['status'],
              customerName: String(data.customerName ?? ''),
              customerPhone: String(data.customerPhone ?? ''),
              customerEmail: String(data.customerEmail ?? ''),
              venueType: data.venueType as MakeupAppointment['venueType'],
              address: String(data.address ?? ''),
              notes: String(data.notes ?? ''),
              createdAt: toISOStringSafe(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setAppointments(list);
      },
      (err) => reportFirestoreError(err, OperationType.LIST, 'appointments')
    );

    const lehengaQuery = isCloudAdmin
      ? collection(db, 'lehengaBookings')
      : query(collection(db, 'lehengaBookings'), where('userId', '==', firebaseUser.uid));

    const unsubLehengaBookings = onSnapshot(
      lehengaQuery,
      (snap) => {
        const list: LehengaBooking[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              bookingId: String(data.bookingId ?? d.id),
              userId: String(data.userId ?? ''),
              lehengaId: String(data.lehengaId ?? ''),
              lehengaName: String(data.lehengaName ?? ''),
              mode: (data.mode === 'buy' ? 'buy' : 'rent') as LehengaBooking['mode'],
              size: String(data.size ?? 'M'),
              colorName: String(data.colorName ?? ''),
              colorHex: String(data.colorHex ?? '#BE185D'),
              eventDate: String(data.eventDate ?? ''),
              rentalDays: Number(data.rentalDays ?? 0),
              endDate: String(data.endDate ?? ''),
              totalAmount: Number(data.totalAmount ?? 0),
              paymentMethod: data.paymentMethod as PaymentMethod,
              status: data.status as LehengaBooking['status'],
              customerName: String(data.customerName ?? ''),
              customerPhone: String(data.customerPhone ?? ''),
              customerEmail: String(data.customerEmail ?? ''),
              address: String(data.address ?? ''),
              createdAt: toISOStringSafe(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setLehengaBookings(list);
      },
      (err) => reportFirestoreError(err, OperationType.LIST, 'lehengaBookings')
    );

    const ordersQuery = isCloudAdmin
      ? collection(db, 'orders')
      : query(collection(db, 'orders'), where('userId', '==', firebaseUser.uid));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list: CosmeticOrder[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              orderId: String(data.orderId ?? d.id),
              userId: String(data.userId ?? ''),
              items: Array.isArray(data.items) ? data.items : [],
              subtotal: Number(data.subtotal ?? 0),
              discount: Number(data.discount ?? 0),
              promoCode: data.promoCode ? String(data.promoCode) : null,
              shipping: Number(data.shipping ?? 0),
              total: Number(data.total ?? 0),
              paymentMethod: data.paymentMethod as PaymentMethod,
              status: data.status as CosmeticOrder['status'],
              customerName: String(data.customerName ?? ''),
              customerPhone: String(data.customerPhone ?? ''),
              customerEmail: String(data.customerEmail ?? ''),
              address: String(data.address ?? ''),
              createdAt: toISOStringSafe(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setOrders(list);
      },
      (err) => reportFirestoreError(err, OperationType.LIST, 'orders')
    );

    let unsubUsers = () => {};
    let unsubRegistrations = () => {};
    let unsubPriceInquiries = () => {};
    let unsubFcmDevices = () => {};
    if (isCloudAdmin) {
      let cloudUsersList: CustomerUser[] = [];
      let cloudRegList: CustomerUser[] = [];

      const mergeAllCustomers = () => {
        setUsers((prevLocal) => {
          const map = new Map<string, CustomerUser>();
          for (const u of prevLocal) {
            map.set(u.id, u);
          }
          for (const u of cloudRegList) {
            const existing = map.get(u.id);
            map.set(u.id, {
              ...u,
              passwordHash: existing?.passwordHash ?? '',
            });
          }
          for (const u of cloudUsersList) {
            const existing = map.get(u.id);
            map.set(u.id, {
              id: u.id,
              name: u.name || existing?.name || 'Queens Guest',
              email: u.email || existing?.email || '',
              phone: u.phone || existing?.phone || '',
              address: u.address || existing?.address || '',
              passwordHash: existing?.passwordHash ?? '',
              createdAt: u.createdAt || existing?.createdAt || new Date().toISOString(),
              authMethod: u.authMethod ?? existing?.authMethod ?? 'Google Sign-In',
            });
          }
          return Array.from(map.values()).sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt)
          );
        });
      };

      unsubUsers = onSnapshot(
        collection(db, 'users'),
        (snap) => {
          cloudUsersList = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: String(data.id ?? d.id),
              name: String(data.name ?? ''),
              email: String(data.email ?? ''),
              phone: String(data.phone ?? ''),
              address: String(data.address ?? ''),
              passwordHash: '',
              createdAt: toISOStringSafe(data.createdAt),
              authMethod: 'Google Sign-In',
            };
          });
          mergeAllCustomers();
        },
        (err) => reportFirestoreError(err, OperationType.LIST, 'users')
      );

      unsubRegistrations = onSnapshot(
        collection(db, 'customerRegistrations'),
        (snap) => {
          cloudRegList = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: String(data.id ?? d.id),
              name: String(data.name ?? ''),
              email: String(data.email ?? ''),
              phone: String(data.phone ?? ''),
              address: String(data.address ?? ''),
              passwordHash: '',
              createdAt: toISOStringSafe(data.createdAt),
              authMethod:
                data.authMethod === 'Google Sign-In' ? 'Google Sign-In' : 'Form Register',
            };
          });
          mergeAllCustomers();
        },
        (err) => reportFirestoreError(err, OperationType.LIST, 'customerRegistrations')
      );

      unsubPriceInquiries = onSnapshot(
        collection(db, 'priceInquiries'),
        (snap) => {
          const list: PriceInquiry[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                inquiryId: String(data.inquiryId ?? d.id),
                itemType: (data.itemType ?? 'general') as PriceInquiry['itemType'],
                itemId: String(data.itemId ?? ''),
                itemName: String(data.itemName ?? ''),
                itemCategory: String(data.itemCategory ?? ''),
                itemImageUrl: data.itemImageUrl ? String(data.itemImageUrl) : undefined,
                customerName: String(data.customerName ?? ''),
                customerPhone: String(data.customerPhone ?? ''),
                customerEmail: String(data.customerEmail ?? ''),
                eventDate: String(data.eventDate ?? ''),
                notes: String(data.notes ?? ''),
                status: (data.status ?? 'New') as PriceInquiry['status'],
                adminNote: String(data.adminNote ?? ''),
                createdAt: toISOStringSafe(data.createdAt),
              };
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setPriceInquiries(list);
        },
        (err) => reportFirestoreError(err, OperationType.LIST, 'priceInquiries')
      );

      unsubFcmDevices = onSnapshot(
        collection(db, 'fcmTokens'),
        (snap) => {
          const list: FcmDeviceToken[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                deviceId: String(data.deviceId ?? d.id),
                token: String(data.token ?? ''),
                hasFcmToken: Boolean(data.hasFcmToken),
                permissionState:
                  data.permissionState === 'granted' || data.permissionState === 'denied'
                    ? data.permissionState
                    : 'default',
                platform:
                  data.platform === 'pwa' || data.platform === 'android' || data.platform === 'ios'
                    ? data.platform
                    : 'web',
                appointmentReminders: Boolean(data.appointmentReminders),
                exclusiveOffers: Boolean(data.exclusiveOffers),
                customerName: String(data.customerName ?? ''),
                customerPhone: String(data.customerPhone ?? ''),
                userId: String(data.userId ?? ''),
                recipientHash: String(data.recipientHash ?? ''),
                createdAt: toISOStringSafe(data.createdAt),
                updatedAt: toISOStringSafe(data.updatedAt),
              };
            })
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
          setFcmDevices(list);
        },
        (err) => reportFirestoreError(err, OperationType.LIST, 'fcmTokens')
      );
    }

    return () => {
      unsubProfile();
      unsubAppointments();
      unsubLehengaBookings();
      unsubOrders();
      unsubUsers();
      unsubRegistrations();
      unsubPriceInquiries();
      unsubFcmDevices();
    };
  }, [authReady, firebaseUser, isCloudAdmin, reportFirestoreError]);

  // Push the current live catalog (including all uploaded photos, prices & unavailable dates) to Firestore
  const pushCatalogSnapshotToCloud = useCallback(
    async (payload: {
      settings: StudioSettings;
      packages: MakeupPackage[];
      lehengasList: LehengaItem[];
      productsList: CosmeticProduct[];
      testimonialsList: Testimonial[];
      toastMessage: string;
    }) => {
      if (!isCloudAdmin) {
        showToast('Verify your Admin Password in the top bar to sync live to customers');
        return;
      }
      setIsSyncingCloud(true);
      try {
        await setDoc(doc(db, 'studioSettings', 'main'), toFirestoreStudioSettings(payload.settings));
        await Promise.all([
          ...payload.packages.map((pkg) =>
            setDoc(doc(db, 'makeupPackages', pkg.id), toFirestoreMakeupPackage(pkg))
          ),
          ...payload.lehengasList.map((l) =>
            setDoc(doc(db, 'lehengas', l.id), toFirestoreLehenga(l))
          ),
          ...payload.productsList.map((p) =>
            setDoc(doc(db, 'cosmeticProducts', p.id), toFirestoreCosmeticProduct(p))
          ),
          ...payload.testimonialsList.map((t) =>
            setDoc(doc(db, 'testimonials', t.id), toFirestoreTestimonial(t))
          ),
        ]);
        pendingCloudSyncRef.current = false;
        setPendingCloudSync(false);
        showToast(payload.toastMessage);
      } catch (err) {
        reportFirestoreError(err, OperationType.WRITE, 'studioSettings/main');
      } finally {
        setIsSyncingCloud(false);
      }
    },
    [isCloudAdmin, reportFirestoreError, showToast]
  );

  // Sync Admin's current live catalog, photos, and settings to Firestore for all customers
  const seedCloudCatalog = useCallback(async () => {
    await pushCatalogSnapshotToCloud({
      settings: studioSettings,
      packages: makeupPackages,
      lehengasList: lehengas,
      productsList: cosmeticProducts,
      testimonialsList: testimonials,
      toastMessage: 'All photos, prices & catalog synced live to customers!',
    });
  }, [
    pushCatalogSnapshotToCloud,
    studioSettings,
    makeupPackages,
    lehengas,
    cosmeticProducts,
    testimonials,
  ]);

  // Auto-push pending local admin edits & photos as soon as Cloud Admin connects (or seed if empty)
  useEffect(() => {
    if (!isCloudAdmin || isSyncingCloud) return;
    if (pendingCloudSync) {
      void seedCloudCatalog();
      return;
    }
    if (!hasAttemptedAutoSeed.current && firestorePackagesCount.current === 0) {
      hasAttemptedAutoSeed.current = true;
      void seedCloudCatalog();
    }
  }, [isCloudAdmin, pendingCloudSync, isSyncingCloud, seedCloudCatalog, cloudConnected]);

  const currentUser = useMemo(() => {
    if (cloudProfile) return cloudProfile;
    return users.find((u) => u.id === sessionUserId) ?? null;
  }, [cloudProfile, users, sessionUserId]);

  const navigateToMakeupBooking = (packageId?: string) => {
    if (packageId) setSelectedMakeupPackageId(packageId);
    setActiveTab('makeup');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Google Sign-In via Firebase Auth (Customer optional sign-in)
  const signInWithGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      showToast(`Signed in with Google · ${user.displayName || user.email}`);
      return { ok: true };
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Google Sign-In was cancelled or blocked.';
      showToast(msg);
      return { ok: false, error: msg };
    }
  };

  // Password-Only Firebase Auth Verification for Studio Owner (Zero Google Sign-In required)
  const connectAdminCloudWithPassword = async (
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanPassword = password.trim();
    if (!cleanPassword) return { ok: false, error: 'Please enter the Admin Password.' };

    const candidateHash = await hashSecret(cleanPassword);
    const defaultHash = candidateHash.startsWith('fb_')
      ? DEFAULT_ADMIN_PASS_FB
      : DEFAULT_ADMIN_PASS_SHA256;
    const expectedHash = adminPinHash ?? defaultHash;
    if (!safeHashEqual(candidateHash, expectedHash)) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    if (
      auth.currentUser &&
      auth.currentUser.emailVerified &&
      (auth.currentUser.email ?? '').toLowerCase() === ADMIN_EMAIL.toLowerCase()
    ) {
      setIsCloudAdmin(true);
      setAdminCloudStatus('connected');
      return { ok: true };
    }

    const extractCode = (err: unknown): string =>
      err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';

    try {
      const cred = await signInWithEmailAndPassword(auth, ADMIN_EMAIL, cleanPassword);
      if (cred.user.emailVerified) {
        setIsCloudAdmin(true);
        setAdminCloudStatus('connected');
        showToast('Admin Cloud Sync Active · Changes live for all customers');
        return { ok: true };
      }
      setAdminCloudStatus('needs_verification');
      void sendEmailVerification(cred.user).catch(() => {});
      showToast(`1-time verification link sent to ${ADMIN_EMAIL}`);
      return { ok: true };
    } catch (signInErr) {
      const code = extractCode(signInErr);
      if (code === 'auth/operation-not-allowed') {
        setAdminCloudStatus('needs_email_provider');
        return { ok: false, error: 'Enable Email/Password sign-in once in Firebase Console.' };
      }

      if (
        code === 'auth/user-not-found' ||
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password'
      ) {
        try {
          const created = await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, cleanPassword);
          setAdminCloudStatus('needs_verification');
          void sendEmailVerification(created.user).catch(() => {});
          showToast(`1-time verification link sent to ${ADMIN_EMAIL}`);
          return { ok: true };
        } catch (createErr) {
          const createCode = extractCode(createErr);
          if (createCode === 'auth/operation-not-allowed') {
            setAdminCloudStatus('needs_email_provider');
            return {
              ok: false,
              error: 'Enable Email/Password sign-in once in Firebase Console.',
            };
          }
          if (createCode === 'auth/email-already-in-use') {
            setAdminCloudStatus('needs_password_link');
            return {
              ok: false,
              error: `Click "Send Password Link" to attach your password to ${ADMIN_EMAIL}.`,
            };
          }
        }
      }

      return { ok: false, error: 'Unable to activate cloud sync right now.' };
    }
  };

  const refreshAdminVerification = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      const isOwner =
        (auth.currentUser.email ?? '').toLowerCase() === ADMIN_EMAIL.toLowerCase();
      if (isOwner && auth.currentUser.emailVerified) {
        setIsCloudAdmin(true);
        setAdminCloudStatus('connected');
        showToast('Owner verified! Live customer sync is now permanently active.');
        return true;
      }
      showToast(`Still waiting for verification link click in ${ADMIN_EMAIL}`);
      return false;
    } catch {
      showToast('Could not refresh verification status. Please try again.');
      return false;
    }
  };

  const resendAdminVerification = async (): Promise<void> => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      showToast(`Verification link resent to ${ADMIN_EMAIL}`);
    } catch {
      showToast('Verification email was sent recently. Please check your Gmail inbox / spam.');
    }
  };

  const sendAdminPasswordLink = async (): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, ADMIN_EMAIL);
      showToast(`Password setup link sent to ${ADMIN_EMAIL} — set your admin password there!`);
    } catch {
      showToast('Enable Email/Password in Firebase Console first, then retry.');
    }
  };

  // Admin Access & Settings Handlers (Password-Only Full Control)
  const unlockAdmin = async (password: string) => {
    const cleanPassword = password.trim();
    if (!cleanPassword) return { ok: false, error: 'Please enter the Admin Password.' };
    const candidateHash = await hashSecret(cleanPassword);
    const defaultHash = candidateHash.startsWith('fb_')
      ? DEFAULT_ADMIN_PASS_FB
      : DEFAULT_ADMIN_PASS_SHA256;
    const expectedHash = adminPinHash ?? defaultHash;
    if (!safeHashEqual(candidateHash, expectedHash)) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    setIsAdminUnlocked(true);
    saveToStorage(STORAGE_KEYS.adminUnlocked, true);
    const cloudRes = await connectAdminCloudWithPassword(cleanPassword);
    if (cloudRes.ok && isCloudAdmin) {
      showToast('Admin Panel unlocked · Live Cloud Control Active');
    } else if (!cloudRes.ok) {
      showToast('Admin Panel unlocked (session saved on this device)');
    }
    return { ok: true };
  };

  const lockAdmin = () => {
    setIsAdminUnlocked(false);
    saveToStorage(STORAGE_KEYS.adminUnlocked, false);
    showToast('Admin session locked');
  };

  const updateAdminPin = async (newPin: string) => {
    const clean = newPin.trim();
    if (clean.length < 6) {
      return { ok: false, error: 'Admin password must be at least 6 characters.' };
    }
    const hashed = await hashSecret(clean);
    setAdminPinHash(hashed);
    if (
      auth.currentUser &&
      (auth.currentUser.email ?? '').toLowerCase() === ADMIN_EMAIL.toLowerCase()
    ) {
      try {
        await updatePassword(auth.currentUser, clean);
      } catch {
        // Password change still saved locally even if recent re-auth is required
      }
    }
    showToast('Admin password updated securely');
    return { ok: true };
  };

  const updateStudioSettings = (updates: Partial<StudioSettings>) => {
    const merged: StudioSettings = {
      ...studioSettings,
      ...updates,
      whatsappPhone: normalizeWhatsAppPhone(
        updates.whatsappPhone !== undefined ? updates.whatsappPhone : studioSettings.whatsappPhone
      ),
    };
    setStudioSettings(merged);
    if (isCloudAdmin) {
      void setDoc(doc(db, 'studioSettings', 'main'), toFirestoreStudioSettings(merged)).catch(
        (err) => reportFirestoreError(err, OperationType.WRITE, 'studioSettings/main')
      );
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
    }
    const baseMsg =
      typeof updates.hidePrices === 'boolean' && Object.keys(updates).length === 1
        ? updates.hidePrices
          ? 'Prices hidden — Request for Price mode active'
          : 'Prices visible on storefront'
        : 'Studio settings updated';
    showToast(
      isCloudAdmin
        ? `${baseMsg} · Live for customers`
        : `${baseMsg} (local only — verify Admin Password in the top bar so customers see it)`
    );
  };

  const toggleManualBlockedSlot = (date: string, timeSlot: string) => {
    const current = manualBlockedSlots[date] ?? [];
    const exists = current.includes(timeSlot);
    const nextForDate = exists
      ? current.filter((s) => s !== timeSlot)
      : [...current, timeSlot];

    setManualBlockedSlots((prev) => ({ ...prev, [date]: nextForDate }));

    if (isCloudAdmin && firebaseUser) {
      const slotKey = makeSlotKey(date, timeSlot);
      if (exists) {
        void deleteDoc(doc(db, 'slotLocks', slotKey)).catch((err) =>
          reportFirestoreError(err, OperationType.DELETE, `slotLocks/${slotKey}`)
        );
      } else {
        void setDoc(doc(db, 'slotLocks', slotKey), {
          date,
          timeSlot,
          source: 'admin_blocked',
          ownerUid: firebaseUser.uid,
          createdAt: serverTimestamp(),
        }).catch((err) =>
          reportFirestoreError(err, OperationType.CREATE, `slotLocks/${slotKey}`)
        );
      }
    }

    showToast(exists ? `Released ${timeSlot} on ${date}` : `Blocked ${timeSlot} on ${date}`);
  };

  const resetDemoData = () => {
    setMakeupPackages(MAKEUP_PACKAGES);
    setLehengas(LEHENGAS);
    setCosmeticProducts(COSMETIC_PRODUCTS);
    setTestimonials(TESTIMONIALS);
    setStudioSettings(DEFAULT_STUDIO_SETTINGS);
    setManualBlockedSlots({});
    if (isCloudAdmin) {
      void pushCatalogSnapshotToCloud({
        settings: DEFAULT_STUDIO_SETTINGS,
        packages: MAKEUP_PACKAGES,
        lehengasList: LEHENGAS,
        productsList: COSMETIC_PRODUCTS,
        testimonialsList: TESTIMONIALS,
        toastMessage: 'Default catalog restored & synced live to customers',
      });
    } else {
      setAppointments(getInitialSeededAppointments());
      setLehengaBookings(getInitialSeededLehengaBookings());
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast('Catalog defaults restored locally — connect Live Sync to publish');
    }
  };

  // Admin CRUD: Makeup Packages & Appointments
  const addMakeupPackage = (pkg: Omit<MakeupPackage, 'id'>) => {
    const cleanImageUrl = (pkg.imageUrl ?? '').trim().slice(0, 350000);
    const created: MakeupPackage = {
      ...pkg,
      id: `mkp-${Date.now()}`,
      featured: Boolean(pkg.featured),
      imageUrl: cleanImageUrl || undefined,
    };
    setMakeupPackages((prev) => [created, ...prev]);
    if (isCloudAdmin) {
      void setDoc(doc(db, 'makeupPackages', created.id), toFirestoreMakeupPackage(created)).catch(
        (err) => reportFirestoreError(err, OperationType.CREATE, `makeupPackages/${created.id}`)
      );
      showToast(`Added package: ${created.name} · Live for customers`);
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast(`Saved ${created.name} locally — verify Admin Password in the top bar so customers see it`);
    }
  };

  const updateMakeupPackage = (id: string, updates: Partial<MakeupPackage>) => {
    const current = makeupPackages.find((p) => p.id === id);
    if (!current) return;
    const rawImg = updates.imageUrl !== undefined ? updates.imageUrl : current.imageUrl;
    const cleanImageUrl = (rawImg ?? '').trim().slice(0, 350000);
    const updated: MakeupPackage = {
      ...current,
      ...updates,
      imageUrl: cleanImageUrl || undefined,
    };
    setMakeupPackages((prev) => prev.map((p) => (p.id === id ? updated : p)));
    if (isCloudAdmin) {
      void setDoc(doc(db, 'makeupPackages', id), toFirestoreMakeupPackage(updated)).catch((err) =>
        reportFirestoreError(err, OperationType.UPDATE, `makeupPackages/${id}`)
      );
      showToast('Makeup package & photo updated · Live for customers');
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast('Saved on this device — verify Admin Password in the top bar so customers see it');
    }
  };

  const deleteMakeupPackage = (id: string) => {
    setMakeupPackages((prev) => prev.filter((p) => p.id !== id));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'makeupPackages', id)).catch((err) =>
        reportFirestoreError(err, OperationType.DELETE, `makeupPackages/${id}`)
      );
      showToast('Makeup package removed · Live for customers');
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast('Removed locally — connect Live Sync to update customers');
    }
  };

  const updateAppointmentStatus = (
    bookingId: string,
    status: MakeupAppointment['status']
  ) => {
    const target = appointments.find((a) => a.bookingId === bookingId);
    setAppointments((prev) =>
      prev.map((a) => (a.bookingId === bookingId ? { ...a, status } : a))
    );
    if (isCloudAdmin) {
      void updateDoc(doc(db, 'appointments', bookingId), {
        status,
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        reportFirestoreError(err, OperationType.UPDATE, `appointments/${bookingId}`)
      );
      if (status === 'Cancelled' && target) {
        const slotKey = makeSlotKey(target.date, target.timeSlot);
        void deleteDoc(doc(db, 'slotLocks', slotKey)).catch(() => {});
      }
    }
    showToast(`Appointment ${bookingId} marked as ${status}`);
  };

  const deleteAppointment = (bookingId: string) => {
    const target = appointments.find((a) => a.bookingId === bookingId);
    setAppointments((prev) => prev.filter((a) => a.bookingId !== bookingId));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'appointments', bookingId)).catch((err) =>
        reportFirestoreError(err, OperationType.DELETE, `appointments/${bookingId}`)
      );
      if (target) {
        const slotKey = makeSlotKey(target.date, target.timeSlot);
        void deleteDoc(doc(db, 'slotLocks', slotKey)).catch(() => {});
      }
    }
    showToast(`Removed appointment ${bookingId}`);
  };

  // Admin CRUD: Lehengas & Bookings
  const addLehenga = (item: Omit<LehengaItem, 'id'>) => {
    const cleanImageUrl = (item.imageUrl ?? '').trim().slice(0, 350000);
    const cleanUnavailable = sanitizeUnavailableDates(item.unavailableDates);
    const created: LehengaItem = {
      ...item,
      id: `lhg-${Date.now()}`,
      featured: Boolean(item.featured),
      imageUrl: cleanImageUrl || undefined,
      unavailableDates: cleanUnavailable,
    };
    setLehengas((prev) => [created, ...prev]);
    if (isCloudAdmin) {
      void setDoc(doc(db, 'lehengas', created.id), toFirestoreLehenga(created)).catch((err) =>
        reportFirestoreError(err, OperationType.CREATE, `lehengas/${created.id}`)
      );
      showToast(`Added lehenga: ${created.name} · Live for customers`);
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast(`Saved ${created.name} locally — verify Admin Password in the top bar so customers see it`);
    }
  };

  const updateLehenga = (id: string, updates: Partial<LehengaItem>) => {
    const current = lehengas.find((l) => l.id === id);
    if (!current) return;
    const rawImg = updates.imageUrl !== undefined ? updates.imageUrl : current.imageUrl;
    const cleanImageUrl = (rawImg ?? '').trim().slice(0, 350000);
    const cleanUnavailable = sanitizeUnavailableDates(
      updates.unavailableDates !== undefined ? updates.unavailableDates : current.unavailableDates
    );
    const updated: LehengaItem = {
      ...current,
      ...updates,
      imageUrl: cleanImageUrl || undefined,
      unavailableDates: cleanUnavailable,
    };
    setLehengas((prev) => prev.map((l) => (l.id === id ? updated : l)));
    if (isCloudAdmin) {
      void setDoc(doc(db, 'lehengas', id), toFirestoreLehenga(updated)).catch((err) =>
        reportFirestoreError(err, OperationType.UPDATE, `lehengas/${id}`)
      );
      showToast('Lehenga & photo updated · Live for customers');
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast('Saved on this device — verify Admin Password in the top bar so customers see it');
    }
  };

  const toggleLehengaUnavailableDate = (lehengaId: string, dateISO: string) => {
    if (!ISO_DATE_RE.test(dateISO)) return;
    const target = lehengas.find((l) => l.id === lehengaId);
    if (!target) return;
    const currentDates = sanitizeUnavailableDates(target.unavailableDates);
    const exists = currentDates.includes(dateISO);
    const nextDates = exists
      ? currentDates.filter((d) => d !== dateISO)
      : [...currentDates, dateISO].sort();
    updateLehenga(lehengaId, { unavailableDates: nextDates });
    showToast(
      exists
        ? `${target.name} marked Available on ${dateISO}`
        : `${target.name} marked Unavailable on ${dateISO}`
    );
  };

  const setLehengaUnavailableRange = (
    lehengaId: string,
    startDate: string,
    endDate: string,
    markUnavailable: boolean
  ) => {
    if (!ISO_DATE_RE.test(startDate) || !ISO_DATE_RE.test(endDate)) return;
    const target = lehengas.find((l) => l.id === lehengaId);
    if (!target) return;
    const [from, to] = startDate <= endDate ? [startDate, endDate] : [endDate, startDate];
    const rangeDates: string[] = [];
    let cursor = from;
    for (let i = 0; i < 60 && cursor <= to; i++) {
      rangeDates.push(cursor);
      cursor = addDaysISO(cursor, 1);
    }
    const existingSet = new Set(sanitizeUnavailableDates(target.unavailableDates));
    for (const d of rangeDates) {
      if (markUnavailable) existingSet.add(d);
      else existingSet.delete(d);
    }
    updateLehenga(lehengaId, { unavailableDates: Array.from(existingSet).sort() });
    showToast(
      markUnavailable
        ? `Marked ${rangeDates.length} day(s) unavailable for ${target.name}`
        : `Cleared ${rangeDates.length} day(s) for ${target.name}`
    );
  };

  const clearLehengaUnavailableDates = (lehengaId: string, monthPrefix?: string) => {
    const target = lehengas.find((l) => l.id === lehengaId);
    if (!target) return;
    const currentDates = sanitizeUnavailableDates(target.unavailableDates);
    const nextDates = monthPrefix
      ? currentDates.filter((d) => !d.startsWith(monthPrefix))
      : [];
    updateLehenga(lehengaId, { unavailableDates: nextDates });
    showToast(
      monthPrefix
        ? `Cleared unavailable dates in ${monthPrefix} for ${target.name}`
        : `Cleared all unavailable dates for ${target.name}`
    );
  };

  const deleteLehenga = (id: string) => {
    setLehengas((prev) => prev.filter((l) => l.id !== id));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'lehengas', id)).catch((err) =>
        reportFirestoreError(err, OperationType.DELETE, `lehengas/${id}`)
      );
      showToast('Lehenga removed from vault · Live for customers');
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast('Removed locally — connect Live Sync to update customers');
    }
  };

  const updateLehengaBookingStatus = (
    bookingId: string,
    status: LehengaBooking['status']
  ) => {
    setLehengaBookings((prev) =>
      prev.map((b) => (b.bookingId === bookingId ? { ...b, status } : b))
    );
    if (isCloudAdmin) {
      void updateDoc(doc(db, 'lehengaBookings', bookingId), {
        status,
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        reportFirestoreError(err, OperationType.UPDATE, `lehengaBookings/${bookingId}`)
      );
    }
    showToast(`Lehenga booking ${bookingId} marked as ${status}`);
  };

  const deleteLehengaBooking = (bookingId: string) => {
    setLehengaBookings((prev) => prev.filter((b) => b.bookingId !== bookingId));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'lehengaBookings', bookingId)).catch((err) =>
        reportFirestoreError(err, OperationType.DELETE, `lehengaBookings/${bookingId}`)
      );
    }
    showToast(`Lehenga booking ${bookingId} deleted`);
  };

  // Admin CRUD: Cosmetics & Orders
  const addCosmeticProduct = (item: Omit<CosmeticProduct, 'id'>) => {
    const cleanImageUrl = (item.imageUrl ?? '').trim().slice(0, 350000);
    const created: CosmeticProduct = {
      ...item,
      id: `prd-${Date.now()}`,
      bestSeller: Boolean(item.bestSeller),
      imageUrl: cleanImageUrl || undefined,
    };
    setCosmeticProducts((prev) => [created, ...prev]);
    if (isCloudAdmin) {
      void setDoc(
        doc(db, 'cosmeticProducts', created.id),
        toFirestoreCosmeticProduct(created)
      ).catch((err) =>
        reportFirestoreError(err, OperationType.CREATE, `cosmeticProducts/${created.id}`)
      );
      showToast(`Added product: ${created.name} · Live for customers`);
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast(`Saved ${created.name} locally — verify Admin Password in the top bar so customers see it`);
    }
  };

  const updateCosmeticProduct = (id: string, updates: Partial<CosmeticProduct>) => {
    const current = cosmeticProducts.find((p) => p.id === id);
    if (!current) return;
    const rawImg = updates.imageUrl !== undefined ? updates.imageUrl : current.imageUrl;
    const cleanImageUrl = (rawImg ?? '').trim().slice(0, 350000);
    const updated: CosmeticProduct = {
      ...current,
      ...updates,
      imageUrl: cleanImageUrl || undefined,
    };
    setCosmeticProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    if (isCloudAdmin) {
      void setDoc(doc(db, 'cosmeticProducts', id), toFirestoreCosmeticProduct(updated)).catch(
        (err) => reportFirestoreError(err, OperationType.UPDATE, `cosmeticProducts/${id}`)
      );
      showToast('Product & photo updated · Live for customers');
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast('Saved on this device — verify Admin Password in the top bar so customers see it');
    }
  };

  const deleteCosmeticProduct = (id: string) => {
    setCosmeticProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.productId !== id));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'cosmeticProducts', id)).catch((err) =>
        reportFirestoreError(err, OperationType.DELETE, `cosmeticProducts/${id}`)
      );
      showToast('Product removed · Live for customers');
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast('Removed locally — connect Live Sync to update customers');
    }
  };

  const updateOrderStatus = (orderId: string, status: CosmeticOrder['status']) => {
    setOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, status } : o)));
    if (isCloudAdmin) {
      void updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        reportFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`)
      );
    }
    showToast(`Order ${orderId} updated to ${status}`);
  };

  const deleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'orders', orderId)).catch((err) =>
        reportFirestoreError(err, OperationType.DELETE, `orders/${orderId}`)
      );
    }
    showToast(`Order ${orderId} removed`);
  };

  // Admin CRUD: Testimonials
  const addTestimonial = (t: Omit<Testimonial, 'id'>) => {
    const created: Testimonial = { ...t, id: `t-${Date.now()}` };
    setTestimonials((prev) => [created, ...prev]);
    if (isCloudAdmin) {
      void setDoc(doc(db, 'testimonials', created.id), toFirestoreTestimonial(created)).catch(
        (err) => reportFirestoreError(err, OperationType.CREATE, `testimonials/${created.id}`)
      );
      showToast('Client testimonial published · Live for customers');
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast('Testimonial saved locally — verify Admin Password in the top bar so customers see it');
    }
  };

  const deleteTestimonial = (id: string) => {
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'testimonials', id)).catch((err) =>
        reportFirestoreError(err, OperationType.DELETE, `testimonials/${id}`)
      );
      showToast('Testimonial removed · Live for customers');
    } else {
      pendingCloudSyncRef.current = true;
      setPendingCloudSync(true);
      showToast('Removed locally — connect Live Sync to update customers');
    }
  };

  const deleteCustomer = (customerId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== customerId));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'customerRegistrations', customerId)).catch(() => {});
      void deleteDoc(doc(db, 'users', customerId)).catch(() => {});
    }
    showToast('Customer record removed');
  };

  // Price Request Leads (Customer Submit -> Admin Live Inbox)
  const openPriceRequest = useCallback((target: PriceRequestTarget) => {
    setPriceRequestTarget(target);
  }, []);

  const closePriceRequest = useCallback(() => {
    setPriceRequestTarget(null);
  }, []);

  const submitPriceInquiry: StoreContextValue['submitPriceInquiry'] = async (input) => {
    const cleanName = input.customerName.trim().slice(0, 100);
    const cleanPhone = input.customerPhone.replace(/[^\d+\s-]/g, '').trim().slice(0, 20);
    const digitCount = cleanPhone.replace(/\D/g, '').length;
    if (!cleanName) {
      return { ok: false, error: 'Please enter your name.' };
    }
    if (digitCount < 7) {
      return { ok: false, error: 'Please enter a valid mobile / WhatsApp number.' };
    }

    const inquiryId = generateBookingId('PRC');
    const cleanImg = (input.itemImageUrl ?? '').trim().slice(0, 350000);
    const inquiry: PriceInquiry = {
      inquiryId,
      itemType: input.itemType,
      itemId: input.itemId.slice(0, 128),
      itemName: input.itemName.trim().slice(0, 140),
      itemCategory: input.itemCategory.trim().slice(0, 80),
      itemImageUrl: cleanImg || undefined,
      customerName: cleanName,
      customerPhone: cleanPhone,
      customerEmail: input.customerEmail.trim().slice(0, 160),
      eventDate: input.eventDate.trim().slice(0, 20),
      notes: input.notes.trim().slice(0, 600),
      status: 'New',
      adminNote: '',
      createdAt: new Date().toISOString(),
    };

    setPriceInquiries((prev) => [inquiry, ...prev]);

    try {
      await setDoc(doc(db, 'priceInquiries', inquiryId), {
        inquiryId,
        itemType: inquiry.itemType,
        itemId: inquiry.itemId,
        itemName: inquiry.itemName,
        itemCategory: inquiry.itemCategory,
        ...(cleanImg ? { itemImageUrl: cleanImg } : {}),
        customerName: inquiry.customerName,
        customerPhone: inquiry.customerPhone,
        customerEmail: inquiry.customerEmail,
        eventDate: inquiry.eventDate,
        notes: inquiry.notes,
        status: 'New',
        adminNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      reportFirestoreError(err, OperationType.CREATE, `priceInquiries/${inquiryId}`);
    }

    showToast(`Price request sent · ${inquiryId}`);
    return { ok: true, inquiry };
  };

  const updatePriceInquiry: StoreContextValue['updatePriceInquiry'] = (inquiryId, updates) => {
    const existing = priceInquiries.find((i) => i.inquiryId === inquiryId);
    if (!existing) return;
    const nextStatus = updates.status ?? existing.status;
    const nextNote =
      updates.adminNote !== undefined
        ? updates.adminNote.slice(0, 500)
        : existing.adminNote;

    setPriceInquiries((prev) =>
      prev.map((i) =>
        i.inquiryId === inquiryId ? { ...i, status: nextStatus, adminNote: nextNote } : i
      )
    );

    if (isCloudAdmin) {
      void updateDoc(doc(db, 'priceInquiries', inquiryId), {
        status: nextStatus,
        adminNote: nextNote,
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        reportFirestoreError(err, OperationType.UPDATE, `priceInquiries/${inquiryId}`)
      );
    }
    showToast(`Price request ${inquiryId} updated`);
  };

  const deletePriceInquiry = (inquiryId: string) => {
    setPriceInquiries((prev) => prev.filter((i) => i.inquiryId !== inquiryId));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'priceInquiries', inquiryId)).catch((err) =>
        reportFirestoreError(err, OperationType.DELETE, `priceInquiries/${inquiryId}`)
      );
    }
    showToast(`Price request ${inquiryId} deleted`);
  };

  // Local + Cloud Customer Authentication Handlers
  const signUp: StoreContextValue['signUp'] = async ({
    name,
    email,
    phone,
    address,
    password,
  }) => {
    const cleanName = name.trim().slice(0, 100);
    const cleanEmail = email.trim().toLowerCase().slice(0, 160);
    const cleanPhone = phone.replace(/\D/g, '').slice(0, 20);
    const cleanAddress = address.trim().slice(0, 300);

    if (!cleanName) return { ok: false, error: 'Please enter your full name.' };
    if (cleanEmail && !cleanEmail.includes('@'))
      return { ok: false, error: 'Please enter a valid email address (or leave it blank).' };
    if (cleanPhone.length < 10)
      return { ok: false, error: 'Please enter a valid 10-digit mobile number.' };
    if (password.length < 6)
      return { ok: false, error: 'Password must be at least 6 characters long.' };

    const exists = users.find(
      (u) =>
        (cleanEmail && u.email && u.email.toLowerCase() === cleanEmail) ||
        (cleanPhone.length >= 10 && u.phone === cleanPhone)
    );
    if (exists) {
      return {
        ok: false,
        error: 'An account with this mobile number or email already exists. Please log in.',
      };
    }

    const passwordHash = await hashSecret(password);
    const newUser: CustomerUser = {
      id: `usr_${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      address: cleanAddress,
      passwordHash,
      createdAt: new Date().toISOString(),
      authMethod: 'Form Register',
    };

    setUsers((prev) => [newUser, ...prev]);
    setSessionUserId(newUser.id);

    // Sync customer contact details (NO passwordHash) to Firestore for Admin Panel visibility
    void setDoc(doc(db, 'customerRegistrations', newUser.id), {
      id: newUser.id,
      name: newUser.name,
      phone: newUser.phone,
      email: newUser.email,
      address: newUser.address,
      authMethod: 'Form Register',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch(() => {
      // Graceful offline fallback — local registration still succeeds
    });

    showToast(`Welcome to Queens Makeover, ${newUser.name.split(' ')[0]}`);
    return { ok: true };
  };

  const login: StoreContextValue['login'] = async (identifier, password) => {
    const trimmed = identifier.trim().toLowerCase();
    const digitsOnly = identifier.replace(/\D/g, '');
    const found = users.find(
      (u) =>
        (trimmed && u.email && u.email.toLowerCase() === trimmed) ||
        (digitsOnly.length >= 10 && u.phone === digitsOnly)
    );
    if (!found) {
      return {
        ok: false,
        error: 'No account found with that mobile number or email. Please register first.',
      };
    }
    const candidateHash = await hashSecret(password);
    if (found.passwordHash !== candidateHash) {
      return { ok: false, error: 'Incorrect password. Please try again or reset your password.' };
    }
    setSessionUserId(found.id);
    showToast(`Signed in as ${found.name}`);
    return { ok: true };
  };

  const logout = () => {
    if (firebaseUser) {
      void signOut(auth);
    }
    setSessionUserId(null);
    setCloudProfile(null);
    setIsCloudAdmin(false);
    showToast('Signed out successfully');
  };

  const updateProfile: StoreContextValue['updateProfile'] = ({
    name,
    email,
    phone,
    address,
  }) => {
    if (!currentUser) return { ok: false, error: 'Please sign in first.' };
    const cleanName = name.trim().slice(0, 100);
    const cleanEmail = email.trim().toLowerCase().slice(0, 160);
    const cleanPhone = phone.replace(/\D/g, '').slice(0, 20);
    const cleanAddress = address.trim().slice(0, 300);
    if (!cleanName || (cleanEmail && !cleanEmail.includes('@')) || cleanPhone.length < 10) {
      return {
        ok: false,
        error: 'Please provide a valid name and 10-digit mobile number.',
      };
    }
    if (firebaseUser && firebaseUser.emailVerified) {
      void updateDoc(doc(db, 'users', firebaseUser.uid), {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        address: cleanAddress,
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        reportFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`)
      );
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? { ...u, name: cleanName, email: cleanEmail, phone: cleanPhone, address: cleanAddress }
          : u
      )
    );
    showToast('Profile details saved');
    return { ok: true };
  };

  const requestPasswordReset: StoreContextValue['requestPasswordReset'] = (identifier) => {
    const trimmed = identifier.trim().toLowerCase();
    const digitsOnly = identifier.replace(/\D/g, '');
    const found = users.find(
      (u) => u.email.toLowerCase() === trimmed || (digitsOnly.length >= 10 && u.phone === digitsOnly)
    );
    if (!found) {
      return { ok: false, error: 'No local account matches that email or mobile number.' };
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    return { ok: true, code };
  };

  const confirmPasswordReset: StoreContextValue['confirmPasswordReset'] = async (
    identifier,
    newPassword
  ) => {
    if (newPassword.length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    const trimmed = identifier.trim().toLowerCase();
    const digitsOnly = identifier.replace(/\D/g, '');
    const newHash = await hashSecret(newPassword);
    let updated = false;
    setUsers((prev) =>
      prev.map((u) => {
        if (
          u.email.toLowerCase() === trimmed ||
          (digitsOnly.length >= 10 && u.phone === digitsOnly)
        ) {
          updated = true;
          return { ...u, passwordHash: newHash };
        }
        return u;
      })
    );
    if (!updated) return { ok: false, error: 'Unable to locate account.' };
    showToast('Password updated. You may now sign in.');
    return { ok: true };
  };

  // Makeup Booking & Real-Time Cloud Slot Blocking
  const getBookedSlotsForDate = (date: string): string[] => {
    const bookedByAppointments = appointments
      .filter((a) => a.date === date && a.status !== 'Cancelled')
      .map((a) => a.timeSlot);
    const adminBlocked = manualBlockedSlots[date] ?? [];
    const lockedInCloud = cloudSlotLocks
      .filter((l) => l.date === date)
      .map((l) => l.timeSlot);
    return Array.from(new Set([...bookedByAppointments, ...adminBlocked, ...lockedInCloud]));
  };

  const isSlotBooked = (date: string, timeSlot: string): boolean => {
    return getBookedSlotsForDate(date).includes(timeSlot);
  };

  const bookMakeupAppointment: StoreContextValue['bookMakeupAppointment'] = (input) => {
    const pkg = makeupPackages.find((p) => p.id === input.packageId);
    if (!pkg) return { ok: false, error: 'Please select a makeup package.' };

    if (isSlotBooked(input.date, input.timeSlot)) {
      return {
        ok: false,
        error: `The ${input.timeSlot} slot on ${input.date} is unavailable. Please pick another time slot.`,
      };
    }

    const paidAmount =
      input.paymentPlan === '25% Booking Advance' ? Math.round(pkg.price * 0.25) : pkg.price;

    const ownerUid = firebaseUser?.uid ?? currentUser?.id ?? 'guest';
    const bookingId = generateBookingId('MKP');

    const appointment: MakeupAppointment = {
      bookingId,
      userId: ownerUid,
      packageId: pkg.id,
      packageName: pkg.name,
      category: pkg.category,
      date: input.date,
      timeSlot: input.timeSlot,
      price: pkg.price,
      paidAmount,
      paymentPlan: input.paymentPlan,
      paymentMethod: input.paymentMethod,
      status: 'Confirmed',
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      customerEmail: input.customerEmail.trim(),
      venueType: input.venueType,
      address: input.address.trim() || studioSettings.studioAddress,
      notes: input.notes.trim(),
      createdAt: new Date().toISOString(),
    };

    setAppointments((prev) => [appointment, ...prev]);

    if (firebaseUser && firebaseUser.emailVerified) {
      const slotKey = makeSlotKey(input.date, input.timeSlot);
      void setDoc(doc(db, 'appointments', bookingId), {
        bookingId,
        userId: firebaseUser.uid,
        packageId: pkg.id.slice(0, 128),
        packageName: pkg.name.slice(0, 140),
        category: pkg.category,
        date: input.date,
        timeSlot: input.timeSlot,
        price: pkg.price,
        paidAmount,
        paymentPlan: input.paymentPlan,
        paymentMethod: input.paymentMethod,
        status: 'Confirmed',
        customerName: appointment.customerName.slice(0, 100),
        customerPhone: appointment.customerPhone.slice(0, 20),
        customerEmail: appointment.customerEmail.slice(0, 160),
        venueType: input.venueType,
        address: appointment.address.slice(0, 300),
        notes: appointment.notes.slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        reportFirestoreError(err, OperationType.CREATE, `appointments/${bookingId}`)
      );

      void setDoc(doc(db, 'slotLocks', slotKey), {
        date: input.date,
        timeSlot: input.timeSlot,
        source: 'booked',
        bookingId,
        ownerUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      }).catch((err) =>
        reportFirestoreError(err, OperationType.CREATE, `slotLocks/${slotKey}`)
      );
    }

    showToast(`Appointment confirmed · ${appointment.bookingId}`);
    return { ok: true, appointment };
  };

  const cancelAppointment = (bookingId: string) => {
    const target = appointments.find((a) => a.bookingId === bookingId);
    setAppointments((prev) =>
      prev.map((a) => (a.bookingId === bookingId ? { ...a, status: 'Cancelled' } : a))
    );
    if (firebaseUser && firebaseUser.emailVerified && target) {
      void updateDoc(doc(db, 'appointments', bookingId), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        reportFirestoreError(err, OperationType.UPDATE, `appointments/${bookingId}`)
      );
      const slotKey = makeSlotKey(target.date, target.timeSlot);
      void deleteDoc(doc(db, 'slotLocks', slotKey)).catch(() => {});
    }
    showToast(`Booking ${bookingId} cancelled and time slot released`);
  };

  // Lehenga Availability & Booking (Checks both Customer Bookings & Admin Unavailable Calendar)
  const checkLehengaAvailability: StoreContextValue['checkLehengaAvailability'] = (
    lehengaId,
    startDate,
    rentalDays
  ) => {
    if (!startDate) return { available: true };
    const requestedEnd = addDaysISO(startDate, Math.max(rentalDays - 1, 0));

    // 1. Check Admin Calendar Unavailable Dates
    const lehenga = lehengas.find((l) => l.id === lehengaId);
    const blockedDates = sanitizeUnavailableDates(lehenga?.unavailableDates);
    const overlappingBlocked = blockedDates.filter(
      (d) => d >= startDate && d <= requestedEnd
    );
    if (overlappingBlocked.length > 0) {
      return {
        available: false,
        conflictRange: overlappingBlocked.join(', '),
        reason: 'admin_unavailable',
      };
    }

    // 2. Check Customer Rental Bookings
    const conflict = lehengaBookings.find((b) => {
      if (b.lehengaId !== lehengaId || b.mode !== 'rent' || b.status === 'Returned') return false;
      return startDate <= b.endDate && b.eventDate <= requestedEnd;
    });

    if (conflict) {
      return {
        available: false,
        conflictRange: `${conflict.eventDate} to ${conflict.endDate}`,
        reason: 'booked',
      };
    }
    return { available: true };
  };

  const bookLehenga: StoreContextValue['bookLehenga'] = (input) => {
    const lehenga = lehengas.find((l) => l.id === input.lehengaId);
    if (!lehenga) return { ok: false, error: 'Lehenga not found.' };

    if (input.mode === 'rent') {
      const check = checkLehengaAvailability(input.lehengaId, input.eventDate, input.rentalDays);
      if (!check.available) {
        return {
          ok: false,
          error: `Selected dates overlap an existing reservation (${check.conflictRange}). Please choose different dates.`,
        };
      }
    }

    const extraDays = Math.max(input.rentalDays - 3, 0);
    const totalAmount =
      input.mode === 'rent'
        ? lehenga.rentalPrice + extraDays * lehenga.extraDayPrice + lehenga.securityDeposit
        : lehenga.purchasePrice;

    const bookingId = generateBookingId('LHG');
    const endDate =
      input.mode === 'rent'
        ? addDaysISO(input.eventDate, Math.max(input.rentalDays - 1, 0))
        : input.eventDate;
    const status: LehengaBooking['status'] =
      input.mode === 'rent' ? 'Fitting Scheduled' : 'Confirmed';

    const booking: LehengaBooking = {
      bookingId,
      userId: firebaseUser?.uid ?? currentUser?.id ?? 'guest',
      lehengaId: lehenga.id,
      lehengaName: lehenga.name,
      mode: input.mode,
      size: input.size,
      colorName: input.colorName,
      colorHex: input.colorHex,
      eventDate: input.eventDate,
      rentalDays: input.mode === 'rent' ? input.rentalDays : 0,
      endDate,
      totalAmount,
      paymentMethod: input.paymentMethod,
      status,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      customerEmail: input.customerEmail.trim(),
      address: input.address.trim(),
      createdAt: new Date().toISOString(),
    };

    setLehengaBookings((prev) => [booking, ...prev]);

    if (firebaseUser && firebaseUser.emailVerified) {
      void setDoc(doc(db, 'lehengaBookings', bookingId), {
        bookingId,
        userId: firebaseUser.uid,
        lehengaId: lehenga.id.slice(0, 128),
        lehengaName: lehenga.name.slice(0, 140),
        mode: input.mode,
        size: input.size.slice(0, 20),
        colorName: input.colorName.slice(0, 60),
        colorHex: input.colorHex.slice(0, 16),
        eventDate: input.eventDate,
        rentalDays: booking.rentalDays,
        endDate,
        totalAmount,
        paymentMethod: input.paymentMethod,
        status,
        customerName: booking.customerName.slice(0, 100),
        customerPhone: booking.customerPhone.slice(0, 20),
        customerEmail: booking.customerEmail.slice(0, 160),
        address: booking.address.slice(0, 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        reportFirestoreError(err, OperationType.CREATE, `lehengaBookings/${bookingId}`)
      );
    }

    showToast(
      `${input.mode === 'rent' ? 'Lehenga rental reserved' : 'Couture order confirmed'} · ${booking.bookingId}`
    );
    return { ok: true, booking };
  };

  // Sync cart/wishlist updates to user's private cloud profile when signed in
  const syncUserCloudCart = (nextCart: CartItem[]) => {
    if (firebaseUser && firebaseUser.emailVerified) {
      void updateDoc(doc(db, 'users', firebaseUser.uid), {
        cart: nextCart.slice(0, 50),
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    }
  };

  const syncUserCloudWishlist = (nextWishlist: string[]) => {
    if (firebaseUser && firebaseUser.emailVerified) {
      void updateDoc(doc(db, 'users', firebaseUser.uid), {
        wishlist: nextWishlist.slice(0, 100),
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    }
  };

  // Cosmetics Cart & Orders
  const addToCart = (productId: string, qty = 1) => {
    const product = cosmeticProducts.find((p) => p.id === productId);
    if (!product || !product.inStock) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      const next = existing
        ? prev.map((i) =>
            i.productId === productId ? { ...i, quantity: i.quantity + qty } : i
          )
        : [...prev, { productId, quantity: qty }];
      syncUserCloudCart(next);
      return next;
    });
    showToast(`Added ${product.name} to bag`);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    setCart((prev) => {
      const next =
        quantity <= 0
          ? prev.filter((i) => i.productId !== productId)
          : prev.map((i) => (i.productId === productId ? { ...i, quantity } : i));
      syncUserCloudCart(next);
      return next;
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const next = prev.filter((i) => i.productId !== productId);
      syncUserCloudCart(next);
      return next;
    });
  };

  const clearCart = () => {
    setCart([]);
    syncUserCloudCart([]);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const product = cosmeticProducts.find((p) => p.id === item.productId);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0),
    [cart, cosmeticProducts]
  );

  const placeCosmeticOrder: StoreContextValue['placeCosmeticOrder'] = (input) => {
    if (cart.length === 0) return { ok: false, error: 'Your shopping bag is empty.' };

    const items = cart
      .map((c) => {
        const p = cosmeticProducts.find((prod) => prod.id === c.productId);
        if (!p) return null;
        return {
          productId: p.id,
          name: p.name,
          brand: p.brand,
          price: p.price,
          quantity: c.quantity,
          visualType: p.visualType,
          accentHex: p.accentHex,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (items.length === 0) return { ok: false, error: 'No available items in your bag.' };

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const activeCode = studioSettings.promoCode.trim().toUpperCase();
    const normalizedPromo = input.promoCode?.trim().toUpperCase() || null;
    const discount =
      normalizedPromo && activeCode && normalizedPromo === activeCode
        ? Math.round(subtotal * (studioSettings.promoDiscountPercent / 100))
        : 0;
    const shipping =
      subtotal - discount >= studioSettings.freeShippingThreshold ? 0 : 120;
    const total = subtotal - discount + shipping;
    const orderId = generateBookingId('ORD');

    const order: CosmeticOrder = {
      orderId,
      userId: firebaseUser?.uid ?? currentUser?.id ?? 'guest',
      items,
      subtotal,
      discount,
      promoCode: discount > 0 ? activeCode : null,
      shipping,
      total,
      paymentMethod: input.paymentMethod,
      status: 'Confirmed',
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      customerEmail: input.customerEmail.trim(),
      address: input.address.trim(),
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [order, ...prev]);
    setCart([]);
    syncUserCloudCart([]);

    if (firebaseUser && firebaseUser.emailVerified) {
      void setDoc(doc(db, 'orders', orderId), {
        orderId,
        userId: firebaseUser.uid,
        items: items.slice(0, 50),
        subtotal,
        discount,
        promoCode: order.promoCode,
        shipping,
        total,
        paymentMethod: input.paymentMethod,
        status: 'Confirmed',
        customerName: order.customerName.slice(0, 100),
        customerPhone: order.customerPhone.slice(0, 20),
        customerEmail: order.customerEmail.slice(0, 160),
        address: order.address.slice(0, 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        reportFirestoreError(err, OperationType.CREATE, `orders/${orderId}`)
      );
    }

    showToast(`Order placed · ${order.orderId}`);
    return { ok: true, order };
  };

  // Wishlist
  const toggleWishlist = (itemId: string, label?: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(itemId);
      const next = exists ? prev.filter((id) => id !== itemId) : [itemId, ...prev];
      syncUserCloudWishlist(next);
      showToast(
        exists
          ? label
            ? `Removed ${label} from wishlist`
            : 'Removed from wishlist'
          : label
            ? `Saved ${label} to wishlist`
            : 'Saved to wishlist'
      );
      return next;
    });
  };

  const isWishlisted = (itemId: string) => wishlist.includes(itemId);

  const userAppointments = useMemo(() => {
    return appointments.filter((a) => {
      if (a.userId?.startsWith('seed-studio')) return false;
      if (firebaseUser) return a.userId === firebaseUser.uid;
      if (currentUser) return a.userId === currentUser.id || a.userId === 'guest';
      return a.userId === 'guest';
    });
  }, [appointments, firebaseUser, currentUser]);

  const userLehengaBookings = useMemo(() => {
    return lehengaBookings.filter((b) => {
      if (b.userId?.startsWith('seed-studio')) return false;
      if (firebaseUser) return b.userId === firebaseUser.uid;
      if (currentUser) return b.userId === currentUser.id || b.userId === 'guest';
      return b.userId === 'guest';
    });
  }, [lehengaBookings, firebaseUser, currentUser]);

  const userOrders = useMemo(() => {
    return orders.filter((o) => {
      if (firebaseUser) return o.userId === firebaseUser.uid;
      if (currentUser) return o.userId === currentUser.id || o.userId === 'guest';
      return o.userId === 'guest';
    });
  }, [orders, firebaseUser, currentUser]);

  // Compute non-PII SHA-256 recipient hash for current customer so targeted reminders match securely
  useEffect(() => {
    let cancelled = false;
    const rawKey = currentUser?.phone || firebaseUser?.uid || currentUser?.id || '';
    if (!rawKey) {
      setMyRecipientHash('');
      return;
    }
    void hashRecipientKey(rawKey).then((hash) => {
      if (!cancelled) setMyRecipientHash(hash);
    });
    return () => {
      cancelled = true;
    };
  }, [currentUser?.phone, currentUser?.id, firebaseUser?.uid]);

  // Persist notification preferences & read IDs
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.notificationPrefs, notificationPrefs);
  }, [notificationPrefs]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.readNotificationIds, readNotificationIds.slice(-200));
  }, [readNotificationIds]);

  // Filter push notifications visible to this customer
  const customerNotifications = useMemo(() => {
    return pushNotifications.filter((n) => {
      if (n.audience === 'all_customers') return true;
      if (n.audience === 'specific_customer' && myRecipientHash && n.recipientHash === myRecipientHash) {
        return true;
      }
      return false;
    });
  }, [pushNotifications, myRecipientHash]);

  const unreadNotificationCount = useMemo(() => {
    const readSet = new Set(readNotificationIds);
    return customerNotifications.filter((n) => !readSet.has(n.id)).length;
  }, [customerNotifications, readNotificationIds]);

  const dismissPushBanner = useCallback(() => setActivePushBanner(null), []);

  const markNotificationsRead = useCallback(() => {
    setReadNotificationIds((prev) => {
      const next = new Set(prev);
      customerNotifications.forEach((n) => next.add(n.id));
      return Array.from(next).slice(-200);
    });
  }, [customerNotifications]);

  // Trigger real OS/Service Worker notification + royal foreground banner when a fresh campaign arrives
  useEffect(() => {
    if (APP_MODE === 'admin' || !pushFeedHydratedRef.current) return;
    if (customerNotifications.length === 0) return;

    const newestUnseen = customerNotifications.find(
      (n) => !seenNotificationIdsRef.current.has(n.id)
    );
    if (!newestUnseen) return;

    seenNotificationIdsRef.current.add(newestUnseen.id);
    saveToStorage(
      STORAGE_KEYS.seenNotificationIds,
      Array.from(seenNotificationIdsRef.current).slice(-200)
    );

    const wantsType =
      newestUnseen.type === 'appointment_reminder'
        ? notificationPrefs.appointmentReminders
        : notificationPrefs.exclusiveOffers;

    if (!wantsType) return;

    setActivePushBanner(newestUnseen);

    if (notificationPrefs.enabled && getNotificationPermission() === 'granted') {
      void showDeviceNotification({
        title: newestUnseen.title,
        body: newestUnseen.body,
        tag: newestUnseen.id,
        targetTab: newestUnseen.targetTab,
        promoCode: newestUnseen.promoCode,
      });
    }
  }, [customerNotifications, notificationPrefs]);

  // Subscribe to real Firebase Cloud Messaging foreground pushes + SW click deep links
  useEffect(() => {
    if (typeof window === 'undefined' || APP_MODE === 'admin') return;

    // Handle deep link query (?tab=makeup|lehengas|cosmetics|account) when opened from a push notification
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (
      tabParam === 'home' ||
      tabParam === 'makeup' ||
      tabParam === 'lehengas' ||
      tabParam === 'cosmetics' ||
      tabParam === 'account'
    ) {
      setActiveTab(tabParam);
    }

    let unsubFcm = () => {};
    void subscribeForegroundFcm((payload) => {
      const title =
        payload.notification?.title || String(payload.data?.title ?? 'Queens Makeover');
      const body =
        payload.notification?.body ||
        String(payload.data?.body ?? 'New update from Queens Makeover Studio.');
      const targetTab = (payload.data?.targetTab || 'home') as PushNotificationCampaign['targetTab'];
      const promoCode = String(payload.data?.promoCode ?? '');
      const notifType = (payload.data?.type || 'exclusive_offer') as PushNotificationCampaign['type'];

      const liveNotif: PushNotificationCampaign = {
        id: String(payload.data?.notificationId || `fcm_${Date.now()}`),
        type: notifType,
        title,
        body,
        promoCode,
        targetTab,
        audience: 'all_customers',
        recipientHash: '',
        recipientLabel: '',
        appointmentId: String(payload.data?.appointmentId ?? ''),
        appointmentDate: String(payload.data?.appointmentDate ?? ''),
        appointmentTime: String(payload.data?.appointmentTime ?? ''),
        recipientCount: 1,
        createdAt: new Date().toISOString(),
      };

      setActivePushBanner(liveNotif);
      void showDeviceNotification({ title, body, tag: liveNotif.id, targetTab, promoCode });
    }).then((unsub) => {
      unsubFcm = unsub;
    });

    const onSwMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; targetTab?: AppTab } | null;
      if (data?.type === 'QM_NOTIFICATION_CLICK' && data.targetTab) {
        setActiveTab(data.targetTab);
      }
    };
    navigator.serviceWorker?.addEventListener('message', onSwMessage);

    return () => {
      unsubFcm();
      navigator.serviceWorker?.removeEventListener('message', onSwMessage);
    };
  }, []);

  // Automatic Upcoming Appointment Reminder check (fires once per appointment per day within 48h)
  useEffect(() => {
    if (APP_MODE === 'admin' || !notificationPrefs.enabled || !notificationPrefs.appointmentReminders) {
      return;
    }
    if (userAppointments.length === 0) return;

    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const reminded = new Set(loadFromStorage<string[]>(STORAGE_KEYS.autoRemindedKeys, []));

    for (const appt of userAppointments) {
      if (appt.status === 'Cancelled' || appt.status === 'Completed') continue;
      const apptDate = new Date(`${appt.date}T09:00:00`);
      const diffHours = (apptDate.getTime() - now.getTime()) / (1000 * 60 * 60);
      if (diffHours < -6 || diffHours > 48) continue;

      const reminderKey = `${appt.bookingId}_${todayKey}`;
      if (reminded.has(reminderKey)) continue;

      reminded.add(reminderKey);
      saveToStorage(STORAGE_KEYS.autoRemindedKeys, Array.from(reminded).slice(-100));

      const isToday = appt.date === todayKey;
      const title = isToday
        ? `Today's Appointment · ${appt.timeSlot}`
        : `Upcoming Appointment Reminder`;
      const body = `${appt.packageName} is confirmed for ${appt.date} at ${appt.timeSlot} (${appt.venueType}).`;

      const autoBanner: PushNotificationCampaign = {
        id: `auto_${reminderKey}`,
        type: 'appointment_reminder',
        title,
        body,
        promoCode: '',
        targetTab: 'account',
        audience: 'specific_customer',
        recipientHash: myRecipientHash,
        recipientLabel: appt.customerName,
        appointmentId: appt.bookingId,
        appointmentDate: appt.date,
        appointmentTime: appt.timeSlot,
        recipientCount: 1,
        createdAt: new Date().toISOString(),
      };

      setActivePushBanner(autoBanner);
      void showDeviceNotification({
        title,
        body,
        tag: autoBanner.id,
        targetTab: 'account',
      });
      break;
    }
  }, [userAppointments, notificationPrefs, myRecipientHash]);

  // Persist device FCM token & preferences safely to Firestore /fcmTokens/{deviceId}
  const syncDeviceFcmRecord = useCallback(
    async (opts: {
      token: string;
      hasFcmToken: boolean;
      permission: NotificationPermissionState;
      prefs: NotificationPreferences;
      forceFreshId?: boolean;
    }) => {
      const targetDeviceId = opts.forceFreshId ? generateSecureDeviceId() : fcmDeviceId;
      if (opts.forceFreshId) {
        setFcmDeviceId(targetDeviceId);
        saveToStorage(STORAGE_KEYS.fcmDeviceId, targetDeviceId);
      }

      const rawKey = currentUser?.phone || firebaseUser?.uid || currentUser?.id || '';
      const computedHash = rawKey ? await hashRecipientKey(rawKey) : '';
      const permNormalized: 'granted' | 'default' | 'denied' =
        opts.permission === 'granted' || opts.permission === 'denied'
          ? opts.permission
          : 'default';

      const payload = {
        deviceId: targetDeviceId,
        token: opts.token.slice(0, 4096),
        hasFcmToken: Boolean(opts.hasFcmToken && opts.token),
        permissionState: permNormalized,
        platform: detectDevicePlatform(),
        appointmentReminders: Boolean(opts.prefs.appointmentReminders),
        exclusiveOffers: Boolean(opts.prefs.exclusiveOffers),
        customerName: (currentUser?.name || firebaseUser?.displayName || 'Queens Guest').slice(0, 100),
        customerPhone: (currentUser?.phone || '').slice(0, 20),
        userId: (firebaseUser?.uid || currentUser?.id || '').slice(0, 128),
        recipientHash: computedHash.slice(0, 128),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'fcmTokens', targetDeviceId), payload);
      } catch {
        // If doc already exists without verified Firebase ownership, register under a fresh device ID
        const fallbackId = generateSecureDeviceId();
        setFcmDeviceId(fallbackId);
        saveToStorage(STORAGE_KEYS.fcmDeviceId, fallbackId);
        try {
          await setDoc(doc(db, 'fcmTokens', fallbackId), {
            ...payload,
            deviceId: fallbackId,
          });
        } catch {
          // Graceful local fallback if offline
        }
      }
    },
    [fcmDeviceId, currentUser, firebaseUser]
  );

  const enablePushNotifications = async (): Promise<{
    ok: boolean;
    hasFcmToken?: boolean;
    error?: string;
  }> => {
    const result = await requestFcmToken(studioSettings.fcmVapidKey);
    setFcmPermission(result.permission);

    if (result.permission !== 'granted') {
      showToast(result.error || 'Please allow notifications in browser settings');
      return { ok: false, error: result.error };
    }

    const nextPrefs: NotificationPreferences = {
      enabled: true,
      appointmentReminders: notificationPrefs.appointmentReminders,
      exclusiveOffers: notificationPrefs.exclusiveOffers,
    };
    setNotificationPrefs(nextPrefs);
    if (result.token) {
      setFcmToken(result.token);
      saveToStorage(STORAGE_KEYS.fcmToken, result.token);
    }

    await syncDeviceFcmRecord({
      token: result.token,
      hasFcmToken: result.hasFcmToken,
      permission: result.permission,
      prefs: nextPrefs,
    });

    void showDeviceNotification({
      title: `${studioSettings.brandName} Alerts Active`,
      body: 'You will now receive appointment reminders & exclusive VIP offers on this device.',
      tag: 'qm-welcome-push',
      targetTab: 'home',
    });

    showToast(
      result.hasFcmToken
        ? 'FCM Push Notifications enabled on this device!'
        : 'Live Appointment & Offer Alerts enabled!'
    );
    return { ok: true, hasFcmToken: result.hasFcmToken };
  };

  const updateNotificationPrefs = async (
    updates: Partial<NotificationPreferences>
  ): Promise<void> => {
    const nextPrefs: NotificationPreferences = { ...notificationPrefs, ...updates };
    setNotificationPrefs(nextPrefs);
    if (nextPrefs.enabled) {
      await syncDeviceFcmRecord({
        token: fcmToken,
        hasFcmToken: Boolean(fcmToken),
        permission: fcmPermission,
        prefs: nextPrefs,
      });
    }
    showToast('Notification preferences updated');
  };

  const sendExclusiveOfferNotification = async (input: {
    title: string;
    body: string;
    promoCode?: string;
    targetTab?: PushNotificationCampaign['targetTab'];
  }): Promise<{ ok: boolean; error?: string }> => {
    const title = input.title.trim().slice(0, 120);
    const body = input.body.trim().slice(0, 500);
    if (!title || !body) {
      return { ok: false, error: 'Please enter both a notification title and message.' };
    }

    const id = `offer_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const promoCode = (input.promoCode ?? '').trim().toUpperCase().slice(0, 32);
    const targetTab = input.targetTab ?? 'cosmetics';
    const eligibleCount = fcmDevices.filter((d) => d.exclusiveOffers).length;

    const campaign: PushNotificationCampaign = {
      id,
      type: 'exclusive_offer',
      title,
      body,
      promoCode,
      targetTab,
      audience: 'all_customers',
      recipientHash: '',
      recipientLabel: 'All Subscribed Customers',
      appointmentId: '',
      appointmentDate: '',
      appointmentTime: '',
      recipientCount: Math.max(eligibleCount, users.length),
      createdAt: new Date().toISOString(),
    };

    setPushNotifications((prev) => [campaign, ...prev]);

    if (isCloudAdmin) {
      try {
        await setDoc(doc(db, 'pushNotifications', id), {
          id,
          type: 'exclusive_offer',
          title,
          body,
          promoCode,
          targetTab,
          audience: 'all_customers',
          recipientHash: '',
          recipientLabel: 'All Subscribed Customers',
          appointmentId: '',
          appointmentDate: '',
          appointmentTime: '',
          recipientCount: campaign.recipientCount,
          createdAt: serverTimestamp(),
        });
        showToast('Exclusive Offer pushed live to customer devices!');
        return { ok: true };
      } catch (err) {
        reportFirestoreError(err, OperationType.CREATE, `pushNotifications/${id}`);
        return { ok: false, error: 'Unable to publish offer notification to Firebase.' };
      }
    }

    showToast('Offer queued locally — verify Admin Password in top bar to broadcast live');
    return { ok: true };
  };

  const sendAppointmentReminderNotification = async (input: {
    appointment?: MakeupAppointment;
    title: string;
    body: string;
    customerPhone?: string;
    customerName?: string;
    appointmentDate?: string;
    appointmentTime?: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    const title = input.title.trim().slice(0, 120);
    const body = input.body.trim().slice(0, 500);
    if (!title || !body) {
      return { ok: false, error: 'Please provide reminder title and message.' };
    }

    const phone = input.appointment?.customerPhone || input.customerPhone || '';
    const userId = input.appointment?.userId || '';
    const rawTarget = phone || userId;
    const recipientHash = rawTarget ? await hashRecipientKey(rawTarget) : '';
    const audience: PushNotificationCampaign['audience'] = recipientHash
      ? 'specific_customer'
      : 'all_customers';
    const id = `rem_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const firstName = (input.appointment?.customerName || input.customerName || 'Client')
      .trim()
      .split(/\s+/)[0]
      .slice(0, 40);

    const campaign: PushNotificationCampaign = {
      id,
      type: 'appointment_reminder',
      title,
      body,
      promoCode: '',
      targetTab: 'account',
      audience,
      recipientHash,
      recipientLabel: audience === 'specific_customer' ? firstName : 'All Subscribed Customers',
      appointmentId: (input.appointment?.bookingId || '').slice(0, 64),
      appointmentDate: (input.appointment?.date || input.appointmentDate || '').slice(0, 20),
      appointmentTime: (input.appointment?.timeSlot || input.appointmentTime || '').slice(0, 24),
      recipientCount: audience === 'specific_customer' ? 1 : Math.max(fcmDevices.length, 1),
      createdAt: new Date().toISOString(),
    };

    setPushNotifications((prev) => [campaign, ...prev]);

    if (isCloudAdmin) {
      try {
        await setDoc(doc(db, 'pushNotifications', id), {
          id,
          type: 'appointment_reminder',
          title,
          body,
          promoCode: '',
          targetTab: 'account',
          audience,
          recipientHash,
          recipientLabel: campaign.recipientLabel,
          appointmentId: campaign.appointmentId,
          appointmentDate: campaign.appointmentDate,
          appointmentTime: campaign.appointmentTime,
          recipientCount: campaign.recipientCount,
          createdAt: serverTimestamp(),
        });
        showToast(`Appointment reminder sent to ${campaign.recipientLabel}!`);
        return { ok: true };
      } catch (err) {
        reportFirestoreError(err, OperationType.CREATE, `pushNotifications/${id}`);
        return { ok: false, error: 'Unable to send reminder via Firebase.' };
      }
    }

    showToast('Reminder saved locally — verify Admin Password in top bar to deliver live');
    return { ok: true };
  };

  const deletePushNotification = (notificationId: string) => {
    setPushNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'pushNotifications', notificationId)).catch((err) =>
        reportFirestoreError(err, OperationType.DELETE, `pushNotifications/${notificationId}`)
      );
    }
    showToast('Notification removed');
  };

  const deleteFcmDevice = (deviceId: string) => {
    setFcmDevices((prev) => prev.filter((d) => d.deviceId !== deviceId));
    if (isCloudAdmin) {
      void deleteDoc(doc(db, 'fcmTokens', deviceId)).catch((err) =>
        reportFirestoreError(err, OperationType.DELETE, `fcmTokens/${deviceId}`)
      );
    }
    showToast('Device removed from push list');
  };

  if (fatalError) {
    throw fatalError;
  }

  return (
    <StoreContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedMakeupPackageId,
        setSelectedMakeupPackageId,
        navigateToMakeupBooking,
        cartOpen,
        setCartOpen,
        toast,
        showToast,
        priceRequestTarget,
        openPriceRequest,
        closePriceRequest,
        priceInquiries,
        submitPriceInquiry,
        updatePriceInquiry,
        deletePriceInquiry,
        fcmPermission,
        fcmToken,
        fcmDeviceId,
        notificationPrefs,
        notificationsDrawerOpen,
        setNotificationsDrawerOpen,
        pushNotifications,
        customerNotifications,
        unreadNotificationCount,
        activePushBanner,
        dismissPushBanner,
        markNotificationsRead,
        enablePushNotifications,
        updateNotificationPrefs,
        fcmDevices,
        sendExclusiveOfferNotification,
        sendAppointmentReminderNotification,
        deletePushNotification,
        deleteFcmDevice,
        firebaseUser,
        authReady,
        isCloudAdmin,
        cloudConnected,
        pendingCloudSync,
        isSyncingCloud,
        adminCloudStatus,
        signInWithGoogle,
        connectAdminCloudWithPassword,
        refreshAdminVerification,
        resendAdminVerification,
        sendAdminPasswordLink,
        seedCloudCatalog,
        makeupPackages,
        lehengas,
        cosmeticProducts,
        testimonials,
        studioSettings,
        manualBlockedSlots,
        isAdminUnlocked,
        unlockAdmin,
        lockAdmin,
        updateAdminPin,
        updateStudioSettings,
        toggleManualBlockedSlot,
        resetDemoData,
        addMakeupPackage,
        updateMakeupPackage,
        deleteMakeupPackage,
        updateAppointmentStatus,
        deleteAppointment,
        addLehenga,
        updateLehenga,
        deleteLehenga,
        toggleLehengaUnavailableDate,
        setLehengaUnavailableRange,
        clearLehengaUnavailableDates,
        updateLehengaBookingStatus,
        deleteLehengaBooking,
        addCosmeticProduct,
        updateCosmeticProduct,
        deleteCosmeticProduct,
        updateOrderStatus,
        deleteOrder,
        users,
        deleteCustomer,
        addTestimonial,
        deleteTestimonial,
        currentUser,
        signUp,
        login,
        logout,
        updateProfile,
        requestPasswordReset,
        confirmPasswordReset,
        appointments,
        userAppointments,
        getBookedSlotsForDate,
        isSlotBooked,
        bookMakeupAppointment,
        cancelAppointment,
        lehengaBookings,
        userLehengaBookings,
        checkLehengaAvailability,
        bookLehenga,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        orders,
        userOrders,
        placeCosmeticOrder,
        wishlist,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

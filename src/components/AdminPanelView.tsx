import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BellRing,
  CalendarDays,
  CalendarHeart,
  Check,
  Eye,
  EyeOff,
  Gem,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquareQuote,
  Package,
  Pencil,
  Phone,
  PhoneCall,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import {
  COSMETIC_CATEGORIES,
  formatDisplayDate,
  formatINR,
  getTomorrowISO,
  MAKEUP_CATEGORIES,
  TIME_SLOTS,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import {
  CosmeticCategory,
  CosmeticOrder,
  LehengaBooking,
  LehengaCategory,
  LehengaItem,
  MakeupAppointment,
  MakeupCategory,
  MakeupPackage,
  ProductVisualType,
} from '../types';
import { BrandLogo } from './BrandVisual';
import { ROYAL_EASE } from './MotionPrimitives';
import { PWAInstallButton } from './PWAWidgets';
import { APP_MODE } from '../firebase';
import {
  EditableCatalogItem,
  EditCatalogItemModal,
  ItemImagePicker,
  PriceInquiriesSection,
} from './AdminItemTools';
import { AdminLehengaCalendar } from './AdminLehengaCalendar';
import { AdminNotificationsSection } from './AdminNotificationsSection';

type AdminSection =
  | 'overview'
  | 'notifications'
  | 'calendar'
  | 'inquiries'
  | 'appointments'
  | 'packages'
  | 'lehengas'
  | 'cosmetics'
  | 'customers'
  | 'settings';

const SIDEBAR_ITEMS: {
  id: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'notifications', label: 'Push & Offers (FCM)', icon: BellRing },
  { id: 'calendar', label: 'Lehenga Calendar', icon: CalendarDays },
  { id: 'inquiries', label: 'Price Requests', icon: PhoneCall },
  { id: 'appointments', label: 'Appointments & Slots', icon: CalendarHeart },
  { id: 'packages', label: 'Makeup Packages', icon: Sparkles },
  { id: 'lehengas', label: 'Lehengas & Rentals', icon: Gem },
  { id: 'cosmetics', label: 'Cosmetics & Orders', icon: Package },
  { id: 'customers', label: 'Customers & Reviews', icon: Users },
  { id: 'settings', label: 'Studio & Promo Settings', icon: Settings },
];

export function AdminPanelView() {
  const {
    setActiveTab,
    isCloudAdmin,
    cloudConnected,
    pendingCloudSync,
    isSyncingCloud,
    adminCloudStatus,
    connectAdminCloudWithPassword,
    refreshAdminVerification,
    resendAdminVerification,
    sendAdminPasswordLink,
    seedCloudCatalog,
    isAdminUnlocked,
    unlockAdmin,
    lockAdmin,
    updateAdminPin,
    makeupPackages,
    lehengas,
    cosmeticProducts,
    testimonials,
    studioSettings,
    manualBlockedSlots,
    appointments,
    lehengaBookings,
    orders,
    users,
    priceInquiries,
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
    updateLehengaBookingStatus,
    deleteLehengaBooking,
    addCosmeticProduct,
    updateCosmeticProduct,
    deleteCosmeticProduct,
    updateOrderStatus,
    deleteOrder,
    addTestimonial,
    deleteTestimonial,
    deleteCustomer,
  } = useStore();

  const [section, setSection] = useState<AdminSection>('overview');
  const [editingItem, setEditingItem] = useState<EditableCatalogItem | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [syncPasswordInput, setSyncPasswordInput] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);

  // Appointments & Slot Blocker state
  const [apptSearch, setApptSearch] = useState('');
  const [apptStatusFilter, setApptStatusFilter] = useState<string>('All');
  const [slotControlDate, setSlotControlDate] = useState(() => getTomorrowISO(1));

  // New Makeup Package Form
  const [showAddPkg, setShowAddPkg] = useState(false);
  const [pkgName, setPkgName] = useState('');
  const [pkgCat, setPkgCat] = useState<MakeupCategory>('Bridal Makeup');
  const [pkgPrice, setPkgPrice] = useState('15000');
  const [pkgDuration, setPkgDuration] = useState('3 hrs');
  const [pkgVenue, setPkgVenue] = useState('Studio & Venue');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgServices, setPkgServices] = useState('Skin Prep, HD Base, Hair Styling, Dupatta Draping');
  const [pkgPalette, setPkgPalette] = useState<MakeupPackage['visualPalette']>('crimson');
  const [pkgFeatured, setPkgFeatured] = useState(false);
  const [pkgImageUrl, setPkgImageUrl] = useState('');

  // Lehenga Tab & Add Form
  const [lehengaSubTab, setLehengaSubTab] = useState<'inventory' | 'bookings' | 'calendar'>(
    'inventory'
  );
  const [showAddLehenga, setShowAddLehenga] = useState(false);
  const [lhgName, setLhgName] = useState('');
  const [lhgCat, setLhgCat] = useState<LehengaCategory>('Bridal');
  const [lhgFabric, setLhgFabric] = useState('Pure Raw Silk');
  const [lhgEmbroidery, setLhgEmbroidery] = useState('Hand Zardozi & Resham');
  const [lhgRent, setLhgRent] = useState('11000');
  const [lhgBuy, setLhgBuy] = useState('68000');
  const [lhgDeposit, setLhgDeposit] = useState('4000');
  const [lhgColorName, setLhgColorName] = useState('Royal Rose');
  const [lhgColorHex, setLhgColorHex] = useState('#BE185D');
  const [lhgDesc, setLhgDesc] = useState('');
  const [lhgImageUrl, setLhgImageUrl] = useState('');

  // Cosmetics Tab & Add Form
  const [cosmeticSubTab, setCosmeticSubTab] = useState<'inventory' | 'orders'>('inventory');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [prdName, setPrdName] = useState('');
  const [prdBrand, setPrdBrand] = useState('Queens Atelier');
  const [prdCat, setPrdCat] = useState<CosmeticCategory>('Lipsticks');
  const [prdPrice, setPrdPrice] = useState('999');
  const [prdMrp, setPrdMrp] = useState('1299');
  const [prdVolume, setPrdVolume] = useState('30 ml');
  const [prdShade, setPrdShade] = useState('Royal Shade');
  const [prdVisual, setPrdVisual] = useState<ProductVisualType>('lipstick');
  const [prdDesc, setPrdDesc] = useState('');
  const [prdImageUrl, setPrdImageUrl] = useState('');

  // Testimonials Add Form & Customer Search
  const [customerSearch, setCustomerSearch] = useState('');
  const [revName, setRevName] = useState('');
  const [revEvent, setRevEvent] = useState('Bridal Makeup Client');
  const [revCity, setRevCity] = useState('Mumbai');
  const [revService, setRevService] = useState('Maharani HD Bridal Makeup');
  const [revQuote, setRevQuote] = useState('');

  // Settings local draft
  const [settingsForm, setSettingsForm] = useState(studioSettings);
  useEffect(() => {
    setSettingsForm(studioSettings);
  }, [studioSettings]);
  const [newPinInput, setNewPinInput] = useState('');
  const [pinUpdateMsg, setPinUpdateMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Live KPI metrics
  const metrics = useMemo(() => {
    const activeAppts = appointments.filter((a) => a.status !== 'Cancelled');
    const makeupRev = activeAppts.reduce((sum, a) => sum + a.paidAmount, 0);
    const lehengaRev = lehengaBookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const cosmeticRev = orders.reduce((sum, o) => sum + o.total, 0);
    const totalRev = makeupRev + lehengaRev + cosmeticRev;
    return {
      totalRev,
      makeupRev,
      lehengaRev,
      cosmeticRev,
      activeApptsCount: activeAppts.length,
      lehengaBookingsCount: lehengaBookings.length,
      ordersCount: orders.length,
      customersCount: users.length,
    };
  }, [appointments, lehengaBookings, orders, users]);

  const filteredAppointments = useMemo(() => {
    const q = apptSearch.trim().toLowerCase();
    return appointments.filter((a) => {
      if (apptStatusFilter !== 'All' && a.status !== apptStatusFilter) return false;
      if (!q) return true;
      return (
        a.bookingId.toLowerCase().includes(q) ||
        a.customerName.toLowerCase().includes(q) ||
        a.customerPhone.includes(q) ||
        a.packageName.toLowerCase().includes(q) ||
        a.date.includes(q)
      );
    });
  }, [appointments, apptSearch, apptStatusFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.phone.includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.address.toLowerCase().includes(q)
    );
  }, [users, customerSearch]);

  const getCustomerActivity = (u: { id: string; phone: string; email: string }) => {
    const normPhone = u.phone.replace(/\D/g, '');
    const normEmail = u.email.trim().toLowerCase();
    const matchCustomer = (uid?: string | null, phone?: string, email?: string) => {
      if (uid && uid === u.id) return true;
      if (normPhone.length >= 10 && phone && phone.replace(/\D/g, '').endsWith(normPhone.slice(-10))) {
        return true;
      }
      if (normEmail && email && email.trim().toLowerCase() === normEmail) return true;
      return false;
    };
    return {
      appts: appointments.filter((a) => matchCustomer(a.userId, a.customerPhone, a.customerEmail))
        .length,
      lehengas: lehengaBookings.filter((b) =>
        matchCustomer(b.userId, b.customerPhone, b.customerEmail)
      ).length,
      orders: orders.filter((o) => matchCustomer(o.userId, o.customerPhone, o.customerEmail))
        .length,
      inquiries: priceInquiries.filter((i) =>
        matchCustomer(undefined, i.customerPhone, i.customerEmail)
      ).length,
    };
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    const res = await unlockAdmin(pinInput);
    if (!res.ok) setPinError(res.error ?? 'Incorrect password.');
    else {
      setPinInput('');
      setShowPassword(false);
    }
  };

  // Streamlined Password-Only Admin Login Gate
  if (!isAdminUnlocked) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center px-4 pt-[max(3rem,env(safe-area-inset-top,0px))] pb-[max(3rem,env(safe-area-inset-bottom,0px))] bg-gradient-to-br from-[#3B0A2A] via-[#5B103C] to-[#1E0816]">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: ROYAL_EASE }}
          className="w-full max-w-sm bg-white rounded-2xl border border-[#F3DCE6] p-7 sm:p-8 shadow-2xl"
        >
          <div className="flex flex-col items-center text-center pb-5 border-b border-[#F3DCE6]">
            <BrandLogo className="w-14 h-14 rounded-2xl shadow-sm" />
            <h1 className="mt-3.5 font-serif text-2xl font-bold text-[#3B0A2A]">
              Admin Panel Login
            </h1>
            <p className="mt-1 text-xs text-[#7A596B]">
              Enter your admin password to continue
            </p>
          </div>

          <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password-input"
                className="block text-xs font-semibold text-[#3B0A2A] mb-1.5"
              >
                Admin Password
              </label>
              <div className="relative">
                <input
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  autoComplete="current-password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter Admin Password"
                  className="w-full pl-3.5 pr-11 py-3 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl text-[#24101C] focus:outline-none focus:border-[#C81E68]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#7A596B] hover:text-[#C81E68]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {pinError && (
              <motion.p
                role="alert"
                animate={{ x: [0, -4, 4, -2, 0] }}
                className="text-xs text-[#9D174D] bg-[#FCE7F3] border border-[#F9A8D4] px-3.5 py-2.5 rounded-xl font-medium"
              >
                {pinError}
              </motion.p>
            )}

            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              className="royal-sheen w-full py-3 min-h-[46px] text-sm font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all rounded-xl shadow-sm flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock Admin Panel</span>
            </motion.button>

            <p className="text-[11px] text-center text-[#7A596B]">
              You stay logged in on this device until you tap Lock.
            </p>
          </form>
        </motion.div>
      </div>
    );
  }

  const handleAddPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName.trim()) return;
    addMakeupPackage({
      name: pkgName.trim(),
      category: pkgCat,
      description: pkgDesc.trim() || 'Signature luxury Queens Makeover studio session.',
      price: Math.max(500, Number(pkgPrice) || 10000),
      duration: pkgDuration.trim() || '3 hrs',
      venueSupport: pkgVenue.trim() || 'Studio & Venue',
      includedServices: pkgServices
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      visualPalette: pkgPalette,
      featured: pkgFeatured,
      imageUrl: pkgImageUrl.trim() || undefined,
    });
    setPkgName('');
    setPkgDesc('');
    setPkgImageUrl('');
    setShowAddPkg(false);
  };

  const handleAddLehenga = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lhgName.trim()) return;
    addLehenga({
      name: lhgName.trim(),
      category: lhgCat,
      description: lhgDesc.trim() || 'Handcrafted bridal couture lehenga from Queens Atelier.',
      fabric: lhgFabric.trim() || 'Pure Raw Silk',
      embroidery: lhgEmbroidery.trim() || 'Antique Gold Zardozi',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: [{ name: lhgColorName.trim() || 'Royal Rose', hex: lhgColorHex, accentHex: '#D4AF37' }],
      rentalPrice: Math.max(1000, Number(lhgRent) || 10000),
      extraDayPrice: 2000,
      purchasePrice: Math.max(5000, Number(lhgBuy) || 65000),
      securityDeposit: Math.max(1000, Number(lhgDeposit) || 3500),
      availabilityStatus: 'Available',
      gallery: [
        { id: 'v1', label: 'Full Silhouette', view: 'full' },
        { id: 'v2', label: 'Embroidery Detail', view: 'embroidery' },
        { id: 'v3', label: 'Dupatta Drape', view: 'dupatta' },
      ],
      featured: true,
      imageUrl: lhgImageUrl.trim() || undefined,
    });
    setLhgName('');
    setLhgDesc('');
    setLhgImageUrl('');
    setShowAddLehenga(false);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prdName.trim()) return;
    const price = Math.max(99, Number(prdPrice) || 999);
    const mrp = Math.max(price, Number(prdMrp) || price + 200);
    addCosmeticProduct({
      name: prdName.trim(),
      brand: prdBrand.trim() || 'Queens Atelier',
      category: prdCat,
      description: prdDesc.trim() || 'Luxury bridal-grade cosmetic formula from Queens Makeover.',
      price,
      mrp,
      rating: 4.9,
      reviewCount: 1,
      volume: prdVolume.trim() || '30 ml',
      shadeOrNote: prdShade.trim() || 'Signature Edition',
      visualType: prdVisual,
      accentHex: '#BE185D',
      bestSeller: true,
      inStock: true,
      imageUrl: prdImageUrl.trim() || undefined,
    });
    setPrdName('');
    setPrdDesc('');
    setPrdImageUrl('');
    setShowAddProduct(false);
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revQuote.trim()) return;
    addTestimonial({
      name: revName.trim(),
      event: revEvent.trim() || 'Wedding Bride',
      city: revCity.trim() || 'Mumbai',
      service: revService.trim() || 'Bridal Makeup',
      quote: revQuote.trim(),
      rating: 5,
    });
    setRevName('');
    setRevQuote('');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudioSettings(settingsForm);
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await updateAdminPin(newPinInput);
    if (res.ok) {
      setPinUpdateMsg('Admin password changed successfully.');
      setNewPinInput('');
    } else {
      setPinUpdateMsg(res.error ?? 'Failed to update password.');
    }
  };

  const handleExitToStore = () => {
    if (typeof window !== 'undefined' && window.location.hash.toLowerCase() === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeSectionMeta = SIDEBAR_ITEMS.find((s) => s.id === section)!;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F4F1] pb-24 lg:pb-10">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row">
        {/* Enterprise Sidebar (250px on Desktop) */}
        <aside className="lg:w-[256px] shrink-0 bg-[#121215] text-[#EDE5DD] lg:min-h-[calc(100vh-4rem)] border-r border-[#262326]">
          <div className="px-5 pt-[max(1.25rem,env(safe-area-inset-top,0px))] pb-5 border-b border-white/10">
            <div className="flex items-center gap-2.5 text-white">
              <BrandLogo className="w-8 h-8 rounded-lg shrink-0" />
              <span className="font-serif text-lg font-semibold tracking-wider">
                ADMIN CONSOLE
              </span>
            </div>
            <p className="text-[11px] text-white/55 mt-1">
              Full Storefront &amp; Operations Control
            </p>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              const badgeCount =
                item.id === 'inquiries'
                  ? priceInquiries.filter((i) => i.status === 'New').length
                  : item.id === 'customers'
                    ? users.length
                    : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`relative flex items-center justify-between gap-2.5 px-3.5 py-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 text-left ${
                    isActive
                      ? 'text-white'
                      : 'text-white/65 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="adminSidebarActive"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#BE185D] rounded-md"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {badgeCount > 0 && (
                    <span className="relative z-10 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#B88A32] text-[#121215] tabular-nums">
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block p-4 mt-auto border-t border-white/10 space-y-2">
            {APP_MODE !== 'admin' && (
              <button
                type="button"
                onClick={handleExitToStore}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#E8D5AE] border border-[#E8D5AE]/30 hover:bg-white/5 rounded-md transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Storefront</span>
              </button>
            )}
            <button
              type="button"
              onClick={lockAdmin}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white/65 hover:text-white rounded-md transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Admin Session</span>
            </button>
          </div>
        </aside>

        {/* Main Admin Workspace */}
        <div className="flex-1 min-w-0">
          {/* Top Breadcrumb Bar */}
          <div className="bg-white border-b border-[#E7DFD8] px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-[#6B625D] flex flex-wrap items-center gap-2">
              <span>Queens Makeover</span>
              <span>/</span>
              <span>Admin</span>
              <span>/</span>
              <span className="font-semibold text-[#121215]">{activeSectionMeta.label}</span>
              <span aria-hidden="true">·</span>
              <span className={isCloudAdmin ? 'text-[#166534] font-medium' : 'text-[#9D174D] font-medium'}>
                {isCloudAdmin
                  ? 'Live Customer Sync Active'
                  : adminCloudStatus === 'needs_verification'
                    ? '1-Time Email Verification Pending'
                    : adminCloudStatus === 'needs_email_provider'
                      ? 'Password Sync Setup Needed (1-Time)'
                      : cloudConnected
                        ? 'Password Sync Ready'
                        : 'Offline Cache'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isCloudAdmin && (
                <button
                  type="button"
                  disabled={isSyncingCloud}
                  onClick={() => void seedCloudCatalog()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#121215] border border-[#D8CEC6] hover:border-[#BE185D] rounded-md whitespace-nowrap disabled:opacity-60"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`} />
                  <span>{isSyncingCloud ? 'Syncing to Customers...' : 'Sync All to Customers'}</span>
                </button>
              )}
              <PWAInstallButton variant="admin" label="Install Admin App" />
              {APP_MODE !== 'admin' && (
                <button
                  type="button"
                  onClick={handleExitToStore}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-[#121215] border border-[#D8CEC6] hover:border-[#121215] rounded-md whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>View Live Store</span>
                </button>
              )}
              <button
                type="button"
                onClick={lockAdmin}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#9D174D] border border-[#FBCFE8] rounded-md whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Lock</span>
              </button>
            </div>
          </div>

          {/* Password-Only Live Cloud Sync Bar (Zero Google Sign-In) */}
          {!isCloudAdmin && (
            <div
              className={`px-5 sm:px-8 py-4 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                pendingCloudSync
                  ? 'bg-[#FDF2F8] border-[#F9A8D4]'
                  : 'bg-[#FFFBEB] border-[#FDE68A]'
              }`}
            >
              {adminCloudStatus === 'needs_verification' ? (
                <>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#3B0A2A]">
                      1-Time Owner Email Verification Sent (No Google Sign-In Needed)
                    </p>
                    <p className="text-xs text-[#574F4B] leading-relaxed">
                      Open your Gmail (<span className="font-semibold">shopykarttt@gmail.com</span>) and tap the verification link once, then tap <strong>I Verified — Activate Sync</strong>. After this, your password controls everything permanently.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void refreshAdminVerification()}
                      className="royal-sheen inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-lg whitespace-nowrap"
                    >
                      <Check className="w-4 h-4" />
                      <span>I Verified — Activate Sync</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void resendAdminVerification()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-[#3B0A2A] bg-white border border-[#E5CAD7] hover:border-[#BE185D] rounded-lg whitespace-nowrap"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Resend Link</span>
                    </button>
                  </div>
                </>
              ) : adminCloudStatus === 'needs_password_link' ? (
                <>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#3B0A2A]">
                      Attach Your Admin Password to Cloud Sync (1-Time)
                    </p>
                    <p className="text-xs text-[#574F4B] leading-relaxed">
                      Tap below to send a 1-time password link to{' '}
                      <span className="font-semibold">shopykarttt@gmail.com</span>, set your admin
                      password there, and password-only cloud control will work everywhere without
                      Google Sign-In.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void sendAdminPasswordLink()}
                    className="royal-sheen inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-lg whitespace-nowrap shrink-0"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>Send Password Setup Link</span>
                  </button>
                </>
              ) : adminCloudStatus === 'needs_email_provider' ? (
                <>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#3B0A2A]">
                      Enable Password Login in Firebase Console Once (No Google Needed)
                    </p>
                    <p className="text-xs text-[#574F4B] leading-relaxed">
                      Turn ON <strong>Email/Password</strong> once in Firebase Console &rarr; Authentication &rarr; Sign-in method, then re-enter your Admin Password below to publish all photos &amp; edits live to customers.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href="https://console.firebase.google.com/project/studio-9409412291-7e891/authentication/providers"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#3B0A2A] bg-white border border-[#E5CAD7] hover:border-[#BE185D] rounded-lg whitespace-nowrap"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#BE185D]" />
                      <span>Open Firebase Auth</span>
                    </a>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!syncPasswordInput.trim()) return;
                        setSyncBusy(true);
                        const res = await connectAdminCloudWithPassword(syncPasswordInput);
                        setSyncBusy(false);
                        if (res.ok) setSyncPasswordInput('');
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="password"
                        value={syncPasswordInput}
                        onChange={(e) => setSyncPasswordInput(e.target.value)}
                        placeholder="Admin Password"
                        className="w-36 px-3 py-2 text-xs bg-white border border-[#E5CAD7] rounded-lg focus:outline-none focus:border-[#BE185D]"
                      />
                      <button
                        type="submit"
                        disabled={syncBusy}
                        className="px-3.5 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-lg whitespace-nowrap disabled:opacity-60"
                      >
                        {syncBusy ? 'Verifying...' : 'Activate Sync'}
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#3B0A2A]">
                      {pendingCloudSync
                        ? 'Unsynced Photos / Edits — Confirm Password to Publish Live'
                        : 'Activate Password-Only Live Customer Sync'}
                    </p>
                    <p className="text-xs text-[#574F4B] leading-relaxed">
                      Enter your Admin Password once to connect live cloud sync so all uploaded photos, prices, and lehenga dates appear on every customer phone automatically.
                    </p>
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!syncPasswordInput.trim()) return;
                      setSyncBusy(true);
                      const res = await connectAdminCloudWithPassword(syncPasswordInput);
                      setSyncBusy(false);
                      if (res.ok) setSyncPasswordInput('');
                    }}
                    className="flex items-center gap-2 shrink-0"
                  >
                    <input
                      type="password"
                      value={syncPasswordInput}
                      onChange={(e) => setSyncPasswordInput(e.target.value)}
                      placeholder="Admin Password"
                      className="w-40 px-3 py-2 text-xs bg-white border border-[#E5CAD7] rounded-lg focus:outline-none focus:border-[#BE185D]"
                    />
                    <button
                      type="submit"
                      disabled={syncBusy}
                      className="royal-sheen inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-lg whitespace-nowrap disabled:opacity-60"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{syncBusy ? 'Syncing...' : 'Verify Password'}</span>
                    </button>
                  </form>
                </>
              )}
            </div>
          )}

          {/* Section Viewport */}
          <div className="p-5 sm:p-8">
            <AnimatePresence mode="wait">
              {/* 0. PUSH NOTIFICATIONS & OFFERS (FCM) */}
              {section === 'notifications' && (
                <motion.div
                  key="adm-notifications"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: ROYAL_EASE }}
                >
                  <AdminNotificationsSection />
                </motion.div>
              )}

              {/* 1. OVERVIEW */}
              {section === 'overview' && (
                <motion.div
                  key="adm-overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: ROYAL_EASE }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="font-serif text-3xl font-semibold text-[#121215]">
                      Studio Command Overview
                    </h1>
                    <p className="text-xs text-[#6B625D] mt-1">
                      Real-time totals computed directly from your live appointments, lehenga
                      bookings, and cosmetics orders.
                    </p>
                  </div>

                  {/* Customer Price Visibility Switch */}
                  <div
                    className={`border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                      studioSettings.hidePrices
                        ? 'bg-[#FDF2F8] border-[#BE185D]/50'
                        : 'bg-white border-[#E7DFD8]'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${
                          studioSettings.hidePrices
                            ? 'bg-[#BE185D] text-white'
                            : 'bg-[#FAF8F6] border border-[#E7DFD8] text-[#121215]'
                        }`}
                      >
                        {studioSettings.hidePrices ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-[#121215]">
                          {studioSettings.hidePrices
                            ? 'Prices Hidden — Request for Price Mode Active'
                            : 'Public Prices Visible on Customer Storefront'}
                        </h2>
                        <p className="text-xs text-[#574F4B] mt-0.5 max-w-2xl">
                          {studioSettings.hidePrices
                            ? 'Customers cannot see any item rates right now. Every item displays a "Request for Price" button where they submit their phone number & details straight to your Price Requests inbox.'
                            : 'Turn this ON to hide all prices across Makeup, Lehengas, and Cosmetics and collect customer numbers via "Request for Price".'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {priceInquiries.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSection('inquiries')}
                          className="px-3.5 py-2 text-xs font-medium text-[#BE185D] border border-[#FBCFE8] bg-white hover:bg-[#FDF2F8] rounded-md tabular-nums"
                        >
                          View Requests ({priceInquiries.length})
                        </button>
                      )}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={studioSettings.hidePrices}
                        onClick={() =>
                          updateStudioSettings({ hidePrices: !studioSettings.hidePrices })
                        }
                        className={`inline-flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold rounded-md transition-colors ${
                          studioSettings.hidePrices
                            ? 'bg-[#121215] text-white hover:bg-[#9D174D]'
                            : 'bg-[#BE185D] text-white hover:bg-[#9D174D]'
                        }`}
                      >
                        {studioSettings.hidePrices ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Show Rates Again</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Close / Hide All Rates</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* 4-Column KPI Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-white border border-[#E7DFD8] p-5">
                      <p className="text-xs text-[#6B625D]">Total Recorded Revenue</p>
                      <p className="mt-2 font-serif text-3xl font-semibold text-[#121215] tabular-nums">
                        {formatINR(metrics.totalRev)}
                      </p>
                      <p className="mt-1 text-[11px] text-[#166534]">
                        Across Makeup, Lehengas &amp; Store
                      </p>
                    </div>
                    <div className="bg-white border border-[#E7DFD8] p-5">
                      <p className="text-xs text-[#6B625D]">Active Makeup Appointments</p>
                      <p className="mt-2 font-serif text-3xl font-semibold text-[#BE185D] tabular-nums">
                        {metrics.activeApptsCount}
                      </p>
                      <p className="mt-1 text-[11px] text-[#6B625D] tabular-nums">
                        {formatINR(metrics.makeupRev)} collected
                      </p>
                    </div>
                    <div className="bg-white border border-[#E7DFD8] p-5">
                      <p className="text-xs text-[#6B625D]">Lehenga Bookings</p>
                      <p className="mt-2 font-serif text-3xl font-semibold text-[#121215] tabular-nums">
                        {metrics.lehengaBookingsCount}
                      </p>
                      <p className="mt-1 text-[11px] text-[#6B625D] tabular-nums">
                        {lehengas.length} couture pieces in vault
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSection('inquiries')}
                      className="text-left bg-white border border-[#E7DFD8] hover:border-[#BE185D] p-5 transition-colors"
                    >
                      <p className="text-xs text-[#6B625D]">Price Request Leads</p>
                      <p className="mt-2 font-serif text-3xl font-semibold text-[#BE185D] tabular-nums">
                        {priceInquiries.length}
                      </p>
                      <p className="mt-1 text-[11px] text-[#6B625D] tabular-nums">
                        {priceInquiries.filter((i) => i.status === 'New').length} new awaiting call
                      </p>
                    </button>
                  </div>

                  {/* Revenue Channel Split & Quick Controls */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 bg-white border border-[#E7DFD8] p-6">
                      <h2 className="font-serif text-xl font-semibold text-[#121215]">
                        Revenue Breakdown by Channel
                      </h2>
                      <div className="mt-5 space-y-4 text-xs">
                        {[
                          { label: 'Makeup Studio Bookings', amount: metrics.makeupRev, color: '#BE185D' },
                          { label: 'Bridal Lehenga Rentals & Sales', amount: metrics.lehengaRev, color: '#B88A32' },
                          { label: 'Cosmetics & Skincare Store', amount: metrics.cosmeticRev, color: '#121215' },
                        ].map((row) => {
                          const pct =
                            metrics.totalRev > 0
                              ? Math.round((row.amount / metrics.totalRev) * 100)
                              : 0;
                          return (
                            <div key={row.label} className="space-y-1.5">
                              <div className="flex justify-between">
                                <span className="font-medium text-[#121215]">{row.label}</span>
                                <span className="tabular-nums text-[#574F4B]">
                                  {formatINR(row.amount)} ({pct}%)
                                </span>
                              </div>
                              <div className="h-2 bg-[#F2ECE7] rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ scaleX: 0 }}
                                  animate={{ scaleX: pct / 100 }}
                                  transition={{ duration: 0.6, ease: ROYAL_EASE }}
                                  style={{ backgroundColor: row.color }}
                                  className="h-full origin-left rounded-full"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="lg:col-span-5 bg-white border border-[#E7DFD8] p-6">
                      <h2 className="font-serif text-xl font-semibold text-[#121215]">
                        Quick Admin Actions
                      </h2>
                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSection('calendar')}
                          className="p-3 text-left border border-[#E7DFD8] hover:border-[#BE185D] rounded-md transition-colors"
                        >
                          <p className="text-xs font-semibold text-[#121215]">Lehenga Calendar</p>
                          <p className="text-[11px] text-[#6B625D] mt-0.5">
                            Mark unavailable dates per lehenga
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSection('inquiries')}
                          className="p-3 text-left border border-[#E7DFD8] hover:border-[#BE185D] rounded-md transition-colors"
                        >
                          <p className="text-xs font-semibold text-[#121215]">Price Requests</p>
                          <p className="text-[11px] text-[#6B625D] mt-0.5">
                            Call / WhatsApp customer leads
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSection('lehengas');
                            setLehengaSubTab('inventory');
                            setShowAddLehenga(true);
                          }}
                          className="p-3 text-left border border-[#E7DFD8] hover:border-[#BE185D] rounded-md transition-colors"
                        >
                          <p className="text-xs font-semibold text-[#121215]">+ Add Lehenga</p>
                          <p className="text-[11px] text-[#6B625D] mt-0.5">Expand couture vault</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSection('settings')}
                          className="p-3 text-left border border-[#E7DFD8] hover:border-[#BE185D] rounded-md transition-colors"
                        >
                          <p className="text-xs font-semibold text-[#121215]">Promo &amp; Offers</p>
                          <p className="text-[11px] text-[#6B625D] mt-0.5">
                            Code: {studioSettings.promoCode} ({studioSettings.promoDiscountPercent}%)
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 1A. LEHENGA AVAILABILITY CALENDAR */}
              {section === 'calendar' && <AdminLehengaCalendar />}

              {/* 1B. CUSTOMER PRICE REQUESTS */}
              {section === 'inquiries' && <PriceInquiriesSection />}

              {/* 2. APPOINTMENTS & LIVE SLOT BLOCKER */}
              {section === 'appointments' && (
                <motion.div
                  key="adm-appts"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: ROYAL_EASE }}
                  className="space-y-6"
                >
                  {/* Manual Studio Time Slot Blocker */}
                  <div className="bg-white border border-[#E7DFD8] p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFE8E2]">
                      <div>
                        <h2 className="font-serif text-2xl font-semibold text-[#121215]">
                          Live Time Slot Control (Block / Unblock)
                        </h2>
                        <p className="text-xs text-[#6B625D] mt-0.5">
                          Manually lock any time slot for holidays or VIP studio shoots. Changes
                          reflect immediately on the customer booking calendar.
                        </p>
                      </div>
                      <input
                        type="date"
                        value={slotControlDate}
                        onChange={(e) => setSlotControlDate(e.target.value)}
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                      />
                    </div>

                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                      {TIME_SLOTS.map((slot) => {
                        const isManuallyBlocked = (
                          manualBlockedSlots[slotControlDate] ?? []
                        ).includes(slot);
                        const bookedAppt = appointments.find(
                          (a) =>
                            a.date === slotControlDate &&
                            a.timeSlot === slot &&
                            a.status !== 'Cancelled'
                        );
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={Boolean(bookedAppt)}
                            onClick={() => toggleManualBlockedSlot(slotControlDate, slot)}
                            className={`p-3 rounded-md border text-center transition-colors ${
                              bookedAppt
                                ? 'bg-[#FDF2F8] border-[#FBCFE8] text-[#9D174D] cursor-not-allowed'
                                : isManuallyBlocked
                                ? 'bg-[#121215] border-[#121215] text-white'
                                : 'bg-white border-[#DDD4CC] text-[#121215] hover:border-[#BE185D]'
                            }`}
                          >
                            <p className="text-xs font-semibold tabular-nums">{slot}</p>
                            <p className="text-[10px] mt-1">
                              {bookedAppt
                                ? `Client: ${bookedAppt.customerName.split(' ')[0]}`
                                : isManuallyBlocked
                                ? 'Admin Blocked'
                                : 'Open (Click to Block)'}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Appointments Data Table */}
                  <div className="bg-white border border-[#E7DFD8] overflow-hidden">
                    <div className="p-5 border-b border-[#EFE8E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h2 className="font-serif text-2xl font-semibold text-[#121215]">
                        All Makeup Appointments ({filteredAppointments.length})
                      </h2>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-[#8C817A] absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={apptSearch}
                            onChange={(e) => setApptSearch(e.target.value)}
                            placeholder="Search ID, client, phone..."
                            className="pl-8 pr-3 py-1.5 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          />
                        </div>
                        <select
                          value={apptStatusFilter}
                          onChange={(e) => setApptStatusFilter(e.target.value)}
                          className="px-3 py-1.5 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                        >
                          <option value="All">All Statuses</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Artist Assigned">Artist Assigned</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-[#EFE8E2] bg-[#FAF8F6] text-[#6B625D]">
                            <th className="py-3 px-4 font-medium">Booking ID</th>
                            <th className="py-3 px-4 font-medium">Client</th>
                            <th className="py-3 px-4 font-medium">Package</th>
                            <th className="py-3 px-4 font-medium">Date &amp; Slot</th>
                            <th className="py-3 px-4 font-medium text-right">Paid / Total</th>
                            <th className="py-3 px-4 font-medium">Status Control</th>
                            <th className="py-3 px-4 font-medium text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F2EBE5]">
                          {filteredAppointments.map((a) => (
                            <tr key={a.bookingId} className="hover:bg-[#FAF8F6]/70">
                              <td className="py-3 px-4 font-semibold text-[#121215] tabular-nums whitespace-nowrap">
                                {a.bookingId}
                              </td>
                              <td className="py-3 px-4">
                                <p className="font-medium text-[#121215]">{a.customerName}</p>
                                <p className="text-[11px] text-[#786E68] tabular-nums">{a.customerPhone}</p>
                              </td>
                              <td className="py-3 px-4">
                                <p className="text-[#121215] font-medium">{a.packageName}</p>
                                <p className="text-[11px] text-[#BE185D]">{a.venueType}</p>
                              </td>
                              <td className="py-3 px-4 tabular-nums whitespace-nowrap">
                                {formatDisplayDate(a.date)} · {a.timeSlot}
                              </td>
                              <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                                <span className="font-semibold text-[#121215]">
                                  {formatINR(a.paidAmount)}
                                </span>
                                <span className="text-[#8C817A]"> / {formatINR(a.price)}</span>
                              </td>
                              <td className="py-3 px-4">
                                <select
                                  value={a.status}
                                  onChange={(e) =>
                                    updateAppointmentStatus(
                                      a.bookingId,
                                      e.target.value as MakeupAppointment['status']
                                    )
                                  }
                                  className="px-2.5 py-1.5 text-xs border border-[#DDD4CC] rounded-md bg-white"
                                >
                                  <option value="Confirmed">Confirmed</option>
                                  <option value="Artist Assigned">Artist Assigned</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => deleteAppointment(a.bookingId)}
                                  aria-label={`Delete ${a.bookingId}`}
                                  className="p-1.5 text-[#8C817A] hover:text-[#BE185D]"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 3. MAKEUP PACKAGES CRUD */}
              {section === 'packages' && (
                <motion.div
                  key="adm-packages"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: ROYAL_EASE }}
                  className="space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h1 className="font-serif text-3xl font-semibold text-[#121215]">
                        Makeup Packages ({makeupPackages.length})
                      </h1>
                      <p className="text-xs text-[#6B625D] mt-0.5">
                        Add, adjust pricing, feature on homepage, or remove makeup packages live.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddPkg((p) => !p)}
                      className="royal-sheen inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{showAddPkg ? 'Close Form' : 'Add Makeup Package'}</span>
                    </button>
                  </div>

                  {showAddPkg && (
                    <form
                      onSubmit={handleAddPackage}
                      className="bg-white border border-[#B88A32]/50 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                    >
                      <input
                        type="text"
                        required
                        value={pkgName}
                        onChange={(e) => setPkgName(e.target.value)}
                        placeholder="Package Name *"
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      <select
                        value={pkgCat}
                        onChange={(e) => setPkgCat(e.target.value as MakeupCategory)}
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      >
                        {MAKEUP_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        required
                        min={500}
                        value={pkgPrice}
                        onChange={(e) => setPkgPrice(e.target.value)}
                        placeholder="Price (INR) *"
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                      />
                      <input
                        type="text"
                        value={pkgDuration}
                        onChange={(e) => setPkgDuration(e.target.value)}
                        placeholder="Duration (e.g. 3 hrs)"
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      <input
                        type="text"
                        value={pkgVenue}
                        onChange={(e) => setPkgVenue(e.target.value)}
                        placeholder="Studio & Venue"
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      <select
                        value={pkgPalette}
                        onChange={(e) =>
                          setPkgPalette(e.target.value as MakeupPackage['visualPalette'])
                        }
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      >
                        <option value="crimson">Theme: Royal Crimson</option>
                        <option value="rose">Theme: Royal Rose</option>
                        <option value="champagne">Theme: Champagne Gold</option>
                        <option value="blush">Theme: Soft Blush</option>
                        <option value="onyx">Theme: Velvet Onyx</option>
                        <option value="marigold">Theme: Sunlit Haldi</option>
                        <option value="emerald">Theme: Emerald Mehndi</option>
                      </select>
                      <input
                        type="text"
                        value={pkgDesc}
                        onChange={(e) => setPkgDesc(e.target.value)}
                        placeholder="Short Description"
                        className="sm:col-span-2 lg:col-span-3 px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      <input
                        type="text"
                        value={pkgServices}
                        onChange={(e) => setPkgServices(e.target.value)}
                        placeholder="Included services (comma separated)"
                        className="sm:col-span-2 px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      <div className="sm:col-span-2 lg:col-span-3">
                        <ItemImagePicker
                          imageUrl={pkgImageUrl}
                          onChange={setPkgImageUrl}
                          label="Package Photo (Shown to Customers)"
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-between gap-3">
                        <label className="inline-flex items-center gap-2 text-xs text-[#121215]">
                          <input
                            type="checkbox"
                            checked={pkgFeatured}
                            onChange={(e) => setPkgFeatured(e.target.checked)}
                          />
                          <span>Feature on Home</span>
                        </label>
                        <button
                          type="submit"
                          className="px-5 py-2 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                        >
                          Save Package
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="bg-white border border-[#E7DFD8] overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#EFE8E2] bg-[#FAF8F6] text-[#6B625D]">
                          <th className="py-3 px-4 font-medium">Package</th>
                          <th className="py-3 px-4 font-medium">Category</th>
                          <th className="py-3 px-4 font-medium">Duration</th>
                          <th className="py-3 px-4 font-medium">Price (INR)</th>
                          <th className="py-3 px-4 font-medium">Homepage</th>
                          <th className="py-3 px-4 font-medium text-right">Edit / Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F2EBE5]">
                        {makeupPackages.map((pkg) => (
                          <tr key={pkg.id} className="hover:bg-[#FAF8F6]/70">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                {pkg.imageUrl ? (
                                  <img
                                    src={pkg.imageUrl}
                                    alt={pkg.name}
                                    referrerPolicy="no-referrer"
                                    className="w-10 h-10 rounded-md object-cover border border-[#E7DFD8] shrink-0"
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-md bg-[#FAF8F6] border border-[#E7DFD8] flex items-center justify-center shrink-0">
                                    <ImageIcon className="w-4 h-4 text-[#C2B7AF]" />
                                  </div>
                                )}
                                <span className="font-medium text-[#121215]">{pkg.name}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-[#BE185D]">{pkg.category}</td>
                            <td className="py-3 px-4 tabular-nums">{pkg.duration}</td>
                            <td className="py-3 px-4">
                              <input
                                type="number"
                                value={pkg.price}
                                onChange={(e) =>
                                  updateMakeupPackage(pkg.id, {
                                    price: Math.max(500, Number(e.target.value) || pkg.price),
                                  })
                                }
                                className="w-28 px-2 py-1 text-xs border border-[#DDD4CC] rounded-md tabular-nums"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() =>
                                  updateMakeupPackage(pkg.id, { featured: !pkg.featured })
                                }
                                className={`px-2.5 py-1 text-[11px] rounded-md border ${
                                  pkg.featured
                                    ? 'bg-[#FDF2F8] border-[#BE185D] text-[#BE185D] font-medium'
                                    : 'border-[#DDD4CC] text-[#6B625D]'
                                }`}
                              >
                                {pkg.featured ? 'Featured' : 'Standard'}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setEditingItem({ kind: 'makeup', item: pkg })}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 mr-1 text-[11px] font-medium text-[#121215] border border-[#DDD4CC] hover:border-[#BE185D] hover:text-[#BE185D] rounded-md"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Edit &amp; Photo</span>
                              </button>
                              <button
                                type="button"
                                disabled={makeupPackages.length <= 1}
                                onClick={() => deleteMakeupPackage(pkg.id)}
                                className="p-1.5 text-[#8C817A] hover:text-[#BE185D] disabled:opacity-30"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* 4. LEHENGAS & RENTALS */}
              {section === 'lehengas' && (
                <motion.div
                  key="adm-lehengas"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: ROYAL_EASE }}
                  className="space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex items-center gap-1 p-1 bg-[#EAE2DC] rounded-lg">
                      <button
                        type="button"
                        onClick={() => setLehengaSubTab('inventory')}
                        className={`px-4 py-2 text-xs font-medium rounded-md ${
                          lehengaSubTab === 'inventory'
                            ? 'bg-white text-[#BE185D] shadow-xs'
                            : 'text-[#574F4B]'
                        }`}
                      >
                        Lehenga Vault ({lehengas.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setLehengaSubTab('bookings')}
                        className={`px-4 py-2 text-xs font-medium rounded-md ${
                          lehengaSubTab === 'bookings'
                            ? 'bg-white text-[#BE185D] shadow-xs'
                            : 'text-[#574F4B]'
                        }`}
                      >
                        Rental &amp; Purchase Bookings ({lehengaBookings.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setLehengaSubTab('calendar')}
                        className={`px-4 py-2 text-xs font-medium rounded-md ${
                          lehengaSubTab === 'calendar'
                            ? 'bg-white text-[#BE185D] shadow-xs'
                            : 'text-[#574F4B]'
                        }`}
                      >
                        Booking Calendar
                      </button>
                    </div>

                    {lehengaSubTab === 'inventory' && (
                      <button
                        type="button"
                        onClick={() => setShowAddLehenga((p) => !p)}
                        className="royal-sheen inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{showAddLehenga ? 'Close Form' : 'Add Couture Lehenga'}</span>
                      </button>
                    )}
                  </div>

                  {lehengaSubTab === 'calendar' ? (
                    <AdminLehengaCalendar />
                  ) : lehengaSubTab === 'inventory' ? (
                    <>
                      {showAddLehenga && (
                        <form
                          onSubmit={handleAddLehenga}
                          className="bg-white border border-[#B88A32]/50 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                        >
                          <input
                            type="text"
                            required
                            value={lhgName}
                            onChange={(e) => setLhgName(e.target.value)}
                            placeholder="Lehenga Name *"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          />
                          <select
                            value={lhgCat}
                            onChange={(e) => setLhgCat(e.target.value as LehengaCategory)}
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          >
                            <option value="Bridal">Bridal</option>
                            <option value="Engagement">Engagement</option>
                            <option value="Reception">Reception</option>
                            <option value="Haldi & Mehndi">Haldi &amp; Mehndi</option>
                          </select>
                          <input
                            type="text"
                            value={lhgFabric}
                            onChange={(e) => setLhgFabric(e.target.value)}
                            placeholder="Fabric (e.g. Raw Silk)"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          />
                          <input
                            type="text"
                            value={lhgEmbroidery}
                            onChange={(e) => setLhgEmbroidery(e.target.value)}
                            placeholder="Embroidery Details"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          />
                          <input
                            type="number"
                            required
                            value={lhgRent}
                            onChange={(e) => setLhgRent(e.target.value)}
                            placeholder="3-Day Rent Price (INR)"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                          />
                          <input
                            type="number"
                            required
                            value={lhgBuy}
                            onChange={(e) => setLhgBuy(e.target.value)}
                            placeholder="Purchase Price (INR)"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                          />
                          <input
                            type="number"
                            value={lhgDeposit}
                            onChange={(e) => setLhgDeposit(e.target.value)}
                            placeholder="Security Deposit (INR)"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={lhgColorHex}
                              onChange={(e) => setLhgColorHex(e.target.value)}
                              className="w-10 h-9 border border-[#DDD4CC] rounded-md cursor-pointer"
                            />
                            <input
                              type="text"
                              value={lhgColorName}
                              onChange={(e) => setLhgColorName(e.target.value)}
                              placeholder="Primary Color Name"
                              className="flex-1 px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                            />
                          </div>
                          <input
                            type="text"
                            value={lhgDesc}
                            onChange={(e) => setLhgDesc(e.target.value)}
                            placeholder="Description"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          />
                          <div className="sm:col-span-2 lg:col-span-3">
                            <ItemImagePicker
                              imageUrl={lhgImageUrl}
                              onChange={setLhgImageUrl}
                              label="Lehenga Photo (Shown to Customers)"
                            />
                          </div>
                          <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                            <button
                              type="submit"
                              className="px-5 py-2 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                            >
                              Add to Lehenga Vault
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="bg-white border border-[#E7DFD8] overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-[#EFE8E2] bg-[#FAF8F6] text-[#6B625D]">
                              <th className="py-3 px-4 font-medium">Lehenga</th>
                              <th className="py-3 px-4 font-medium">Category</th>
                              <th className="py-3 px-4 font-medium">Rent (3D)</th>
                              <th className="py-3 px-4 font-medium">Buy Price</th>
                              <th className="py-3 px-4 font-medium">Availability</th>
                              <th className="py-3 px-4 font-medium text-right">Edit / Remove</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F2EBE5]">
                            {lehengas.map((l) => (
                              <tr key={l.id} className="hover:bg-[#FAF8F6]/70">
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3">
                                    {l.imageUrl ? (
                                      <img
                                        src={l.imageUrl}
                                        alt={l.name}
                                        referrerPolicy="no-referrer"
                                        className="w-10 h-10 rounded-md object-cover border border-[#E7DFD8] shrink-0"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-md bg-[#FAF8F6] border border-[#E7DFD8] flex items-center justify-center shrink-0">
                                        <ImageIcon className="w-4 h-4 text-[#C2B7AF]" />
                                      </div>
                                    )}
                                    <span className="font-medium text-[#121215]">{l.name}</span>
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-[#BE185D]">{l.category}</td>
                                <td className="py-3 px-4">
                                  <input
                                    type="number"
                                    value={l.rentalPrice}
                                    onChange={(e) =>
                                      updateLehenga(l.id, {
                                        rentalPrice: Math.max(
                                          1000,
                                          Number(e.target.value) || l.rentalPrice
                                        ),
                                      })
                                    }
                                    className="w-24 px-2 py-1 text-xs border border-[#DDD4CC] rounded-md tabular-nums"
                                  />
                                </td>
                                <td className="py-3 px-4">
                                  <input
                                    type="number"
                                    value={l.purchasePrice}
                                    onChange={(e) =>
                                      updateLehenga(l.id, {
                                        purchasePrice: Math.max(
                                          5000,
                                          Number(e.target.value) || l.purchasePrice
                                        ),
                                      })
                                    }
                                    className="w-28 px-2 py-1 text-xs border border-[#DDD4CC] rounded-md tabular-nums"
                                  />
                                </td>
                                <td className="py-3 px-4">
                                  <select
                                    value={l.availabilityStatus}
                                    onChange={(e) =>
                                      updateLehenga(l.id, {
                                        availabilityStatus: e.target
                                          .value as LehengaItem['availabilityStatus'],
                                      })
                                    }
                                    className="px-2 py-1 text-xs border border-[#DDD4CC] rounded-md bg-white"
                                  >
                                    <option value="Available">Available</option>
                                    <option value="Limited Dates">Limited Dates</option>
                                    <option value="Made to Order">Made to Order</option>
                                  </select>
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => setEditingItem({ kind: 'lehenga', item: l })}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 mr-1 text-[11px] font-medium text-[#121215] border border-[#DDD4CC] hover:border-[#BE185D] hover:text-[#BE185D] rounded-md"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>Edit &amp; Photo</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteLehenga(l.id)}
                                    className="p-1.5 text-[#8C817A] hover:text-[#BE185D]"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <div className="bg-white border border-[#E7DFD8] overflow-x-auto">
                      {lehengaBookings.length === 0 ? (
                        <p className="p-8 text-sm text-[#6B625D]">No lehenga bookings recorded.</p>
                      ) : (
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-[#EFE8E2] bg-[#FAF8F6] text-[#6B625D]">
                              <th className="py-3 px-4 font-medium">Booking ID</th>
                              <th className="py-3 px-4 font-medium">Client</th>
                              <th className="py-3 px-4 font-medium">Lehenga</th>
                              <th className="py-3 px-4 font-medium">Mode &amp; Dates</th>
                              <th className="py-3 px-4 font-medium text-right">Total</th>
                              <th className="py-3 px-4 font-medium">Status</th>
                              <th className="py-3 px-4 font-medium text-right">Delete</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F2EBE5]">
                            {lehengaBookings.map((b) => (
                              <tr key={b.bookingId} className="hover:bg-[#FAF8F6]/70">
                                <td className="py-3 px-4 font-semibold tabular-nums">
                                  {b.bookingId}
                                </td>
                                <td className="py-3 px-4">
                                  <p className="font-medium text-[#121215]">{b.customerName}</p>
                                  <p className="text-[11px] text-[#786E68] tabular-nums">
                                    {b.customerPhone}
                                  </p>
                                </td>
                                <td className="py-3 px-4">
                                  <p className="font-medium text-[#121215]">{b.lehengaName}</p>
                                  <p className="text-[11px] text-[#6B625D]">
                                    Size {b.size} · {b.colorName}
                                  </p>
                                </td>
                                <td className="py-3 px-4 tabular-nums">
                                  <p className="text-[#BE185D] font-medium uppercase text-[10px]">
                                    {b.mode}
                                  </p>
                                  <p>{formatDisplayDate(b.eventDate)}</p>
                                </td>
                                <td className="py-3 px-4 text-right font-semibold tabular-nums">
                                  {formatINR(b.totalAmount)}
                                </td>
                                <td className="py-3 px-4">
                                  <select
                                    value={b.status}
                                    onChange={(e) =>
                                      updateLehengaBookingStatus(
                                        b.bookingId,
                                        e.target.value as LehengaBooking['status']
                                      )
                                    }
                                    className="px-2 py-1 text-xs border border-[#DDD4CC] rounded-md bg-white"
                                  >
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Fitting Scheduled">Fitting Scheduled</option>
                                    <option value="Dispatched">Dispatched</option>
                                    <option value="Returned">Returned</option>
                                  </select>
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => deleteLehengaBooking(b.bookingId)}
                                    className="p-1.5 text-[#8C817A] hover:text-[#BE185D]"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {/* 5. COSMETICS & ORDERS */}
              {section === 'cosmetics' && (
                <motion.div
                  key="adm-cosmetics"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: ROYAL_EASE }}
                  className="space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="inline-flex items-center gap-1 p-1 bg-[#EAE2DC] rounded-lg">
                      <button
                        type="button"
                        onClick={() => setCosmeticSubTab('inventory')}
                        className={`px-4 py-2 text-xs font-medium rounded-md ${
                          cosmeticSubTab === 'inventory'
                            ? 'bg-white text-[#BE185D] shadow-xs'
                            : 'text-[#574F4B]'
                        }`}
                      >
                        Cosmetics Inventory ({cosmeticProducts.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setCosmeticSubTab('orders')}
                        className={`px-4 py-2 text-xs font-medium rounded-md ${
                          cosmeticSubTab === 'orders'
                            ? 'bg-white text-[#BE185D] shadow-xs'
                            : 'text-[#574F4B]'
                        }`}
                      >
                        Customer Orders ({orders.length})
                      </button>
                    </div>

                    {cosmeticSubTab === 'inventory' && (
                      <button
                        type="button"
                        onClick={() => setShowAddProduct((p) => !p)}
                        className="royal-sheen inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{showAddProduct ? 'Close Form' : 'Add Cosmetic Product'}</span>
                      </button>
                    )}
                  </div>

                  {cosmeticSubTab === 'inventory' ? (
                    <>
                      {showAddProduct && (
                        <form
                          onSubmit={handleAddProduct}
                          className="bg-white border border-[#B88A32]/50 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
                        >
                          <input
                            type="text"
                            required
                            value={prdName}
                            onChange={(e) => setPrdName(e.target.value)}
                            placeholder="Product Name *"
                            className="sm:col-span-2 px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          />
                          <input
                            type="text"
                            value={prdBrand}
                            onChange={(e) => setPrdBrand(e.target.value)}
                            placeholder="Brand Name"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          />
                          <select
                            value={prdCat}
                            onChange={(e) => setPrdCat(e.target.value as CosmeticCategory)}
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          >
                            {COSMETIC_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            required
                            value={prdPrice}
                            onChange={(e) => setPrdPrice(e.target.value)}
                            placeholder="Selling Price (INR)"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                          />
                          <input
                            type="number"
                            required
                            value={prdMrp}
                            onChange={(e) => setPrdMrp(e.target.value)}
                            placeholder="MRP (INR)"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                          />
                          <input
                            type="text"
                            value={prdVolume}
                            onChange={(e) => setPrdVolume(e.target.value)}
                            placeholder="Volume (e.g. 30 ml)"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          />
                          <select
                            value={prdVisual}
                            onChange={(e) => setPrdVisual(e.target.value as ProductVisualType)}
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          >
                            <option value="lipstick">Visual: Lipstick</option>
                            <option value="foundation">Visual: Foundation</option>
                            <option value="kajal">Visual: Kajal / Liner</option>
                            <option value="serum">Visual: Serum / Mist</option>
                            <option value="facewash">Visual: Face Wash</option>
                            <option value="moisturizer">Visual: Moisturizer</option>
                            <option value="palette">Visual: Eye Palette</option>
                            <option value="brushes">Visual: Brush Set</option>
                          </select>
                          <input
                            type="text"
                            value={prdShade}
                            onChange={(e) => setPrdShade(e.target.value)}
                            placeholder="Shade / Note"
                            className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          />
                          <input
                            type="text"
                            value={prdDesc}
                            onChange={(e) => setPrdDesc(e.target.value)}
                            placeholder="Product Description"
                            className="sm:col-span-2 lg:col-span-3 px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                          />
                          <div className="sm:col-span-2 lg:col-span-4">
                            <ItemImagePicker
                              imageUrl={prdImageUrl}
                              onChange={setPrdImageUrl}
                              label="Product Photo (Shown to Customers)"
                            />
                          </div>
                          <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                            <button
                              type="submit"
                              className="px-5 py-2 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                            >
                              Save Product
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="bg-white border border-[#E7DFD8] overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-[#EFE8E2] bg-[#FAF8F6] text-[#6B625D]">
                              <th className="py-3 px-4 font-medium">Product</th>
                              <th className="py-3 px-4 font-medium">Category</th>
                              <th className="py-3 px-4 font-medium">Price</th>
                              <th className="py-3 px-4 font-medium">Stock</th>
                              <th className="py-3 px-4 font-medium">Best Seller</th>
                              <th className="py-3 px-4 font-medium text-right">Edit / Remove</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F2EBE5]">
                            {cosmeticProducts.map((p) => (
                              <tr key={p.id} className="hover:bg-[#FAF8F6]/70">
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3">
                                    {p.imageUrl ? (
                                      <img
                                        src={p.imageUrl}
                                        alt={p.name}
                                        referrerPolicy="no-referrer"
                                        className="w-10 h-10 rounded-md object-cover border border-[#E7DFD8] shrink-0"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-md bg-[#FAF8F6] border border-[#E7DFD8] flex items-center justify-center shrink-0">
                                        <ImageIcon className="w-4 h-4 text-[#C2B7AF]" />
                                      </div>
                                    )}
                                    <div>
                                      <p className="font-medium text-[#121215]">{p.name}</p>
                                      <p className="text-[11px] text-[#786E68]">{p.brand}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-4">{p.category}</td>
                                <td className="py-3 px-4">
                                  <input
                                    type="number"
                                    value={p.price}
                                    onChange={(e) =>
                                      updateCosmeticProduct(p.id, {
                                        price: Math.max(99, Number(e.target.value) || p.price),
                                      })
                                    }
                                    className="w-24 px-2 py-1 text-xs border border-[#DDD4CC] rounded-md tabular-nums"
                                  />
                                </td>
                                <td className="py-3 px-4">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCosmeticProduct(p.id, { inStock: !p.inStock })
                                    }
                                    className={`px-2.5 py-1 text-[11px] rounded-md border ${
                                      p.inStock
                                        ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534] font-medium'
                                        : 'bg-[#FDF2F8] border-[#FBCFE8] text-[#9D174D] font-medium'
                                    }`}
                                  >
                                    {p.inStock ? 'In Stock' : 'Out of Stock'}
                                  </button>
                                </td>
                                <td className="py-3 px-4">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCosmeticProduct(p.id, { bestSeller: !p.bestSeller })
                                    }
                                    className={`px-2.5 py-1 text-[11px] rounded-md border ${
                                      p.bestSeller
                                        ? 'border-[#B88A32] text-[#B88A32] font-medium'
                                        : 'border-[#DDD4CC] text-[#786E68]'
                                    }`}
                                  >
                                    {p.bestSeller ? 'Best Seller' : 'Standard'}
                                  </button>
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => setEditingItem({ kind: 'cosmetic', item: p })}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 mr-1 text-[11px] font-medium text-[#121215] border border-[#DDD4CC] hover:border-[#BE185D] hover:text-[#BE185D] rounded-md"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>Edit &amp; Photo</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteCosmeticProduct(p.id)}
                                    className="p-1.5 text-[#8C817A] hover:text-[#BE185D]"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <div className="bg-white border border-[#E7DFD8] overflow-x-auto">
                      {orders.length === 0 ? (
                        <p className="p-8 text-sm text-[#6B625D]">
                          No cosmetics orders placed yet. Orders placed via the Shopping Bag appear
                          here for fulfillment control.
                        </p>
                      ) : (
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-[#EFE8E2] bg-[#FAF8F6] text-[#6B625D]">
                              <th className="py-3 px-4 font-medium">Order ID</th>
                              <th className="py-3 px-4 font-medium">Customer</th>
                              <th className="py-3 px-4 font-medium">Items</th>
                              <th className="py-3 px-4 font-medium text-right">Total</th>
                              <th className="py-3 px-4 font-medium">Fulfillment Status</th>
                              <th className="py-3 px-4 font-medium text-right">Delete</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F2EBE5]">
                            {orders.map((ord) => (
                              <tr key={ord.orderId} className="hover:bg-[#FAF8F6]/70">
                                <td className="py-3 px-4 font-semibold tabular-nums">
                                  {ord.orderId}
                                </td>
                                <td className="py-3 px-4">
                                  <p className="font-medium text-[#121215]">{ord.customerName}</p>
                                  <p className="text-[11px] text-[#786E68]">{ord.address}</p>
                                </td>
                                <td className="py-3 px-4">
                                  {ord.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                                </td>
                                <td className="py-3 px-4 text-right font-semibold tabular-nums">
                                  {formatINR(ord.total)}
                                </td>
                                <td className="py-3 px-4">
                                  <select
                                    value={ord.status}
                                    onChange={(e) =>
                                      updateOrderStatus(
                                        ord.orderId,
                                        e.target.value as CosmeticOrder['status']
                                      )
                                    }
                                    className="px-2 py-1 text-xs border border-[#DDD4CC] rounded-md bg-white"
                                  >
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Packed">Packed</option>
                                    <option value="Shipped">Shipped</option>
                                    <option value="Delivered">Delivered</option>
                                  </select>
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => deleteOrder(ord.orderId)}
                                    className="p-1.5 text-[#8C817A] hover:text-[#BE185D]"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {/* 6. CUSTOMERS & TESTIMONIALS */}
              {section === 'customers' && (
                <motion.div
                  key="adm-customers"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: ROYAL_EASE }}
                  className="space-y-6"
                >
                  <div className="bg-white border border-[#E7DFD8] overflow-hidden rounded-xl">
                    <div className="p-5 border-b border-[#EFE8E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="font-serif text-2xl font-semibold text-[#121215]">
                          Registered Customers ({filteredCustomers.length})
                        </h2>
                        <p className="text-xs text-[#6B625D] mt-0.5">
                          Every customer who registers or signs in appears here with full contact
                          details and bookings summary.
                        </p>
                      </div>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-[#8C817A] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={customerSearch}
                          onChange={(e) => setCustomerSearch(e.target.value)}
                          placeholder="Search name, phone, city..."
                          className="w-full pl-8 pr-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg focus:outline-none focus:border-[#BE185D]"
                        />
                      </div>
                    </div>

                    {filteredCustomers.length === 0 ? (
                      <p className="p-6 text-sm text-[#6B625D]">
                        {users.length === 0
                          ? 'No customers have registered yet. As soon as a customer registers or logs in on the app, their full details appear here.'
                          : 'No customers match your search filter.'}
                      </p>
                    ) : (
                      <>
                        {/* Mobile Cards View */}
                        <div className="md:hidden divide-y divide-[#F2EBE5]">
                          {filteredCustomers.map((u) => {
                            const act = getCustomerActivity(u);
                            const digits = u.phone.replace(/\D/g, '');
                            const waNum =
                              digits.length === 10 ? `91${digits}` : digits;
                            return (
                              <div key={u.id} className="p-4 space-y-2.5 text-xs">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="font-semibold text-sm text-[#121215] truncate">
                                      {u.name}
                                    </p>
                                    <p className="text-[11px] text-[#786E68] mt-0.5">
                                      {u.authMethod ?? 'Form Register'} · Joined{' '}
                                      {formatDisplayDate(u.createdAt.slice(0, 10))}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => deleteCustomer(u.id)}
                                    aria-label={`Remove ${u.name}`}
                                    className="p-1.5 text-[#8C817A] hover:text-[#BE185D] shrink-0"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>

                                <div className="space-y-1 text-[#574F4B]">
                                  {u.phone && (
                                    <p className="flex items-center gap-1.5 tabular-nums font-medium text-[#121215]">
                                      <Phone className="w-3.5 h-3.5 text-[#BE185D] shrink-0" />
                                      <span>{u.phone}</span>
                                    </p>
                                  )}
                                  {u.email && (
                                    <p className="flex items-center gap-1.5 break-all">
                                      <Mail className="w-3.5 h-3.5 text-[#8C817A] shrink-0" />
                                      <span>{u.email}</span>
                                    </p>
                                  )}
                                  {u.address && (
                                    <p className="flex items-start gap-1.5">
                                      <MapPin className="w-3.5 h-3.5 text-[#8C817A] shrink-0 mt-0.5" />
                                      <span>{u.address}</span>
                                    </p>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F2EBE5]">
                                  <span className="text-[11px] text-[#6B625D] tabular-nums">
                                    {act.appts} Appts · {act.lehengas} Lehengas · {act.orders}{' '}
                                    Orders · {act.inquiries} Price Req
                                  </span>
                                  {digits.length >= 10 && (
                                    <div className="flex items-center gap-1.5">
                                      <a
                                        href={`tel:${digits}`}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#121215] bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                                      >
                                        <Phone className="w-3 h-3" />
                                        <span>Call</span>
                                      </a>
                                      <a
                                        href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                                          `Namaste ${u.name}! Welcome to Queens Makeover. How may we assist you today?`
                                        )}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#15803D] rounded-md"
                                      >
                                        <MessageCircle className="w-3 h-3" />
                                        <span>WhatsApp</span>
                                      </a>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Tablet & Desktop Table View */}
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="border-b border-[#EFE8E2] bg-[#FAF8F6] text-[#6B625D]">
                                <th className="py-3 px-4 font-medium">Customer &amp; Joined</th>
                                <th className="py-3 px-4 font-medium">Mobile &amp; Quick Contact</th>
                                <th className="py-3 px-4 font-medium">Email</th>
                                <th className="py-3 px-4 font-medium">Address</th>
                                <th className="py-3 px-4 font-medium">Activity</th>
                                <th className="py-3 px-4 font-medium text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#F2EBE5]">
                              {filteredCustomers.map((u) => {
                                const act = getCustomerActivity(u);
                                const digits = u.phone.replace(/\D/g, '');
                                const waNum =
                                  digits.length === 10 ? `91${digits}` : digits;
                                return (
                                  <tr key={u.id} className="hover:bg-[#FAF8F6]/70">
                                    <td className="py-3.5 px-4">
                                      <p className="font-semibold text-[#121215]">{u.name}</p>
                                      <p className="text-[11px] text-[#786E68] mt-0.5 tabular-nums">
                                        {u.authMethod ?? 'Form Register'} ·{' '}
                                        {formatDisplayDate(u.createdAt.slice(0, 10))}
                                      </p>
                                    </td>
                                    <td className="py-3.5 px-4">
                                      <p className="font-semibold text-[#121215] tabular-nums">
                                        {u.phone || '—'}
                                      </p>
                                      {digits.length >= 10 && (
                                        <div className="mt-1.5 flex items-center gap-1.5">
                                          <a
                                            href={`tel:${digits}`}
                                            className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium text-[#121215] border border-[#DDD4CC] hover:border-[#BE185D] rounded"
                                          >
                                            <Phone className="w-3 h-3" />
                                            <span>Call</span>
                                          </a>
                                          <a
                                            href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                                              `Namaste ${u.name}! Welcome to Queens Makeover. How may we assist you today?`
                                            )}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded"
                                          >
                                            <MessageCircle className="w-3 h-3" />
                                            <span>WhatsApp</span>
                                          </a>
                                        </div>
                                      )}
                                    </td>
                                    <td className="py-3.5 px-4 text-[#574F4B]">
                                      {u.email || '—'}
                                    </td>
                                    <td className="py-3.5 px-4 text-[#6B625D] max-w-[220px]">
                                      {u.address || '—'}
                                    </td>
                                    <td className="py-3.5 px-4 text-[11px] text-[#574F4B] tabular-nums whitespace-nowrap">
                                      <p>
                                        {act.appts} Appt · {act.lehengas} Lehenga
                                      </p>
                                      <p className="text-[#8C817A]">
                                        {act.orders} Order · {act.inquiries} Price Req
                                      </p>
                                    </td>
                                    <td className="py-3.5 px-4 text-right">
                                      <button
                                        type="button"
                                        onClick={() => deleteCustomer(u.id)}
                                        aria-label={`Remove ${u.name}`}
                                        className="p-1.5 text-[#8C817A] hover:text-[#BE185D]"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Testimonials Manager */}
                  <div className="bg-white border border-[#E7DFD8] p-6 space-y-5">
                    <div className="flex items-center gap-2">
                      <MessageSquareQuote className="w-5 h-5 text-[#BE185D]" />
                      <h2 className="font-serif text-2xl font-semibold text-[#121215]">
                        Homepage Bride Testimonials ({testimonials.length})
                      </h2>
                    </div>

                    <form
                      onSubmit={handleAddReview}
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pb-5 border-b border-[#EFE8E2]"
                    >
                      <input
                        type="text"
                        required
                        value={revName}
                        onChange={(e) => setRevName(e.target.value)}
                        placeholder="Bride Full Name *"
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      <input
                        type="text"
                        value={revEvent}
                        onChange={(e) => setRevEvent(e.target.value)}
                        placeholder="Event (e.g. Winter Bride)"
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      <input
                        type="text"
                        value={revCity}
                        onChange={(e) => setRevCity(e.target.value)}
                        placeholder="City"
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      <input
                        type="text"
                        value={revService}
                        onChange={(e) => setRevService(e.target.value)}
                        placeholder="Service Used"
                        className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      <input
                        type="text"
                        required
                        value={revQuote}
                        onChange={(e) => setRevQuote(e.target.value)}
                        placeholder="Testimonial Quote *"
                        className="sm:col-span-2 lg:col-span-3 px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                      >
                        Publish Review
                      </button>
                    </form>

                    <div className="divide-y divide-[#F2EBE5]">
                      {testimonials.map((t) => (
                        <div key={t.id} className="py-3.5 flex items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-semibold text-[#121215]">{t.name}</span>
                              <span className="text-[#786E68]">
                                {t.event} · {t.city}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[#B88A32]">
                                <Star className="w-3 h-3 fill-[#B88A32]" />
                                {t.rating}
                              </span>
                            </div>
                            <p className="text-xs text-[#574F4B] mt-1">“{t.quote}”</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteTestimonial(t.id)}
                            className="p-1.5 text-[#8C817A] hover:text-[#BE185D] shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 7. STUDIO & PROMO SETTINGS */}
              {section === 'settings' && (
                <motion.div
                  key="adm-settings"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: ROYAL_EASE }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                  <form
                    onSubmit={handleSaveSettings}
                    className="lg:col-span-8 bg-white border border-[#E7DFD8] p-6 space-y-5"
                  >
                    <h2 className="font-serif text-2xl font-semibold text-[#121215]">
                      Storefront Branding, Offers &amp; Concierge Settings
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#121215] mb-1">
                          Brand Name
                        </label>
                        <input
                          type="text"
                          value={settingsForm.brandName}
                          onChange={(e) =>
                            setSettingsForm((s) => ({ ...s, brandName: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#121215] mb-1">
                          Brand Tagline
                        </label>
                        <input
                          type="text"
                          value={settingsForm.tagline}
                          onChange={(e) =>
                            setSettingsForm((s) => ({ ...s, tagline: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                        />
                      </div>
                    </div>

                    {/* Hide Prices / Request for Price Toggle */}
                    <div className="pt-4 border-t border-[#EFE8E2]">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-md bg-[#FAF8F6] border border-[#E7DFD8]">
                        <div>
                          <p className="text-xs font-semibold text-[#121215]">
                            Hide All Customer Prices (Request for Price Mode)
                          </p>
                          <p className="text-[11px] text-[#6B625D] mt-0.5">
                            When enabled, prices are hidden on the customer app and replaced with a
                            “Request for Price” contact form.
                          </p>
                        </div>
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#BE185D] shrink-0 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settingsForm.hidePrices}
                            onChange={(e) => {
                              const next = e.target.checked;
                              setSettingsForm((s) => ({ ...s, hidePrices: next }));
                              updateStudioSettings({ hidePrices: next });
                            }}
                          />
                          <span>{settingsForm.hidePrices ? 'Rates Closed (Hidden)' : 'Rates Visible'}</span>
                        </label>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#EFE8E2] space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#121215]">
                          Promotional Banner &amp; Discount Code
                        </p>
                        <label className="inline-flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={settingsForm.promoEnabled}
                            onChange={(e) =>
                              setSettingsForm((s) => ({ ...s, promoEnabled: e.target.checked }))
                            }
                          />
                          <span>Show Banner on Home</span>
                        </label>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] text-[#6B625D] mb-1">Promo Code</label>
                          <input
                            type="text"
                            value={settingsForm.promoCode}
                            onChange={(e) =>
                              setSettingsForm((s) => ({
                                ...s,
                                promoCode: e.target.value.toUpperCase(),
                              }))
                            }
                            className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md uppercase"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6B625D] mb-1">
                            Discount (%)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={75}
                            value={settingsForm.promoDiscountPercent}
                            onChange={(e) =>
                              setSettingsForm((s) => ({
                                ...s,
                                promoDiscountPercent: Number(e.target.value) || 0,
                              }))
                            }
                            className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6B625D] mb-1">
                            Free Shipping Above (INR)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={settingsForm.freeShippingThreshold}
                            onChange={(e) =>
                              setSettingsForm((s) => ({
                                ...s,
                                freeShippingThreshold: Number(e.target.value) || 0,
                              }))
                            }
                            className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                          />
                        </div>
                      </div>
                      <input
                        type="text"
                        value={settingsForm.promoMessage}
                        onChange={(e) =>
                          setSettingsForm((s) => ({ ...s, promoMessage: e.target.value }))
                        }
                        placeholder="Banner copy after promo code"
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                    </div>

                    <div className="pt-4 border-t border-[#EFE8E2] grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#121215] mb-1">
                          WhatsApp Concierge Number (with country code)
                        </label>
                        <input
                          type="text"
                          value={settingsForm.whatsappPhone}
                          onChange={(e) =>
                            setSettingsForm((s) => ({ ...s, whatsappPhone: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#121215] mb-1">
                          Studio Hours
                        </label>
                        <input
                          type="text"
                          value={settingsForm.studioHours}
                          onChange={(e) =>
                            setSettingsForm((s) => ({ ...s, studioHours: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-[#121215] mb-1">
                          Flagship Studio Address
                        </label>
                        <input
                          type="text"
                          value={settingsForm.studioAddress}
                          onChange={(e) =>
                            setSettingsForm((s) => ({ ...s, studioAddress: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="royal-sheen inline-flex items-center gap-2 px-6 py-2.5 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save Live Store Settings</span>
                    </button>
                  </form>

                  {/* Security & Reset Column */}
                  <div className="lg:col-span-4 space-y-6">
                    <form
                      onSubmit={handleChangePin}
                      className="bg-white border border-[#E7DFD8] p-6 space-y-3.5"
                    >
                      <div className="flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-[#BE185D]" />
                        <h3 className="font-serif text-xl font-semibold text-[#121215]">
                          Change Admin Password
                        </h3>
                      </div>
                      <input
                        type="password"
                        minLength={6}
                        required
                        value={newPinInput}
                        onChange={(e) => setNewPinInput(e.target.value)}
                        placeholder="New Password (min 6 chars)"
                        className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md"
                      />
                      {pinUpdateMsg && (
                        <p className="text-xs text-[#BE185D]">{pinUpdateMsg}</p>
                      )}
                      <button
                        type="submit"
                        className="w-full py-2.5 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                      >
                        Update Admin Password
                      </button>
                    </form>

                    <div className="bg-white border border-[#E7DFD8] p-6 space-y-3">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#B88A32]" />
                        <h3 className="font-serif text-xl font-semibold text-[#121215]">
                          Restore Demo Defaults
                        </h3>
                      </div>
                      <p className="text-xs text-[#6B625D]">
                        Reset catalog items, studio promo settings, and manual slot locks back to
                        default demo values.
                      </p>
                      {!confirmReset ? (
                        <button
                          type="button"
                          onClick={() => setConfirmReset(true)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#9D174D] border border-[#FBCFE8] hover:bg-[#FDF2F8] rounded-md"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Store Defaults</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              resetDemoData();
                              setConfirmReset(false);
                            }}
                            className="px-4 py-2 text-xs font-medium text-white bg-[#9D174D] rounded-md"
                          >
                            Confirm Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="px-3 py-2 text-xs text-[#574F4B] border border-[#DDD4CC] rounded-md"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <EditCatalogItemModal
        target={editingItem}
        onClose={() => setEditingItem(null)}
      />
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Banknote,
  Calendar,
  CheckCircle2,
  Heart,
  History,
  Search,
  ShieldCheck,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  addDaysISO,
  formatDisplayDate,
  formatINR,
  getTomorrowISO,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { LehengaBooking, LehengaCategory, LehengaItem, PaymentMethod } from '../types';
import { LehengaEditorialVisual } from './BrandVisual';
import { CelebrationBurst, ROYAL_EASE } from './MotionPrimitives';

const LEHENGA_CATEGORIES: ('All' | LehengaCategory)[] = [
  'All',
  'Bridal',
  'Engagement',
  'Reception',
  'Haldi & Mehndi',
];

const CASH_PAYMENT_METHOD: PaymentMethod = 'Cash Only (Pay at Studio / Delivery)';

export function LehengaCatalogView() {
  const {
    currentUser,
    lehengas,
    toggleWishlist,
    isWishlisted,
    checkLehengaAvailability,
    bookLehenga,
    userLehengaBookings,
    setActiveTab,
    studioSettings,
    openPriceRequest,
  } = useStore();
  const hidePrices = studioSettings.hidePrices;

  const [categoryFilter, setCategoryFilter] = useState<'All' | LehengaCategory>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeLehenga, setActiveLehenga] = useState<LehengaItem | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  // Detail modal state
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [bookingMode, setBookingMode] = useState<'rent' | 'buy'>('rent');
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [eventDate, setEventDate] = useState(() => getTomorrowISO(5));
  const [rentalDays, setRentalDays] = useState<number>(3);

  const [customerName, setCustomerName] = useState(currentUser?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email ?? '');
  const [address, setAddress] = useState(currentUser?.address ?? '');
  const paymentMethod: PaymentMethod = CASH_PAYMENT_METHOD;
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<LehengaBooking | null>(null);

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.name);
      setCustomerPhone((prev) => prev || currentUser.phone);
      setCustomerEmail((prev) => prev || currentUser.email);
      setAddress((prev) => prev || currentUser.address);
    }
  }, [currentUser]);

  const openLehengaDetail = (item: LehengaItem, initialMode: 'rent' | 'buy' = 'rent') => {
    setActiveLehenga(item);
    setBookingMode(initialMode);
    setActiveSlideIndex(0);
    setSelectedColorIdx(0);
    setSelectedSize(item.sizes.includes('M') ? 'M' : item.sizes[0]);
    setEventDate(getTomorrowISO(5));
    setRentalDays(3);
    setFormError(null);
    setConfirmedBooking(null);
  };

  const filteredLehengas = useMemo(() => {
    return lehengas.filter((item) => {
      const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.embroidery.toLowerCase().includes(q) ||
        item.fabric.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [categoryFilter, searchTerm, lehengas]);

  const liveActiveLehenga = useMemo(() => {
    if (!activeLehenga) return null;
    return lehengas.find((l) => l.id === activeLehenga.id) ?? activeLehenga;
  }, [activeLehenga, lehengas]);

  const upcomingUnavailableDates = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return (liveActiveLehenga?.unavailableDates ?? []).filter((d) => d >= today);
  }, [liveActiveLehenga]);

  const liveAvailability = useMemo(() => {
    if (!liveActiveLehenga || bookingMode !== 'rent' || !eventDate) return null;
    const result = checkLehengaAvailability(liveActiveLehenga.id, eventDate, rentalDays);
    if (result.available) {
      const endISO = addDaysISO(eventDate, rentalDays - 1);
      return {
        available: true,
        message: `Available from ${formatDisplayDate(eventDate)} to ${formatDisplayDate(endISO)} (${rentalDays} days)!`,
      };
    }
    if (result.reason === 'admin_unavailable' && result.conflictRange) {
      const formatted = result.conflictRange
        .split(', ')
        .map((d) => formatDisplayDate(d))
        .join(', ');
      return {
        available: false,
        message: `Unavailable on ${formatted} (marked unavailable by studio). Please pick another date.`,
      };
    }
    return {
      available: false,
      message: `Already booked for ${result.conflictRange}. Please pick another date.`,
    };
  }, [liveActiveLehenga, bookingMode, eventDate, rentalDays, checkLehengaAvailability]);

  const computedTotal = useMemo(() => {
    if (!activeLehenga) return 0;
    if (bookingMode === 'buy') return activeLehenga.purchasePrice;
    const extraDays = Math.max(rentalDays - 3, 0);
    return (
      activeLehenga.rentalPrice +
      extraDays * activeLehenga.extraDayPrice +
      activeLehenga.securityDeposit
    );
  }, [activeLehenga, bookingMode, rentalDays]);

  const handleBookLehenga = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLehenga) return;
    setFormError(null);

    if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter your name and 10-digit mobile number.');
      return;
    }
    if (!address.trim()) {
      setFormError('Please enter your city or delivery address.');
      return;
    }

    const safeEmail = customerEmail.trim().includes('@')
      ? customerEmail.trim()
      : `${customerPhone.replace(/\D/g, '').slice(-10)}@queensmakeover.in`;

    const colorOption = activeLehenga.colors[selectedColorIdx] ?? activeLehenga.colors[0];
    const res = bookLehenga({
      lehengaId: activeLehenga.id,
      mode: bookingMode,
      size: selectedSize,
      colorName: colorOption.name,
      colorHex: colorOption.hex,
      eventDate,
      rentalDays,
      customerName,
      customerPhone,
      customerEmail: safeEmail,
      address,
      paymentMethod,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Could not complete lehenga booking.');
      return;
    }

    setConfirmedBooking(res.booking!);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-16">
      {/* Colorful Gold & Rose Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: ROYAL_EASE }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#FEF3C7] via-[#FFF7ED] to-[#FCE7F3]/75 border border-[#FCD34D]/60 p-6 sm:p-8"
      >
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#B45309] font-semibold">
            Bridal Lehenga Collection
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-bold text-[#3B0A2A]">
            Rent or Buy Royal Lehengas
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#6B4A5B] max-w-2xl">
            Pick your favorite bridal or party lehenga, select your event date, and book in one easy
            screen.
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => setShowHistory((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#3B0A2A] border border-[#F59E0B]/40 bg-white hover:border-[#B45309] rounded-xl whitespace-nowrap self-start md:self-auto shadow-xs"
        >
          <History className="w-4 h-4 text-[#C81E68]" />
          <span>My Lehengas ({userLehengaBookings.length})</span>
        </motion.button>
      </motion.div>

      {/* Animated Booking History Panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: ROYAL_EASE }}
            className="mt-6 bg-white border border-[#E7DFD8] p-6"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE8E2]">
              <h2 className="font-serif text-2xl font-semibold text-[#121215]">
                Your Lehenga Booking History
              </h2>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="text-xs text-[#6B625D] hover:text-[#121215]"
              >
                Hide
              </button>
            </div>
            {userLehengaBookings.length === 0 ? (
              <p className="py-6 text-sm text-[#6B625D]">
                You have not reserved or purchased any lehenga yet. Select a lehenga below to check
                dates and book.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#F0E9E3]">
                {userLehengaBookings.map((b) => (
                  <div
                    key={b.bookingId}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#6B625D]">
                        <span className="font-semibold text-[#121215] tabular-nums">
                          {b.bookingId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#BE185D] font-medium">
                          {b.mode === 'rent' ? `Rental (${b.rentalDays} Days)` : 'Couture Purchase'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{b.status}</span>
                      </div>
                      <p className="font-serif text-lg font-semibold text-[#121215] mt-0.5">
                        {b.lehengaName}
                      </p>
                      <p className="text-xs text-[#574F4B]">
                        Size {b.size} · {b.colorName} · Event {formatDisplayDate(b.eventDate)}
                        {b.mode === 'rent' ? ` – ${formatDisplayDate(b.endDate)}` : ''}
                      </p>
                    </div>
                    <div className="sm:text-right tabular-nums">
                      <p className="font-semibold text-[#121215]">{formatINR(b.totalAmount)}</p>
                      <p className="text-xs text-[#786E68]">{b.paymentMethod}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Colorful Filter & Search Bar */}
      <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="overflow-x-auto no-scrollbar">
          <div className="inline-flex items-center gap-1.5 p-1.5 bg-[#FEF3C7]/70 border border-[#FCD34D]/60 rounded-xl">
            {LEHENGA_CATEGORIES.map((cat) => {
              const isActive = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`relative px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isActive ? 'text-white' : 'text-[#78350F] hover:text-[#451A03]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="lehengaCatPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-gradient-to-r from-[#B45309] to-[#D97706] rounded-lg shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#B45309] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search bridal, silk, gold..."
            className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-[#FCD34D]/80 rounded-xl focus:outline-none focus:border-[#B45309]"
          />
        </div>
      </div>

      {/* Animated Lehenga Grid */}
      <motion.div layout className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        <AnimatePresence mode="popLayout">
          {filteredLehengas.map((lehenga, idx) => {
            const wished = isWishlisted(lehenga.id);
            const primaryColor = lehenga.colors[0];

            return (
              <motion.article
                key={lehenga.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(idx * 0.05, 0.25),
                  ease: ROYAL_EASE,
                }}
                whileHover={{ y: -5 }}
                className="group bg-white rounded-2xl border border-[#FDE68A]/90 hover:border-[#D97706] hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden"
              >
                <div className="relative overflow-hidden">
                  <button
                    type="button"
                    onClick={() => openLehengaDetail(lehenga, 'rent')}
                    className="block w-full text-left"
                  >
                    <LehengaEditorialVisual
                      colorHex={primaryColor.hex}
                      accentHex={primaryColor.accentHex}
                      view="full"
                      name={lehenga.name}
                      imageUrl={lehenga.imageUrl}
                      className="aspect-[3/3.4]"
                    />
                  </button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.8 }}
                    onClick={() => toggleWishlist(lehenga.id, lehenga.name)}
                    aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="absolute top-3.5 right-3.5 w-10 h-10 bg-white/95 border border-[#E7DFD8] flex items-center justify-center rounded-full text-[#121215] hover:text-[#BE185D] transition-colors z-20"
                  >
                    <motion.span
                      key={String(wished)}
                      initial={{ scale: 0.6 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                    >
                      <Heart className={`w-4 h-4 ${wished ? 'fill-[#BE185D] text-[#BE185D]' : ''}`} />
                    </motion.span>
                  </motion.button>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#6B625D]">
                    <span className="text-[#BE185D] font-medium">{lehenga.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lehenga.availabilityStatus}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lehenga.gallery.length} Views</span>
                  </div>

                  <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#121215] leading-snug">
                    {lehenga.name}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#574F4B] leading-relaxed line-clamp-2">
                    {lehenga.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3 text-xs text-[#6B625D]">
                    <div className="flex items-center gap-1.5">
                      <span>Colors:</span>
                      {lehenga.colors.map((c) => (
                        <span
                          key={c.name}
                          title={c.name}
                          className="w-4 h-4 rounded-full border border-black/15 inline-block"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                    <span className="truncate">Sizes: {lehenga.sizes.slice(0, 4).join(', ')}</span>
                  </div>

                  {hidePrices ? (
                    <>
                      <div className="mt-4 pt-3.5 border-t border-[#FEF3C7]">
                        <p className="text-[11px] text-[#7A596B]">Rent &amp; Buy</p>
                        <p className="text-sm font-semibold text-[#B45309] mt-0.5">
                          Price on Request
                        </p>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() =>
                            openPriceRequest({
                              itemType: 'lehenga',
                              itemId: lehenga.id,
                              itemName: lehenga.name,
                              itemCategory: `${lehenga.category} Lehenga`,
                              itemImageUrl: lehenga.imageUrl,
                            })
                          }
                          className="royal-sheen py-2.5 px-3 min-h-[44px] text-xs font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all rounded-xl"
                        >
                          Request Price
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => openLehengaDetail(lehenga, 'rent')}
                          className="py-2.5 px-3 min-h-[44px] text-xs font-semibold text-[#7C2D12] bg-[#FEF3C7] hover:bg-[#FDE68A] transition-colors rounded-xl"
                        >
                          View Details
                        </motion.button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="mt-4 pt-3.5 border-t border-[#FEF3C7] grid grid-cols-2 gap-3 tabular-nums">
                        <div>
                          <p className="text-[11px] text-[#7A596B]">Rent (3 Days)</p>
                          <p className="text-base font-bold text-[#C81E68]">
                            {formatINR(lehenga.rentalPrice)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#7A596B]">Buy Price</p>
                          <p className="text-base font-bold text-[#3B0A2A]">
                            {formatINR(lehenga.purchasePrice)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => openLehengaDetail(lehenga, 'rent')}
                          className="royal-sheen py-2.5 px-3 min-h-[44px] text-xs font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all rounded-xl"
                        >
                          Rent Now
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => openLehengaDetail(lehenga, 'buy')}
                          className="py-2.5 px-3 min-h-[44px] text-xs font-semibold text-[#7C2D12] bg-[#FEF3C7] hover:bg-[#D97706] hover:text-white transition-colors rounded-xl"
                        >
                          Buy Now
                        </motion.button>
                      </div>
                    </>
                  )}
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Animated Contiguous Lehenga Detail & Booking Modal */}
      <AnimatePresence>
        {activeLehenga && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeLehenga.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 14 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className="relative w-full max-w-5xl bg-white border border-[#E7DFD8] max-h-[92vh] overflow-y-auto shadow-2xl"
            >
              <motion.button
                type="button"
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
                onClick={() => setActiveLehenga(null)}
                aria-label="Close lehenga details"
                className="sticky top-4 float-right mr-4 z-20 w-10 h-10 bg-white/95 border border-[#DDD4CC] rounded-full flex items-center justify-center text-[#121215] hover:border-[#121215]"
              >
                <X className="w-5 h-5" />
              </motion.button>

              {confirmedBooking ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: ROYAL_EASE }}
                  className="p-7 sm:p-10"
                >
                  <div className="flex items-start gap-3.5 pb-6 border-b border-[#EFE8E2]">
                    <div className="relative mt-0.5 shrink-0">
                      <motion.div
                        initial={{ scale: 0, rotate: -35 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                      >
                        <CheckCircle2 className="w-8 h-8 text-[#BE185D]" />
                      </motion.div>
                      <div className="absolute left-4 top-4">
                        <CelebrationBurst />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs tracking-[0.18em] uppercase text-[#B88A32] font-medium">
                        {confirmedBooking.mode === 'rent'
                          ? 'Lehenga Rental Reserved'
                          : 'Couture Purchase Confirmed'}
                      </p>
                      <h2 className="mt-1 font-serif text-3xl font-semibold text-[#121215]">
                        Booking ID: <span className="tabular-nums">{confirmedBooking.bookingId}</span>
                      </h2>
                      <p className="mt-1.5 text-sm text-[#574F4B]">
                        {confirmedBooking.lehengaName} ({confirmedBooking.colorName}, Size{' '}
                        {confirmedBooking.size}) has been booked for {confirmedBooking.customerName}.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5 text-sm">
                    <div>
                      <p className="text-xs text-[#786E68]">Event / Rental Dates</p>
                      <p className="font-semibold text-[#121215] mt-0.5 tabular-nums">
                        {formatDisplayDate(confirmedBooking.eventDate)}
                        {confirmedBooking.mode === 'rent'
                          ? ` to ${formatDisplayDate(confirmedBooking.endDate)}`
                          : ' (Made to Measure)'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#786E68]">Total Paid / Payable</p>
                      <p className="font-semibold text-[#121215] mt-0.5 tabular-nums">
                        {formatINR(confirmedBooking.totalAmount)}
                      </p>
                      <p className="text-xs text-[#6B625D]">{confirmedBooking.paymentMethod}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#786E68]">Status</p>
                      <p className="font-semibold text-[#BE185D] mt-0.5">{confirmedBooking.status}</p>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        setActiveLehenga(null);
                        setActiveTab('account');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="royal-sheen px-5 py-2.5 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                    >
                      View in My Bookings
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => setActiveLehenga(null)}
                      className="px-5 py-2.5 text-xs font-medium text-[#121215] border border-[#D8CEC6] rounded-md"
                    >
                      Continue Browsing
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 clear-both -mt-10 lg:mt-0">
                  {/* Left Gallery with Smooth View & Color Crossfade */}
                  <div className="lg:col-span-5 bg-[#FAF8F6] p-6 border-b lg:border-b-0 lg:border-r border-[#EFE8E2]">
                    {(() => {
                      const colorOpt =
                        activeLehenga.colors[selectedColorIdx] ?? activeLehenga.colors[0];
                      const slide =
                        activeLehenga.gallery[activeSlideIndex] ?? activeLehenga.gallery[0];
                      return (
                        <>
                          <div className="overflow-hidden border border-[#E7DFD8]">
                            <AnimatePresence mode="wait">
                              <motion.div
                                key={`${slide.id}-${colorOpt.name}`}
                                initial={{ opacity: 0, scale: 1.03 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.98 }}
                                transition={{ duration: 0.28, ease: ROYAL_EASE }}
                              >
                                <LehengaEditorialVisual
                                  colorHex={colorOpt.hex}
                                  accentHex={colorOpt.accentHex}
                                  view={slide.view}
                                  name={activeLehenga.name}
                                  imageUrl={activeLehenga.imageUrl}
                                  className="aspect-[3/4]"
                                />
                              </motion.div>
                            </AnimatePresence>
                          </div>

                          <div className="mt-4 grid grid-cols-3 gap-2.5">
                            {activeLehenga.gallery.map((g, idx) => (
                              <motion.button
                                key={g.id}
                                type="button"
                                whileHover={{ y: -2 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => setActiveSlideIndex(idx)}
                                className={`border text-left transition-all ${
                                  activeSlideIndex === idx
                                    ? 'border-[#BE185D] ring-1 ring-[#BE185D]'
                                    : 'border-[#E2D9D1] opacity-80 hover:opacity-100'
                                }`}
                              >
                                <LehengaEditorialVisual
                                  colorHex={colorOpt.hex}
                                  accentHex={colorOpt.accentHex}
                                  view={g.view}
                                  name={g.label}
                                  imageUrl={activeLehenga.imageUrl}
                                  className="aspect-[4/4]"
                                />
                                <p className="px-2 py-1 text-[10px] font-medium text-[#121215] bg-white truncate">
                                  {g.label}
                                </p>
                              </motion.button>
                            ))}
                          </div>

                          <div className="mt-5 pt-4 border-t border-[#E7DFD8] space-y-1.5 text-xs text-[#574F4B]">
                            <p>
                              <strong className="text-[#121215]">Fabric:</strong> {activeLehenga.fabric}
                            </p>
                            <p>
                              <strong className="text-[#121215]">Craftsmanship:</strong>{' '}
                              {activeLehenga.embroidery}
                            </p>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  {/* Right Contiguous Purchase / Rental Module */}
                  <div className="lg:col-span-7 p-6 sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#6B625D]">
                          <span className="text-[#BE185D] font-medium">{activeLehenga.category}</span>
                          <span className="mx-1.5">·</span>
                          <span>{activeLehenga.availabilityStatus}</span>
                        </p>
                        <h2 className="mt-1 font-serif text-3xl font-semibold text-[#121215]">
                          {activeLehenga.name}
                        </h2>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => toggleWishlist(activeLehenga.id, activeLehenga.name)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#DDD4CC] rounded-md hover:border-[#BE185D] shrink-0"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isWishlisted(activeLehenga.id)
                              ? 'fill-[#BE185D] text-[#BE185D]'
                              : 'text-[#121215]'
                          }`}
                        />
                        <span>{isWishlisted(activeLehenga.id) ? 'Wishlisted' : 'Wishlist'}</span>
                      </motion.button>
                    </div>

                    <p className="mt-3 text-sm text-[#574F4B] leading-relaxed">
                      {activeLehenga.description}
                    </p>

                    {/* Animated Rent vs Buy Sliding Switch */}
                    <div className="mt-5 grid grid-cols-2 gap-1 p-1 bg-[#F2ECE7] rounded-lg">
                      {(
                        [
                          [
                            'rent',
                            hidePrices
                              ? 'Rent Lehenga'
                              : `Rent Lehenga · ${formatINR(activeLehenga.rentalPrice)}`,
                          ],
                          [
                            'buy',
                            hidePrices
                              ? 'Buy Couture'
                              : `Buy Couture · ${formatINR(activeLehenga.purchasePrice)}`,
                          ],
                        ] as const
                      ).map(([mode, label]) => {
                        const isActive = bookingMode === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setBookingMode(mode)}
                            className={`relative py-2.5 px-3 rounded-md text-xs font-semibold transition-colors ${
                              isActive
                                ? mode === 'rent'
                                  ? 'text-[#BE185D]'
                                  : 'text-[#121215]'
                                : 'text-[#574F4B]'
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="lehengaModeSwitch"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 bg-white rounded-md shadow-xs"
                              />
                            )}
                            <span className="relative z-10">{label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <form onSubmit={handleBookLehenga} className="mt-5 space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#121215] mb-2">
                            Color: {activeLehenga.colors[selectedColorIdx]?.name}
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {activeLehenga.colors.map((c, idx) => (
                              <motion.button
                                key={c.name}
                                type="button"
                                whileTap={{ scale: 0.94 }}
                                onClick={() => setSelectedColorIdx(idx)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs ${
                                  selectedColorIdx === idx
                                    ? 'border-[#BE185D] bg-[#FDF2F8] text-[#121215] font-medium'
                                    : 'border-[#DDD4CC] text-[#574F4B]'
                                }`}
                              >
                                <span
                                  className="w-3.5 h-3.5 rounded-full border border-black/20"
                                  style={{ backgroundColor: c.hex }}
                                />
                                <span>{c.name}</span>
                              </motion.button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#121215] mb-2">
                            Select Size
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {activeLehenga.sizes.map((sz) => (
                              <motion.button
                                key={sz}
                                type="button"
                                whileTap={{ scale: 0.92 }}
                                onClick={() => setSelectedSize(sz)}
                                className={`min-w-[40px] px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                                  selectedSize === sz
                                    ? 'bg-[#121215] border-[#121215] text-white'
                                    : 'bg-white border-[#DDD4CC] text-[#121215] hover:border-[#121215]'
                                }`}
                              >
                                {sz}
                              </motion.button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-[#FAF8F6] border border-[#EAE2DC] space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-[#121215] mb-1">
                              {bookingMode === 'rent'
                                ? 'Event Start Date *'
                                : 'Preferred Delivery / Event Date *'}
                            </label>
                            <div className="relative">
                              <Calendar className="w-4 h-4 text-[#8C817A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="date"
                                required
                                min={getTomorrowISO(1)}
                                value={eventDate}
                                onChange={(e) => setEventDate(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#DDD4CC] rounded-md tabular-nums focus:outline-none focus:border-[#BE185D]"
                              />
                            </div>
                          </div>

                          {bookingMode === 'rent' && (
                            <div>
                              <label className="block text-xs font-semibold text-[#121215] mb-1">
                                Rental Duration
                              </label>
                              <div className="grid grid-cols-3 gap-1.5">
                                {[3, 5, 7].map((days) => (
                                  <motion.button
                                    key={days}
                                    type="button"
                                    whileTap={{ scale: 0.94 }}
                                    onClick={() => setRentalDays(days)}
                                    className={`py-2 text-xs font-medium rounded-md border tabular-nums ${
                                      rentalDays === days
                                        ? 'bg-[#BE185D] border-[#BE185D] text-white'
                                        : 'bg-white border-[#DDD4CC] text-[#121215]'
                                    }`}
                                  >
                                    {days} Days
                                  </motion.button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {bookingMode === 'rent' && !hidePrices && (
                          <p className="text-[11px] text-[#6B4A5B]">
                            Includes refundable deposit of{' '}
                            <strong className="text-[#3B0A2A] tabular-nums">
                              {formatINR(activeLehenga.securityDeposit)}
                            </strong>
                          </p>
                        )}

                        {liveAvailability && (
                          <div
                            className={`flex items-start gap-2 text-xs px-3 py-2 rounded-xl border ${
                              liveAvailability.available
                                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                                : 'bg-[#FCE7F3] border-[#FBCFE8] text-[#9D174D]'
                            }`}
                          >
                            {liveAvailability.available ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                            ) : (
                              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            )}
                            <span>{liveAvailability.message}</span>
                          </div>
                        )}

                        {upcomingUnavailableDates.length > 0 && (
                          <div className="pt-1 text-[11px] text-[#9D174D]">
                            <span className="font-semibold">Unavailable dates: </span>
                            <span className="tabular-nums">
                              {upcomingUnavailableDates
                                .slice(0, 6)
                                .map(formatDisplayDate)
                                .join(' · ')}
                              {upcomingUnavailableDates.length > 6
                                ? ` (+${upcomingUnavailableDates.length - 6} more)`
                                : ''}
                            </span>
                          </div>
                        )}
                      </div>

                      {hidePrices ? (
                        <div className="pt-3 border-t border-[#F3DCE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-[11px] text-[#7A596B]">
                              {bookingMode === 'rent'
                                ? `Rental Inquiry (${rentalDays} days · Size ${selectedSize})`
                                : `Purchase Inquiry (Size ${selectedSize})`}
                            </p>
                            <p className="text-base font-semibold text-[#B45309]">
                              Price on Request
                            </p>
                          </div>
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => {
                              const target = activeLehenga;
                              const colorName =
                                target.colors[selectedColorIdx]?.name ?? target.colors[0]?.name ?? '';
                              setActiveLehenga(null);
                              openPriceRequest({
                                itemType: 'lehenga',
                                itemId: target.id,
                                itemName: `${target.name} (${bookingMode === 'rent' ? `Rent ${rentalDays}d` : 'Buy'}, Size ${selectedSize}${colorName ? `, ${colorName}` : ''})`,
                                itemCategory: `${target.category} Lehenga`,
                                itemImageUrl: target.imageUrl,
                              });
                            }}
                            className="royal-sheen inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-xs font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all rounded-xl whitespace-nowrap"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>Request for Price</span>
                          </motion.button>
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              required
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              placeholder="Your Full Name *"
                              className="px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl focus:outline-none focus:border-[#C81E68]"
                            />
                            <input
                              type="tel"
                              required
                              value={customerPhone}
                              onChange={(e) => setCustomerPhone(e.target.value)}
                              placeholder="10-digit Mobile Number *"
                              className="px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl tabular-nums focus:outline-none focus:border-[#C81E68]"
                            />
                            <input
                              type="email"
                              value={customerEmail}
                              onChange={(e) => setCustomerEmail(e.target.value)}
                              placeholder="Email (Optional)"
                              className="sm:col-span-2 px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl focus:outline-none focus:border-[#C81E68]"
                            />
                          </div>

                          <input
                            type="text"
                            required
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Your City / Delivery Address *"
                            className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl focus:outline-none focus:border-[#C81E68]"
                          />

                          <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3 flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-[#15803D] text-white flex items-center justify-center shrink-0">
                              <Banknote className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#14532D]">
                                Cash Only — Pay at Studio / Delivery
                              </p>
                              <p className="text-[11px] text-[#166534]">
                                No online payment required. Pay in cash at studio fitting or delivery.
                              </p>
                            </div>
                          </div>

                          {formError && (
                            <motion.p
                              role="alert"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1, x: [0, -4, 4, -2, 0] }}
                              className="text-xs text-[#9D174D] bg-[#FDF2F8] border border-[#FBCFE8] px-3 py-2 rounded-md"
                            >
                              {formError}
                            </motion.p>
                          )}

                          <div className="pt-3 border-t border-[#EFE8E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <p className="text-[11px] text-[#786E68]">
                                {bookingMode === 'rent'
                                  ? `Rental (${rentalDays} days) + Refundable Deposit`
                                  : 'Couture Purchase Total (Free Custom Tailoring)'}
                              </p>
                              <motion.p
                                key={computedTotal}
                                initial={{ scale: 1.1, color: '#BE185D' }}
                                animate={{ scale: 1, color: '#121215' }}
                                className="text-xl font-semibold tabular-nums"
                              >
                                {formatINR(computedTotal)}
                              </motion.p>
                            </div>
                            <motion.button
                              type="submit"
                              disabled={
                                bookingMode === 'rent' &&
                                Boolean(liveAvailability && !liveAvailability.available)
                              }
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.96 }}
                              className="royal-sheen inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] disabled:opacity-45 disabled:cursor-not-allowed transition-colors rounded-md whitespace-nowrap"
                            >
                              <ShieldCheck className="w-4 h-4" />
                              <span>
                                {bookingMode === 'rent'
                                  ? 'Book Now (Cash)'
                                  : 'Confirm Order (Cash)'}
                              </span>
                            </motion.button>
                          </div>
                        </>
                      )}
                    </form>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

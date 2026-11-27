import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import {
  formatDisplayDate,
  formatINR,
  getTomorrowISO,
  MAKEUP_CATEGORIES,
  TIME_SLOTS,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { MakeupAppointment, MakeupCategory, PaymentMethod } from '../types';
import { MakeupPackageVisual } from './BrandVisual';
import { CelebrationBurst, ROYAL_EASE } from './MotionPrimitives';

const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI (GPay / PhonePe / Paytm)',
  'Credit / Debit Card',
  'Net Banking',
  'Cash on Delivery / Studio Pay',
];

function getMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push(`${year}-${mm}-${dd}`);
  }
  return cells;
}

export function MakeupBookingView() {
  const {
    currentUser,
    makeupPackages,
    selectedMakeupPackageId,
    setSelectedMakeupPackageId,
    getBookedSlotsForDate,
    bookMakeupAppointment,
    setActiveTab,
    studioSettings,
    openPriceRequest,
  } = useStore();
  const hidePrices = studioSettings.hidePrices;

  const [activeCategory, setActiveCategory] = useState<'All' | MakeupCategory>('All');
  const todayISO = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [selectedDate, setSelectedDate] = useState<string>(() => getTomorrowISO(1));
  const [monthDirection, setMonthDirection] = useState<number>(1);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [customerName, setCustomerName] = useState(currentUser?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email ?? '');
  const [venueType, setVenueType] = useState<'Queens Studio' | 'Client Venue'>('Queens Studio');
  const [address, setAddress] = useState(currentUser?.address ?? '');
  const [notes, setNotes] = useState('');
  const [paymentPlan, setPaymentPlan] = useState<'Full Payment' | '25% Booking Advance'>(
    '25% Booking Advance'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PAYMENT_METHODS[0]);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<MakeupAppointment | null>(null);

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.name);
      setCustomerPhone((prev) => prev || currentUser.phone);
      setCustomerEmail((prev) => prev || currentUser.email);
      setAddress((prev) => prev || currentUser.address);
    }
  }, [currentUser]);

  const selectedPackage = useMemo(
    () =>
      makeupPackages.find((p) => p.id === selectedMakeupPackageId) ?? makeupPackages[0],
    [selectedMakeupPackageId, makeupPackages]
  );

  const filteredPackages = useMemo(() => {
    if (activeCategory === 'All') return makeupPackages;
    return makeupPackages.filter((p) => p.category === activeCategory);
  }, [activeCategory, makeupPackages]);

  const bookedSlots = getBookedSlotsForDate(selectedDate);

  useEffect(() => {
    if (selectedTimeSlot && bookedSlots.includes(selectedTimeSlot)) {
      setSelectedTimeSlot('');
    }
  }, [selectedDate, bookedSlots, selectedTimeSlot]);

  const monthCells = useMemo(
    () => getMonthGrid(calendarMonth.year, calendarMonth.month),
    [calendarMonth]
  );

  const monthKey = `${calendarMonth.year}-${calendarMonth.month}`;
  const monthLabel = new Date(calendarMonth.year, calendarMonth.month, 1).toLocaleDateString(
    'en-IN',
    { month: 'long', year: 'numeric' }
  );

  const shiftMonth = (delta: number) => {
    setMonthDirection(delta);
    setCalendarMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const payableNow =
    paymentPlan === '25% Booking Advance'
      ? Math.round(selectedPackage.price * 0.25)
      : selectedPackage.price;

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedDate) {
      setFormError('Please pick an appointment date from the calendar.');
      return;
    }
    if (!selectedTimeSlot) {
      setFormError('Please select an available time slot.');
      return;
    }
    if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter your full name and a valid 10-digit mobile number.');
      return;
    }
    if (!customerEmail.includes('@')) {
      setFormError('Please enter a valid email address for your booking receipt.');
      return;
    }
    if (venueType === 'Client Venue' && !address.trim()) {
      setFormError('Please enter your venue address for on-location bridal service.');
      return;
    }

    const res = bookMakeupAppointment({
      packageId: selectedPackage.id,
      date: selectedDate,
      timeSlot: selectedTimeSlot,
      customerName,
      customerPhone,
      customerEmail,
      venueType,
      address: venueType === 'Queens Studio' ? 'Queens Makeover Royal Studio' : address,
      notes,
      paymentMethod,
      paymentPlan,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Could not confirm booking.');
      return;
    }

    setConfirmedBooking(res.appointment!);
    setSelectedTimeSlot('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-28 lg:pb-16">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: ROYAL_EASE }}
        className="border-b border-[#E7DFD8] pb-6"
      >
        <p className="text-xs tracking-[0.18em] uppercase text-[#B88A32] font-medium">
          Makeup Appointment Booking
        </p>
        <h1 className="mt-1.5 font-serif text-3xl sm:text-5xl font-semibold text-[#121215]">
          Reserve Your Royal Makeup Session
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#574F4B] max-w-2xl">
          Choose from 8 signature makeup categories, pick your date on the live studio calendar, and
          lock your preferred time slot with instant booking ID confirmation.
        </p>
      </motion.div>

      {/* Celebratory Confirmed Booking Receipt View */}
      <AnimatePresence>
        {confirmedBooking && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="mt-8 bg-white border border-[#B88A32]/70 p-6 sm:p-8 shadow-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#EFE8E2]">
              <div className="flex items-start gap-3.5">
                <div className="relative mt-0.5 shrink-0">
                  <motion.div
                    initial={{ scale: 0, rotate: -35 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.1 }}
                  >
                    <CheckCircle2 className="w-7 h-7 text-[#BE185D]" />
                  </motion.div>
                  <div className="absolute left-3.5 top-3.5">
                    <CelebrationBurst />
                  </div>
                </div>
                <div>
                  <p className="text-xs tracking-[0.18em] uppercase text-[#B88A32] font-medium">
                    Appointment Confirmed &amp; Time Slot Locked
                  </p>
                  <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#121215]">
                    Booking ID: <span className="tabular-nums">{confirmedBooking.bookingId}</span>
                  </h2>
                  <p className="mt-1 text-sm text-[#574F4B]">
                    {confirmedBooking.timeSlot} on {formatDisplayDate(confirmedBooking.date)} is now
                    exclusively reserved for {confirmedBooking.customerName} and automatically blocked
                    to prevent double bookings.
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setConfirmedBooking(null)}
                className="px-4 py-2 text-xs font-medium text-[#121215] border border-[#D8CEC6] hover:border-[#121215] rounded-md whitespace-nowrap self-start"
              >
                Book Another Slot
              </motion.button>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
              <div>
                <p className="text-xs text-[#786E68]">Makeup Package</p>
                <p className="font-semibold text-[#121215] mt-0.5">{confirmedBooking.packageName}</p>
                <p className="text-xs text-[#BE185D]">{confirmedBooking.category}</p>
              </div>
              <div>
                <p className="text-xs text-[#786E68]">Date &amp; Time Slot</p>
                <p className="font-semibold text-[#121215] mt-0.5 tabular-nums">
                  {formatDisplayDate(confirmedBooking.date)} · {confirmedBooking.timeSlot}
                </p>
                <p className="text-xs text-[#6B625D]">{confirmedBooking.venueType}</p>
              </div>
              <div>
                <p className="text-xs text-[#786E68]">Client Details</p>
                <p className="font-semibold text-[#121215] mt-0.5">{confirmedBooking.customerName}</p>
                <p className="text-xs text-[#6B625D] tabular-nums">{confirmedBooking.customerPhone}</p>
              </div>
              <div>
                <p className="text-xs text-[#786E68]">Payment Summary</p>
                <p className="font-semibold text-[#121215] mt-0.5 tabular-nums">
                  Paid {formatINR(confirmedBooking.paidAmount)} / {formatINR(confirmedBooking.price)}
                </p>
                <p className="text-xs text-[#6B625D]">{confirmedBooking.paymentMethod}</p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#EFE8E2] flex flex-wrap gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setActiveTab('account');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="royal-sheen px-5 py-2.5 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] transition-colors rounded-md"
              >
                Track Appointment in My Bookings
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Filter Bar with Sliding layoutId Pill */}
      <div className="mt-7 overflow-x-auto no-scrollbar pb-2">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F2ECE7] rounded-lg">
          {(['All', ...MAKEUP_CATEGORIES] as const).map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#BE185D]' : 'text-[#574F4B] hover:text-[#121215]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="makeupCatPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-white rounded-md shadow-xs"
                  />
                )}
                <span className="relative z-10">
                  {cat === 'All' ? `All Categories (${makeupPackages.length})` : cat}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Package Selection (Left) + Live Calendar & Booking Form (Right) */}
      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Step 1: Packages Catalogue with Layout Transitions */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-[#121215]">
              1. Select Makeup Package
            </h2>
            <span className="text-xs text-[#6B625D] tabular-nums">
              {filteredPackages.length} packages shown
            </span>
          </div>

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredPackages.map((pkg, idx) => {
                const isSelected = selectedPackage.id === pkg.id;
                return (
                  <motion.article
                    key={pkg.id}
                    layout
                    initial={{ opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min(idx * 0.04, 0.25),
                      ease: ROYAL_EASE,
                    }}
                    whileHover={{ y: -5 }}
                    onClick={() => setSelectedMakeupPackageId(pkg.id)}
                    className={`group cursor-pointer bg-white border transition-shadow duration-300 flex flex-col ${
                      isSelected
                        ? 'border-[#BE185D] ring-1 ring-[#BE185D] shadow-md'
                        : 'border-[#E7DFD8] hover:border-[#B88A32] hover:shadow-md'
                    }`}
                  >
                    <MakeupPackageVisual
                      palette={pkg.visualPalette}
                      category={pkg.category}
                      imageUrl={pkg.imageUrl}
                      className="aspect-[16/10]"
                    />
                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#6B625D]">
                        <span className="text-[#BE185D] font-medium">{pkg.category}</span>
                        <span className="tabular-nums inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#B88A32]" />
                          {pkg.duration}
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#121215]">
                        {pkg.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#574F4B]">
                        {pkg.description}
                      </p>

                      <div className="mt-3.5 pt-3 border-t border-[#F2EBE5] flex-1">
                        <p className="text-[11px] font-semibold text-[#121215] mb-1.5">
                          Included Services
                        </p>
                        <ul className="space-y-1 text-xs text-[#574F4B]">
                          {pkg.includedServices.map((srv) => (
                            <li key={srv} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#B88A32] shrink-0 mt-0.5" />
                              <span>{srv}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-[#F0E9E3] flex items-center justify-between gap-2">
                        {hidePrices ? (
                          <>
                            <span className="text-xs font-semibold text-[#B88A32]">
                              Price on Request
                            </span>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.94 }}
                              onClick={(ev) => {
                                ev.stopPropagation();
                                setSelectedMakeupPackageId(pkg.id);
                                openPriceRequest({
                                  itemType: 'makeup',
                                  itemId: pkg.id,
                                  itemName: pkg.name,
                                  itemCategory: pkg.category,
                                  itemImageUrl: pkg.imageUrl,
                                });
                              }}
                              className="px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap bg-[#BE185D] text-white hover:bg-[#9D174D]"
                            >
                              Request for Price
                            </motion.button>
                          </>
                        ) : (
                          <>
                            <span className="text-lg font-semibold text-[#121215] tabular-nums">
                              {formatINR(pkg.price)}
                            </span>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.94 }}
                              onClick={(ev) => {
                                ev.stopPropagation();
                                setSelectedMakeupPackageId(pkg.id);
                              }}
                              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                                isSelected
                                  ? 'bg-[#BE185D] text-white'
                                  : 'bg-[#F5F0EC] text-[#121215] hover:bg-[#121215] hover:text-white'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'Choose Package'}
                            </motion.button>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Steps 2-6: Sticky Calendar, Auto-Blocked Time Slots & Checkout Form */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: ROYAL_EASE }}
          className="lg:col-span-5 lg:sticky lg:top-20 bg-white border border-[#E7DFD8] p-6"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedPackage.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: ROYAL_EASE }}
              className="pb-4 border-b border-[#EFE8E2]"
            >
              <p className="text-xs text-[#B88A32] font-medium uppercase tracking-[0.14em]">
                Selected Package
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-xl font-semibold text-[#121215]">
                  {selectedPackage.name}
                </h3>
                {hidePrices ? (
                  <span className="text-xs font-semibold text-[#B88A32] shrink-0">
                    Price on Request
                  </span>
                ) : (
                  <span className="text-base font-semibold text-[#BE185D] tabular-nums shrink-0">
                    {formatINR(selectedPackage.price)}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6B625D] mt-0.5">
                {selectedPackage.category} · {selectedPackage.duration} · {selectedPackage.venueSupport}
              </p>
            </motion.div>
          </AnimatePresence>

          <form onSubmit={handleConfirmBooking} className="mt-5 space-y-6">
            {/* Step 2: Interactive Animated Month Calendar */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-semibold text-[#121215] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#BE185D]" />
                  <span>2. Select Appointment Date</span>
                </label>
                <div className="flex items-center gap-1">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => shiftMonth(-1)}
                    aria-label="Previous month"
                    className="w-8 h-8 flex items-center justify-center rounded-md border border-[#E7DFD8] hover:border-[#121215]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </motion.button>
                  <span className="text-xs font-medium text-[#121215] min-w-[116px] text-center">
                    {monthLabel}
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => shiftMonth(1)}
                    aria-label="Next month"
                    className="w-8 h-8 flex items-center justify-center rounded-md border border-[#E7DFD8] hover:border-[#121215]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#786E68] mb-1.5">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                  <span key={day} className="py-1">
                    {day}
                  </span>
                ))}
              </div>

              <div className="overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={monthKey}
                    initial={{ opacity: 0, x: monthDirection * 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: monthDirection * -24 }}
                    transition={{ duration: 0.24, ease: ROYAL_EASE }}
                    className="grid grid-cols-7 gap-1"
                  >
                    {monthCells.map((dateStr, idx) => {
                      if (!dateStr) return <div key={`empty-${idx}`} />;
                      const isPast = dateStr < todayISO;
                      const isSelected = dateStr === selectedDate;
                      const dayBookedCount = getBookedSlotsForDate(dateStr).length;
                      const isFull = dayBookedCount >= TIME_SLOTS.length;
                      const dayNum = Number(dateStr.split('-')[2]);

                      return (
                        <motion.button
                          key={dateStr}
                          type="button"
                          disabled={isPast || isFull}
                          whileHover={isPast || isFull ? undefined : { scale: 1.07 }}
                          whileTap={isPast || isFull ? undefined : { scale: 0.92 }}
                          onClick={() => setSelectedDate(dateStr)}
                          className={`h-10 rounded-md text-xs font-medium tabular-nums flex flex-col items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-[#BE185D] text-white shadow-xs'
                              : isPast || isFull
                              ? 'text-[#C2B8B2] bg-[#FAF8F6] cursor-not-allowed'
                              : 'text-[#121215] hover:bg-[#FDF2F8] border border-transparent hover:border-[#BE185D]/30'
                          }`}
                        >
                          <span>{dayNum}</span>
                          {!isPast && dayBookedCount > 0 && !isSelected && (
                            <span className="text-[9px] leading-none text-[#B88A32]">
                              {TIME_SLOTS.length - dayBookedCount} left
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Step 3: Live Available Time Slots with Staggered Date Refresh */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-semibold text-[#121215] flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#BE185D]" />
                  <span>3. Select Time Slot ({formatDisplayDate(selectedDate)})</span>
                </label>
                <span className="text-[11px] text-[#6B625D] tabular-nums">
                  {TIME_SLOTS.length - bookedSlots.length} of {TIME_SLOTS.length} open
                </span>
              </div>

              <motion.div
                key={selectedDate}
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.04 } },
                }}
                className="grid grid-cols-2 sm:grid-cols-3 gap-2"
              >
                {TIME_SLOTS.map((slot) => {
                  const isBooked = bookedSlots.includes(slot);
                  const isPicked = selectedTimeSlot === slot;
                  return (
                    <motion.button
                      key={slot}
                      type="button"
                      disabled={isBooked}
                      variants={{
                        hidden: { opacity: 0, y: 8 },
                        visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: ROYAL_EASE } },
                      }}
                      whileHover={isBooked ? undefined : { scale: 1.03 }}
                      whileTap={isBooked ? undefined : { scale: 0.94 }}
                      onClick={() => setSelectedTimeSlot(slot)}
                      className={`py-2.5 px-2 rounded-md border text-xs font-medium tabular-nums transition-colors flex flex-col items-center justify-center min-h-[46px] ${
                        isBooked
                          ? 'bg-[#F5F1EE] border-[#E5DDD6] text-[#9E948E] cursor-not-allowed'
                          : isPicked
                          ? 'bg-[#121215] border-[#121215] text-white shadow-xs'
                          : 'bg-white border-[#DFD6CE] text-[#121215] hover:border-[#BE185D]'
                      }`}
                    >
                      <span className={isBooked ? 'line-through' : ''}>{slot}</span>
                      {isBooked && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-[#9D174D] mt-0.5">
                          <Lock className="w-2.5 h-2.5" />
                          Booked
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </motion.div>
            </div>

            {/* Step 4: Customer Details */}
            <div className="space-y-3 pt-2 border-t border-[#EFE8E2]">
              <p className="text-xs font-semibold text-[#121215]">4. Customer Details</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#6B625D] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ananya Deshmukh"
                    className="w-full px-3 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#6B625D] mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full px-3 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#6B625D] mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#6B625D] mb-1">Service Location</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Queens Studio', 'Client Venue'] as const).map((loc) => (
                    <motion.button
                      key={loc}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setVenueType(loc)}
                      className={`py-2 px-3 text-xs font-medium rounded-md border flex items-center justify-center gap-1.5 transition-colors ${
                        venueType === loc
                          ? 'bg-[#FDF2F8] border-[#BE185D] text-[#BE185D]'
                          : 'bg-white border-[#DDD4CC] text-[#4F4743]'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{loc}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {venueType === 'Client Venue' && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: ROYAL_EASE }}
                  >
                    <label className="block text-[11px] text-[#6B625D] mb-1">Venue Address *</label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Hotel / Banquet / Residence address"
                      className="w-full px-3 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block text-[11px] text-[#6B625D] mb-1">
                  Skin Tone / Look Preferences (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Soft rose eyes, sensitive skin, floral bun"
                  className="w-full px-3 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                />
              </div>
            </div>

            {/* Step 5 & 6: Payment Selection or Request for Price */}
            {hidePrices ? (
              <div className="pt-3 border-t border-[#EFE8E2] space-y-3">
                <p className="text-xs text-[#574F4B]">
                  Share your preferred package &amp; date — our studio admin will contact you directly with custom bridal pricing.
                </p>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    openPriceRequest({
                      itemType: 'makeup',
                      itemId: selectedPackage.id,
                      itemName: `${selectedPackage.name}${selectedDate ? ` (${formatDisplayDate(selectedDate)}${selectedTimeSlot ? `, ${selectedTimeSlot}` : ''})` : ''}`,
                      itemCategory: selectedPackage.category,
                      itemImageUrl: selectedPackage.imageUrl,
                    })
                  }
                  className="royal-sheen w-full py-3.5 px-5 text-sm font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors rounded-md flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Request for Price &amp; Consultation</span>
                </motion.button>
              </div>
            ) : (
              <>
                <div className="space-y-3 pt-2 border-t border-[#EFE8E2]">
                  <p className="text-xs font-semibold text-[#121215]">5. Payment Option</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['25% Booking Advance', 'Full Payment'] as const).map((plan) => (
                      <motion.button
                        key={plan}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setPaymentPlan(plan)}
                        className={`py-2 px-2.5 text-xs font-medium rounded-md border transition-colors ${
                          paymentPlan === plan
                            ? 'bg-[#121215] border-[#121215] text-white'
                            : 'bg-white border-[#DDD4CC] text-[#4F4743]'
                        }`}
                      >
                        {plan}
                      </motion.button>
                    ))}
                  </div>

                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    aria-label="Payment method"
                    className="w-full px-3 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>

                {formError && (
                  <motion.p
                    role="alert"
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: [0, -4, 4, -2, 0] }}
                    transition={{ duration: 0.35 }}
                    className="text-xs font-medium text-[#9D174D] bg-[#FDF2F8] border border-[#FBCFE8] px-3.5 py-2.5 rounded-md"
                  >
                    {formError}
                  </motion.p>
                )}

                <div className="pt-2 border-t border-[#EFE8E2]">
                  <div className="flex items-center justify-between text-sm mb-3">
                    <span className="text-[#574F4B]">Payable Now ({paymentPlan})</span>
                    <motion.span
                      key={payableNow}
                      initial={{ scale: 1.12, color: '#BE185D' }}
                      animate={{ scale: 1, color: '#121215' }}
                      transition={{ duration: 0.25 }}
                      className="text-lg font-semibold tabular-nums"
                    >
                      {formatINR(payableNow)}
                    </motion.span>
                  </div>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.97 }}
                    className="royal-sheen w-full py-3.5 px-5 text-sm font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors rounded-md flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Confirm Appointment &amp; Lock Slot</span>
                  </motion.button>
                </div>
              </>
            )}
          </form>
        </motion.div>
      </div>
    </div>
  );
}

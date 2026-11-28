import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  formatDisplayDate,
  formatINR,
  getTomorrowISO,
  MAKEUP_CATEGORIES,
  TIME_SLOTS,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { MakeupAppointment, MakeupCategory, MakeupPackage, PaymentMethod } from '../types';
import { MakeupPackageVisual } from './BrandVisual';
import { CelebrationBurst, ROYAL_EASE } from './MotionPrimitives';

const CASH_PAYMENT_METHOD: PaymentMethod = 'Cash Only (Pay at Studio / Delivery)';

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
    setSelectedMakeupPackageId,
    getBookedSlotsForDate,
    bookMakeupAppointment,
    setActiveTab,
    studioSettings,
    openPriceRequest,
  } = useStore();
  const hidePrices = studioSettings.hidePrices;

  const [activeCategory, setActiveCategory] = useState<'All' | MakeupCategory>('All');
  const [bookingPkg, setBookingPkg] = useState<MakeupPackage | null>(null);
  const [step, setStep] = useState<1 | 2>(1);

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
  const paymentPlan: 'Full Payment' = 'Full Payment';
  const paymentMethod: PaymentMethod = CASH_PAYMENT_METHOD;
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

  const openBookingSheet = (pkg: MakeupPackage) => {
    setSelectedMakeupPackageId(pkg.id);
    setBookingPkg(pkg);
    setStep(1);
    setFormError(null);
  };

  const handleNextStep = () => {
    setFormError(null);
    if (!selectedDate) {
      setFormError('Please select a date first.');
      return;
    }
    if (!selectedTimeSlot) {
      setFormError('Please pick an open time slot.');
      return;
    }
    setStep(2);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingPkg) return;
    setFormError(null);

    if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter your name and 10-digit mobile number.');
      return;
    }
    if (venueType === 'Client Venue' && !address.trim()) {
      setFormError('Please enter your venue address.');
      return;
    }

    const safeEmail = customerEmail.trim().includes('@')
      ? customerEmail.trim()
      : `${customerPhone.replace(/\D/g, '').slice(-10)}@queensmakeover.in`;

    const res = bookMakeupAppointment({
      packageId: bookingPkg.id,
      date: selectedDate,
      timeSlot: selectedTimeSlot,
      customerName,
      customerPhone,
      customerEmail: safeEmail,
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
    setBookingPkg(null);
    setSelectedTimeSlot('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const payableNow = bookingPkg ? bookingPkg.price : 0;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-16">
      {/* Vibrant Rose-Blush Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: ROYAL_EASE }}
        className="rounded-2xl bg-gradient-to-r from-[#FCE7F3] via-[#FFF1F6] to-[#FEF3C7]/60 border border-[#F9A8D4]/60 p-6 sm:p-8"
      >
        <p className="text-xs tracking-[0.16em] uppercase text-[#BE185D] font-semibold">
          Step-by-Step Makeup Booking
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-bold text-[#3B0A2A]">
          Choose Your Makeup Look
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5C3D4E] max-w-2xl">
          Tap any package below to pick your date &amp; time and lock your slot in seconds.
        </p>
      </motion.div>

      {/* Confirmed Booking Receipt */}
      <AnimatePresence>
        {confirmedBooking && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="mt-6 bg-white rounded-2xl border-2 border-[#16A34A]/40 p-6 sm:p-7 shadow-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#F3DCE6]">
              <div className="flex items-start gap-3.5">
                <div className="relative mt-0.5 shrink-0">
                  <CheckCircle2 className="w-8 h-8 text-[#16A34A]" />
                  <div className="absolute left-4 top-4">
                    <CelebrationBurst />
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#15803D] font-semibold">
                    Booking Confirmed
                  </p>
                  <h2 className="mt-0.5 font-serif text-2xl sm:text-3xl font-bold text-[#3B0A2A]">
                    ID: <span className="tabular-nums">{confirmedBooking.bookingId}</span>
                  </h2>
                  <p className="mt-1 text-sm text-[#5C3D4E]">
                    {confirmedBooking.packageName} on{' '}
                    <strong>{formatDisplayDate(confirmedBooking.date)}</strong> at{' '}
                    <strong>{confirmedBooking.timeSlot}</strong> is reserved for{' '}
                    {confirmedBooking.customerName}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="px-4 py-2 min-h-[40px] text-xs font-semibold text-[#5C3D4E] border border-[#E5CAD7] hover:border-[#BE185D] rounded-xl self-start whitespace-nowrap"
              >
                Dismiss
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[#3B0A2A] tabular-nums">
                Cash Payable: {formatINR(confirmedBooking.price)} ({confirmedBooking.paymentMethod})
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('account');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="royal-sheen px-5 py-2.5 min-h-[42px] text-xs font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] rounded-xl"
              >
                View in My Orders
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean Category Filter Strip */}
      <div className="mt-6 overflow-x-auto no-scrollbar pb-2">
        <div className="inline-flex items-center gap-1.5 p-1.5 bg-[#FCE7F3]/60 border border-[#F3DCE6] rounded-xl">
          {(['All', ...MAKEUP_CATEGORIES] as const).map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-white' : 'text-[#5C3D4E] hover:text-[#3B0A2A]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="makeupCatPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-gradient-to-r from-[#BE185D] to-[#DB2777] rounded-lg shadow-xs"
                  />
                )}
                <span className="relative z-10">
                  {cat === 'All' ? `All (${makeupPackages.length})` : cat}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Full-Width Package Grid */}
      <motion.div
        layout
        className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredPackages.map((pkg, idx) => (
            <motion.article
              key={pkg.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.2), ease: ROYAL_EASE }}
              whileHover={{ y: -5 }}
              className="group bg-white rounded-2xl border border-[#F3DCE6] hover:border-[#DB2777]/70 hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden"
            >
              <MakeupPackageVisual
                palette={pkg.visualPalette}
                category={pkg.category}
                imageUrl={pkg.imageUrl}
                className="aspect-[16/10]"
              />
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 text-xs text-[#6B4A5B]">
                  <span className="text-[#C81E68] font-semibold">{pkg.category}</span>
                  <span className="tabular-nums inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                    {pkg.duration}
                  </span>
                </div>

                <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#3B0A2A]">
                  {pkg.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C3D4E] line-clamp-2">
                  {pkg.description}
                </p>

                <ul className="mt-3.5 pt-3 border-t border-[#F7E8EF] space-y-1 text-xs text-[#5C3D4E] flex-1">
                  {pkg.includedServices.slice(0, 4).map((srv) => (
                    <li key={srv} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#047857] shrink-0 mt-0.5" />
                      <span>{srv}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 pt-3.5 border-t border-[#F7E8EF] flex items-center justify-between gap-3">
                  {hidePrices ? (
                    <>
                      <span className="text-xs font-semibold text-[#B45309]">Price on Request</span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() =>
                          openPriceRequest({
                            itemType: 'makeup',
                            itemId: pkg.id,
                            itemName: pkg.name,
                            itemCategory: pkg.category,
                            itemImageUrl: pkg.imageUrl,
                          })
                        }
                        className="royal-sheen px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-xl text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] whitespace-nowrap"
                      >
                        Request for Price
                      </motion.button>
                    </>
                  ) : (
                    <>
                      <div>
                        <p className="text-[11px] text-[#7A596B]">Starting at</p>
                        <span className="text-lg font-bold text-[#3B0A2A] tabular-nums">
                          {formatINR(pkg.price)}
                        </span>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openBookingSheet(pkg)}
                        className="royal-sheen px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-xl text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] shadow-sm whitespace-nowrap"
                      >
                        Book This Look
                      </motion.button>
                    </>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Easy 2-Step Booking Modal (Zero Scrolling Needed!) */}
      <AnimatePresence>
        {bookingPkg && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Book ${bookingPkg.name}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBookingPkg(null)}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#F3DCE6] max-h-[92vh] overflow-y-auto"
            >
              {/* Colorful Modal Header */}
              <div className="bg-gradient-to-r from-[#4C0D36] via-[#831843] to-[#BE185D] text-white px-6 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#FDE68A] font-semibold">
                    Step {step} of 2 · {step === 1 ? 'Pick Date & Time' : 'Your Details'}
                  </p>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold truncate">
                    {bookingPkg.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingPkg(null)}
                  aria-label="Close booking dialog"
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Clean Step Progress Bar */}
              <div className="grid grid-cols-2 bg-[#FFF5F9] border-b border-[#F3DCE6] text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className={`py-2.5 text-center border-b-2 transition-colors ${
                    step === 1
                      ? 'border-[#C81E68] text-[#C81E68]'
                      : 'border-transparent text-[#7A596B]'
                  }`}
                >
                  1. Date &amp; Time
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className={`py-2.5 text-center border-b-2 transition-colors ${
                    step === 2
                      ? 'border-[#C81E68] text-[#C81E68]'
                      : 'border-transparent text-[#7A596B]'
                  }`}
                >
                  2. Details &amp; Confirm
                </button>
              </div>

              <div className="p-5 sm:p-6">
                {step === 1 ? (
                  <div className="space-y-5">
                    {/* Calendar */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-[#3B0A2A] flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-[#C81E68]" />
                          <span>Choose Date</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => shiftMonth(-1)}
                            aria-label="Previous month"
                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#F3DCE6] hover:border-[#C81E68]"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-xs font-semibold text-[#3B0A2A] min-w-[116px] text-center">
                            {monthLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => shiftMonth(1)}
                            aria-label="Next month"
                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#F3DCE6] hover:border-[#C81E68]"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#7A596B] mb-1">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                          <span key={day} className="py-1">
                            {day}
                          </span>
                        ))}
                      </div>

                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={monthKey}
                          initial={{ opacity: 0, x: monthDirection * 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: monthDirection * -20 }}
                          transition={{ duration: 0.2, ease: ROYAL_EASE }}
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
                              <button
                                key={dateStr}
                                type="button"
                                disabled={isPast || isFull}
                                onClick={() => setSelectedDate(dateStr)}
                                className={`h-10 rounded-xl text-xs font-semibold tabular-nums flex flex-col items-center justify-center transition-colors ${
                                  isSelected
                                    ? 'bg-gradient-to-br from-[#BE185D] to-[#DB2777] text-white shadow-sm'
                                    : isPast || isFull
                                      ? 'text-[#D0BCC7] bg-[#FDF8FA] cursor-not-allowed'
                                      : 'text-[#3B0A2A] hover:bg-[#FCE7F3]'
                                }`}
                              >
                                <span>{dayNum}</span>
                              </button>
                            );
                          })}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* Time Slots */}
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="text-xs font-bold text-[#3B0A2A] flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#C81E68]" />
                          <span>Pick Time ({formatDisplayDate(selectedDate)})</span>
                        </span>
                        <span className="text-[11px] font-semibold text-[#047857] tabular-nums">
                          {TIME_SLOTS.length - bookedSlots.length} open
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {TIME_SLOTS.map((slot) => {
                          const isBooked = bookedSlots.includes(slot);
                          const isPicked = selectedTimeSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isBooked}
                              onClick={() => {
                                setSelectedTimeSlot(slot);
                                setFormError(null);
                              }}
                              className={`py-2.5 px-2 rounded-xl border text-xs font-semibold tabular-nums transition-all flex flex-col items-center justify-center min-h-[48px] ${
                                isBooked
                                  ? 'bg-[#FAF3F6] border-[#F0DCE5] text-[#B39AA7] cursor-not-allowed'
                                  : isPicked
                                    ? 'bg-gradient-to-r from-[#BE185D] to-[#DB2777] border-[#BE185D] text-white shadow-sm'
                                    : 'bg-white border-[#D1FAE5] text-[#3B0A2A] hover:border-[#BE185D] hover:bg-[#FFF5F9]'
                              }`}
                            >
                              <span className={isBooked ? 'line-through' : ''}>{slot}</span>
                              {isBooked && (
                                <span className="inline-flex items-center gap-1 text-[10px] text-[#9D174D] mt-0.5">
                                  <Lock className="w-2.5 h-2.5" />
                                  Booked
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {formError && (
                      <p className="text-xs font-medium text-[#9D174D] bg-[#FCE7F3] px-3.5 py-2 rounded-xl">
                        {formError}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="royal-sheen w-full py-3.5 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] rounded-xl flex items-center justify-center gap-2 shadow-md"
                    >
                      <span>Next: Enter Your Name &amp; Phone</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleConfirmBooking} className="space-y-4">
                    {/* Selected Summary Strip */}
                    <div className="p-3.5 rounded-xl bg-[#FFF5F9] border border-[#F3DCE6] flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-bold text-[#3B0A2A]">
                          {formatDisplayDate(selectedDate)} · {selectedTimeSlot}
                        </p>
                        <p className="text-[#6B4A5B] mt-0.5">
                          Total: {formatINR(bookingPkg.price)} ({bookingPkg.duration})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-[#C81E68] font-semibold hover:underline shrink-0"
                      >
                        Change
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#3B0A2A] mb-1">
                          Your Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="e.g. Priya Sharma"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl focus:outline-none focus:border-[#C81E68]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3B0A2A] mb-1">
                          Mobile / WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="10-digit number"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl tabular-nums focus:outline-none focus:border-[#C81E68]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#3B0A2A] mb-1">
                        Where do you want the makeup?
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {(['Queens Studio', 'Client Venue'] as const).map((loc) => (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => setVenueType(loc)}
                            className={`py-2.5 px-3 min-h-[44px] text-xs font-semibold rounded-xl border flex items-center justify-center gap-1.5 transition-colors ${
                              venueType === loc
                                ? 'bg-[#FCE7F3] border-[#C81E68] text-[#9D174D]'
                                : 'bg-white border-[#E5CAD7] text-[#5C3D4E]'
                            }`}
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{loc === 'Queens Studio' ? 'At Studio' : 'At My Venue'}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {venueType === 'Client Venue' && (
                      <div>
                        <label className="block text-xs font-semibold text-[#3B0A2A] mb-1">
                          Venue Address *
                        </label>
                        <input
                          type="text"
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Hotel / Banquet / Home address"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl focus:outline-none focus:border-[#C81E68]"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-[#3B0A2A] mb-1">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="Optional for booking confirmation"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl focus:outline-none focus:border-[#C81E68]"
                      />
                    </div>

                    <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3.5 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#15803D] text-white flex items-center justify-center shrink-0">
                        <Banknote className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#14532D]">
                          Cash Only — Pay at Studio / Venue
                        </p>
                        <p className="text-[11px] text-[#166534]">
                          No online payment needed. Pay {formatINR(payableNow)} in cash directly at
                          your appointment.
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#3B0A2A] mb-1">
                        Any Note / Look Preference (Optional)
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. Soft glam, floral bun..."
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl focus:outline-none focus:border-[#C81E68]"
                      />
                    </div>

                    {formError && (
                      <p className="text-xs font-medium text-[#9D174D] bg-[#FCE7F3] px-3.5 py-2 rounded-xl">
                        {formError}
                      </p>
                    )}

                    <div className="pt-3 border-t border-[#F3DCE6] flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="px-4 py-3 min-h-[48px] text-xs font-semibold text-[#5C3D4E] border border-[#E5CAD7] rounded-xl inline-flex items-center gap-1"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        className="royal-sheen flex-1 py-3 px-5 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] rounded-xl inline-flex items-center justify-center gap-2 shadow-md"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Confirm Cash Booking ({formatINR(payableNow)})</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

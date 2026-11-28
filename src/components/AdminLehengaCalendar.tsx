import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatDisplayDate, getTomorrowISO } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { LehengaBooking } from '../types';
import { ROYAL_EASE } from './MotionPrimitives';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toISODate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function getTodayISO(): string {
  const now = new Date();
  return toISODate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function AdminLehengaCalendar() {
  const {
    lehengas,
    lehengaBookings,
    toggleLehengaUnavailableDate,
    setLehengaUnavailableRange,
    clearLehengaUnavailableDates,
  } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLehengaId, setSelectedLehengaId] = useState<string>(
    () => lehengas[0]?.id ?? ''
  );

  // Current calendar month view
  const todayISO = useMemo(() => getTodayISO(), []);
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());

  // Range block inputs
  const [rangeStart, setRangeStart] = useState(() => getTomorrowISO(1));
  const [rangeEnd, setRangeEnd] = useState(() => getTomorrowISO(3));
  const [focusedDateISO, setFocusedDateISO] = useState<string | null>(null);

  useEffect(() => {
    if (!lehengas.some((l) => l.id === selectedLehengaId) && lehengas.length > 0) {
      setSelectedLehengaId(lehengas[0].id);
    }
  }, [lehengas, selectedLehengaId]);

  const selectedLehenga = useMemo(
    () => lehengas.find((l) => l.id === selectedLehengaId) ?? lehengas[0] ?? null,
    [lehengas, selectedLehengaId]
  );

  const filteredLehengas = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return lehengas;
    return lehengas.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.fabric.toLowerCase().includes(q)
    );
  }, [lehengas, searchTerm]);

  // Active customer rental bookings for the selected lehenga
  const bookingsForSelected = useMemo(() => {
    if (!selectedLehenga) return [];
    return lehengaBookings.filter(
      (b) =>
        b.lehengaId === selectedLehenga.id &&
        b.mode === 'rent' &&
        b.status !== 'Returned'
    );
  }, [lehengaBookings, selectedLehenga]);

  // Map dateISO -> customer bookings overlapping that day
  const bookedMap = useMemo(() => {
    const map = new Map<string, LehengaBooking[]>();
    for (const b of bookingsForSelected) {
      if (!b.eventDate || !b.endDate) continue;
      let cursor = new Date(`${b.eventDate}T00:00:00`);
      const end = new Date(`${b.endDate}T00:00:00`);
      for (let guard = 0; guard < 45 && cursor <= end; guard++) {
        const key = toISODate(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
        const list = map.get(key) ?? [];
        list.push(b);
        map.set(key, list);
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    return map;
  }, [bookingsForSelected]);

  const unavailableSet = useMemo(
    () => new Set(selectedLehenga?.unavailableDates ?? []),
    [selectedLehenga]
  );

  const monthPrefix = `${viewYear}-${pad2(viewMonth + 1)}`;

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(toISODate(viewYear, viewMonth, day));
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const blockedInCurrentMonth = useMemo(() => {
    return (selectedLehenga?.unavailableDates ?? []).filter((d) =>
      d.startsWith(monthPrefix)
    );
  }, [selectedLehenga, monthPrefix]);

  const upcomingBlockedDates = useMemo(() => {
    return (selectedLehenga?.unavailableDates ?? []).filter((d) => d >= todayISO);
  }, [selectedLehenga, todayISO]);

  const focusedDateBookings = useMemo(() => {
    if (!focusedDateISO) return [];
    return bookedMap.get(focusedDateISO) ?? [];
  }, [bookedMap, focusedDateISO]);

  // Summary of all lehengas with any unavailable dates
  const lehengasWithBlocks = useMemo(() => {
    return lehengas
      .map((l) => ({
        lehenga: l,
        dates: (l.unavailableDates ?? []).filter((d) => d >= todayISO),
      }))
      .filter((entry) => entry.dates.length > 0);
  }, [lehengas, todayISO]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
  };

  if (lehengas.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-[#E7DFD8] p-8 text-center">
        <p className="font-serif text-2xl font-semibold text-[#121215]">
          No lehengas in catalog yet
        </p>
        <p className="mt-1 text-xs text-[#6B625D]">
          Add a lehenga in the Lehengas &amp; Rentals section first to manage its calendar.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      key="adm-lehenga-calendar"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: ROYAL_EASE }}
      className="space-y-6"
    >
      {/* Header Strip */}
      <div className="bg-white rounded-xl border border-[#E7DFD8] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#BE185D]">
            <CalendarDays className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
              Lehenga Booking Calendar
            </span>
          </div>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#121215]">
            Set Unavailable Dates by Lehenga
          </h1>
          <p className="mt-1 text-xs text-[#6B625D] max-w-2xl">
            Pick any lehenga from the list and tap dates on the calendar to mark them Unavailable or
            Available. Customers immediately see blocked dates as unavailable.
          </p>
        </div>
        <div className="text-xs bg-[#FDF2F8] border border-[#FBCFE8] text-[#9D174D] px-3.5 py-2 rounded-lg tabular-nums self-start sm:self-auto">
          <span className="font-semibold">{lehengasWithBlocks.length}</span> lehenga(s) have
          scheduled unavailable dates
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Lehenga Selector */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E7DFD8] overflow-hidden">
          <div className="p-4 border-b border-[#EFE8E2] space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B625D]">
              1. Select Lehenga ({filteredLehengas.length})
            </p>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8C817A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search lehenga..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg focus:outline-none focus:border-[#BE185D]"
              />
            </div>
          </div>

          <div className="max-h-[460px] overflow-y-auto divide-y divide-[#F2EBE5]">
            {filteredLehengas.map((item) => {
              const isSelected = selectedLehenga?.id === item.id;
              const blockedCount = (item.unavailableDates ?? []).filter(
                (d) => d >= todayISO
              ).length;
              const activeBookingsCount = lehengaBookings.filter(
                (b) => b.lehengaId === item.id && b.mode === 'rent' && b.status !== 'Returned'
              ).length;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedLehengaId(item.id);
                    setFocusedDateISO(null);
                  }}
                  className={`w-full p-3.5 text-left flex items-center gap-3 transition-colors ${
                    isSelected
                      ? 'bg-[#FDF2F8] ring-1 ring-inset ring-[#F9A8D4]'
                      : 'hover:bg-[#FAF8F6]'
                  }`}
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-cover border border-[#E7DFD8] shrink-0"
                    />
                  ) : (
                    <div
                      className="w-11 h-11 rounded-lg border border-black/10 flex items-center justify-center shrink-0"
                      style={{ backgroundColor: item.colors[0]?.hex ?? '#BE185D' }}
                    >
                      <ImageIcon className="w-4 h-4 text-white/80" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-semibold truncate ${
                        isSelected ? 'text-[#9D174D]' : 'text-[#121215]'
                      }`}
                    >
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#786E68] truncate">
                      {item.category}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[10px] tabular-nums">
                      <span
                        className={
                          blockedCount > 0
                            ? 'text-[#BE185D] font-semibold'
                            : 'text-[#8C817A]'
                        }
                      >
                        {blockedCount} unavailable
                      </span>
                      {activeBookingsCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B45309] font-semibold">
                            {activeBookingsCount} booked
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Interactive Calendar & Range Controls */}
        {selectedLehenga && (
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white rounded-xl border border-[#E7DFD8] p-5 sm:p-6">
              {/* Selected Lehenga Info & Month Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFE8E2]">
                <div className="flex items-center gap-3 min-w-0">
                  {selectedLehenga.imageUrl ? (
                    <img
                      src={selectedLehenga.imageUrl}
                      alt={selectedLehenga.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-lg object-cover border border-[#E7DFD8] shrink-0"
                    />
                  ) : (
                    <div
                      className="w-12 h-12 rounded-lg border border-black/10 shrink-0"
                      style={{
                        backgroundColor: selectedLehenga.colors[0]?.hex ?? '#BE185D',
                      }}
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[#BE185D] font-semibold">
                      2. Tap Dates to Block / Unblock
                    </p>
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#121215] truncate">
                      {selectedLehenga.name}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    aria-label="Previous month"
                    className="w-9 h-9 rounded-lg border border-[#DDD4CC] hover:border-[#BE185D] flex items-center justify-center text-[#121215]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-[140px] text-center text-sm font-semibold text-[#121215] tabular-nums">
                    {MONTH_NAMES[viewMonth]} {viewYear}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    aria-label="Next month"
                    className="w-9 h-9 rounded-lg border border-[#DDD4CC] hover:border-[#BE185D] flex items-center justify-center text-[#121215]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleGoToday}
                    className="ml-1 px-3 h-9 text-xs font-medium text-[#574F4B] border border-[#DDD4CC] hover:border-[#BE185D] hover:text-[#BE185D] rounded-lg"
                  >
                    Today
                  </button>
                </div>
              </div>

              {/* Legend */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#574F4B]">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-white border border-[#10B981]" />
                    Available (Tap to block)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#BE185D]" />
                    Unavailable (Admin Set)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#FEF3C7] border border-[#D97706]" />
                    Customer Booked
                  </span>
                </div>

                {blockedInCurrentMonth.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      clearLehengaUnavailableDates(selectedLehenga.id, monthPrefix)
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9D174D] hover:underline"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear {MONTH_NAMES[viewMonth]} ({blockedInCurrentMonth.length})</span>
                  </button>
                )}
              </div>

              {/* Weekday Headers */}
              <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5 text-center text-[10.5px] sm:text-[11px] font-semibold text-[#786E68]">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="py-1.5">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                {calendarCells.map((dateISO, index) => {
                  if (!dateISO) {
                    return (
                      <div
                        key={`empty-${index}`}
                        className="min-h-[50px] sm:min-h-[64px] rounded-lg bg-[#FAF8F6]/50"
                      />
                    );
                  }

                  const dayNumber = Number(dateISO.slice(8, 10));
                  const isBlocked = unavailableSet.has(dateISO);
                  const dayBookings = bookedMap.get(dateISO) ?? [];
                  const hasBooking = dayBookings.length > 0;
                  const isToday = dateISO === todayISO;
                  const isPast = dateISO < todayISO;

                  return (
                    <motion.button
                      key={dateISO}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        setFocusedDateISO(dateISO);
                        toggleLehengaUnavailableDate(selectedLehenga.id, dateISO);
                      }}
                      className={`relative min-h-[50px] sm:min-h-[64px] p-1 sm:p-2 rounded-lg border text-left flex flex-col justify-between transition-colors ${
                        isBlocked
                          ? 'bg-[#BE185D] border-[#9D174D] text-white shadow-xs'
                          : hasBooking
                            ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#78350F]'
                            : isPast
                              ? 'bg-[#FAF8F6] border-[#EFE8E2] text-[#A39890] hover:border-[#BE185D]/50'
                              : 'bg-white border-[#E7DFD8] text-[#121215] hover:border-[#BE185D] hover:bg-[#FDF2F8]/40'
                      } ${isToday ? 'ring-2 ring-[#D97706] ring-offset-1' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-1 w-full">
                        <span className="text-xs sm:text-sm font-bold tabular-nums leading-none">
                          {dayNumber}
                        </span>
                        {isBlocked ? (
                          <Ban className="w-3 h-3 text-white/90 shrink-0" />
                        ) : hasBooking ? (
                          <span className="w-2 h-2 rounded-full bg-[#B45309] shrink-0" />
                        ) : !isPast ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]/70 shrink-0" />
                        ) : null}
                      </div>

                      <span
                        className={`text-[9.5px] sm:text-[10px] leading-tight font-medium truncate w-full ${
                          isBlocked
                            ? 'text-white/95'
                            : hasBooking
                              ? 'text-[#92400E]'
                              : isPast
                                ? 'text-[#B8AEA7]'
                                : 'text-[#059669]'
                        }`}
                      >
                        {isBlocked
                          ? 'Unavailable'
                          : hasBooking
                            ? dayBookings[0].customerName.split(' ')[0]
                            : isPast
                              ? 'Past'
                              : 'Open'}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Focused Date Customer Booking Note (if any) */}
              {focusedDateISO && focusedDateBookings.length > 0 && (
                <div className="mt-4 p-3.5 rounded-lg bg-[#FEF3C7]/70 border border-[#FCD34D] text-xs text-[#78350F] space-y-1">
                  <p className="font-semibold">
                    Customer Booking on {formatDisplayDate(focusedDateISO)}:
                  </p>
                  {focusedDateBookings.map((b) => (
                    <p key={b.bookingId}>
                      {b.customerName} ({b.customerPhone}) · {b.bookingId} · Size {b.size} ·{' '}
                      {formatDisplayDate(b.eventDate)} – {formatDisplayDate(b.endDate)} ({b.status})
                    </p>
                  ))}
                </div>
              )}

              {/* Quick Multi-Day Range Blocker */}
              <div className="mt-5 pt-5 border-t border-[#EFE8E2] flex flex-col md:flex-row md:items-end gap-3">
                <div className="grid grid-cols-2 gap-3 flex-1">
                  <div>
                    <label className="block text-[11px] font-medium text-[#574F4B] mb-1">
                      From Date
                    </label>
                    <input
                      type="date"
                      value={rangeStart}
                      onChange={(e) => setRangeStart(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#574F4B] mb-1">
                      To Date
                    </label>
                    <input
                      type="date"
                      value={rangeEnd}
                      min={rangeStart}
                      onChange={(e) => setRangeEnd(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg tabular-nums"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLehengaUnavailableRange(
                        selectedLehenga.id,
                        rangeStart,
                        rangeEnd,
                        true
                      )
                    }
                    className="px-4 py-2 min-h-[38px] text-xs font-semibold text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-lg whitespace-nowrap"
                  >
                    Mark Range Unavailable
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLehengaUnavailableRange(
                        selectedLehenga.id,
                        rangeStart,
                        rangeEnd,
                        false
                      )
                    }
                    className="px-3.5 py-2 min-h-[38px] text-xs font-medium text-[#574F4B] border border-[#DDD4CC] hover:border-[#121215] rounded-lg whitespace-nowrap"
                  >
                    Clear Range
                  </button>
                </div>
              </div>
            </div>

            {/* Upcoming Unavailable Dates for Selected Lehenga */}
            <div className="bg-white rounded-xl border border-[#E7DFD8] p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-serif text-lg font-semibold text-[#121215]">
                  Upcoming Unavailable Dates — {selectedLehenga.name}
                </h3>
                {upcomingBlockedDates.length > 0 && (
                  <button
                    type="button"
                    onClick={() => clearLehengaUnavailableDates(selectedLehenga.id)}
                    className="text-xs font-medium text-[#9D174D] hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {upcomingBlockedDates.length === 0 ? (
                <p className="mt-2 text-xs text-[#6B625D] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                  <span>
                    No manually blocked dates for this lehenga. Tap any date above to mark it
                    unavailable.
                  </span>
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {upcomingBlockedDates.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleLehengaUnavailableDate(selectedLehenga.id, d)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FDF2F8] border border-[#FBCFE8] text-[#9D174D] hover:bg-[#FCE7F3] rounded-lg tabular-nums"
                    >
                      <span>{formatDisplayDate(d)}</span>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* All Lehengas Unavailable Schedule Summary */}
      {lehengasWithBlocks.length > 0 && (
        <div className="bg-white rounded-xl border border-[#E7DFD8] p-5">
          <h3 className="font-serif text-xl font-semibold text-[#121215]">
            All Unavailable Lehenga Dates Overview
          </h3>
          <div className="mt-4 divide-y divide-[#F2EBE5]">
            {lehengasWithBlocks.map(({ lehenga, dates }) => (
              <div
                key={lehenga.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedLehengaId(lehenga.id)}
                    className="text-xs font-semibold text-[#121215] hover:text-[#BE185D] text-left"
                  >
                    {lehenga.name}{' '}
                    <span className="font-normal text-[#786E68]">({lehenga.category})</span>
                  </button>
                  <p className="text-[11px] text-[#9D174D] mt-0.5 tabular-nums">
                    {dates.slice(0, 8).map(formatDisplayDate).join(' · ')}
                    {dates.length > 8 ? ` +${dates.length - 8} more` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedLehengaId(lehenga.id)}
                  className="px-3 py-1.5 text-xs font-medium text-[#BE185D] border border-[#FBCFE8] hover:bg-[#FDF2F8] rounded-lg self-start sm:self-auto whitespace-nowrap"
                >
                  Open Calendar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

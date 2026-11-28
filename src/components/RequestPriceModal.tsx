import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  CheckCircle2,
  MessageCircle,
  Phone,
  Send,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PriceInquiry } from '../types';
import { CelebrationBurst, ROYAL_EASE } from './MotionPrimitives';

export function RequestPriceModal() {
  const {
    priceRequestTarget,
    closePriceRequest,
    submitPriceInquiry,
    currentUser,
    studioSettings,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<PriceInquiry | null>(null);

  useEffect(() => {
    if (priceRequestTarget) {
      setCustomerName(currentUser?.name ?? '');
      setCustomerPhone(currentUser?.phone ?? '');
      setCustomerEmail(currentUser?.email ?? '');
      setEventDate('');
      setNotes('');
      setError(null);
      setSubmitted(null);
    }
  }, [priceRequestTarget, currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!priceRequestTarget) return;
    setError(null);
    setSubmitting(true);

    const res = await submitPriceInquiry({
      itemType: priceRequestTarget.itemType,
      itemId: priceRequestTarget.itemId,
      itemName: priceRequestTarget.itemName,
      itemCategory: priceRequestTarget.itemCategory,
      itemImageUrl: priceRequestTarget.itemImageUrl,
      customerName,
      customerPhone,
      customerEmail,
      eventDate,
      notes,
    });

    setSubmitting(false);
    if (!res.ok) {
      setError(res.error ?? 'Could not submit request. Please try again.');
      return;
    }
    setSubmitted(res.inquiry!);
  };

  const rawWa = studioSettings.whatsappPhone.replace(/\D/g, '');
  const whatsappClean =
    !rawWa || rawWa === '919876543210' || rawWa === '9876543210'
      ? '918299076808'
      : rawWa.length === 10
        ? `91${rawWa}`
        : rawWa;
  const whatsappText = submitted
    ? encodeURIComponent(
        `Hello ${studioSettings.brandName}! I submitted Price Request ${submitted.inquiryId} for "${submitted.itemName}" (${submitted.itemCategory}). Name: ${submitted.customerName}, Phone: ${submitted.customerPhone}.${submitted.eventDate ? ` Event Date: ${submitted.eventDate}.` : ''}${submitted.notes ? ` Note: ${submitted.notes}` : ''}`
      )
    : '';

  return (
    <AnimatePresence>
      {priceRequestTarget && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Request for Price"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePriceRequest();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="relative w-full max-w-lg bg-white rounded-2xl border border-[#F3DCE6] shadow-2xl overflow-hidden my-auto"
          >
            {/* Header Bar */}
            <div className="bg-gradient-to-r from-[#4C0D36] via-[#831843] to-[#BE185D] text-white px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#FDE68A] font-semibold">
                  Instant Price Quote
                </p>
                <h2 className="font-serif text-2xl font-bold text-white">
                  Request for Price
                </h2>
              </div>
              <button
                type="button"
                onClick={closePriceRequest}
                aria-label="Close request for price form"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: ROYAL_EASE }}
                className="p-6 sm:p-8 text-center"
              >
                <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#FDF2F8] border border-[#FBCFE8] mx-auto">
                  <CheckCircle2 className="w-7 h-7 text-[#BE185D]" />
                  <div className="absolute left-7 top-7">
                    <CelebrationBurst />
                  </div>
                </div>

                <p className="mt-4 text-xs tracking-[0.18em] uppercase text-[#B88A32] font-medium">
                  Request Received · <span className="tabular-nums">{submitted.inquiryId}</span>
                </p>
                <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#121215]">
                  Our Stylist Will Contact You Shortly
                </h3>
                <p className="mt-2 text-sm text-[#574F4B] leading-relaxed">
                  Thank you, <strong>{submitted.customerName}</strong>! Your price inquiry for{' '}
                  <strong>{submitted.itemName}</strong> has been sent to our studio admin. We will
                  call or WhatsApp you on <strong className="tabular-nums">{submitted.customerPhone}</strong>{' '}
                  with bespoke pricing.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                  {whatsappClean && (
                    <a
                      href={`https://wa.me/${whatsappClean}?text=${whatsappText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="royal-sheen inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Chat Directly on WhatsApp</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={closePriceRequest}
                    className="px-5 py-3 min-h-[44px] text-xs font-medium text-[#121215] border border-[#D8CEC6] hover:border-[#121215] rounded-md transition-colors"
                  >
                    Continue Browsing
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Selected Item Context Banner */}
                <div className="flex items-center gap-3.5 p-3 bg-[#FAF8F6] border border-[#EAE2DC]">
                  {priceRequestTarget.itemImageUrl ? (
                    <img
                      src={priceRequestTarget.itemImageUrl}
                      alt={priceRequestTarget.itemName}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-cover rounded border border-[#E7DFD8] shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded bg-[#121215] text-[#E8D5AE] flex items-center justify-center font-serif text-lg font-semibold shrink-0">
                      QM
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#BE185D]">
                      {priceRequestTarget.itemCategory}
                    </p>
                    <p className="font-serif text-lg font-semibold text-[#121215] truncate">
                      {priceRequestTarget.itemName}
                    </p>
                    <p className="text-[11px] text-[#6B625D]">
                      Share your details &amp; our admin will call you with exact pricing.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Ananya Sharma"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">
                      Mobile / WhatsApp Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#8C817A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="tel"
                        required
                        maxLength={20}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums focus:outline-none focus:border-[#BE185D]"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      maxLength={160}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#121215] mb-1">
                      Event / Requirement Date (Optional)
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#8C817A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md tabular-nums focus:outline-none focus:border-[#BE185D]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#121215] mb-1">
                    Your Requirement / Message (Optional)
                  </label>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Need bridal makeup + lehenga rental for 12 Dec, size M, venue in South Mumbai..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D] resize-none"
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#9D174D] bg-[#FDF2F8] border border-[#FBCFE8] px-3.5 py-2 rounded-md"
                  >
                    {error}
                  </p>
                )}

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileTap={{ scale: 0.97 }}
                  className="royal-sheen w-full py-3.5 px-5 min-h-[46px] text-sm font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] disabled:opacity-60 transition-colors rounded-md inline-flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending Request...' : 'Submit Price Request'}</span>
                </motion.button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

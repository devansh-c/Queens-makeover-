import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, MessageCircle, X } from 'lucide-react';
import { CrownMark } from './BrandVisual';
import { ROYAL_EASE } from './MotionPrimitives';
import { useStore } from '../context/StoreContext';

const QUICK_INQUIRIES = [
  {
    label: 'Bridal Makeup Availability',
    text: 'Hello Queens Makeover! I would like to inquire about Bridal Makeup availability and packages for my wedding date.',
  },
  {
    label: 'Lehenga Trial & Fitting',
    text: 'Hello Queens Makeover! I want to schedule a private studio trial for your Bridal Lehenga Rental collection.',
  },
  {
    label: 'Cosmetics & Order Support',
    text: 'Hello Queens Makeover! I need shade recommendations and support for my cosmetics order.',
  },
];

export function WhatsAppConcierge({
  isOpen,
  onToggle,
}: {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
}) {
  const { studioSettings } = useStore();
  const [customMessage, setCustomMessage] = useState(QUICK_INQUIRIES[0].text);
  const rawDigits = studioSettings.whatsappPhone.replace(/\D/g, '');
  const whatsappPhone =
    !rawDigits || rawDigits === '919876543210' || rawDigits === '9876543210'
      ? '918299076808'
      : rawDigits.length === 10
        ? `91${rawDigits}`
        : rawDigits;

  const whatsappHref = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(customMessage)}`;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Queens Makeover WhatsApp Concierge"
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="fixed bottom-24 md:bottom-20 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm bg-white border border-[#F3DCE6] shadow-2xl rounded-2xl overflow-hidden origin-bottom-right"
          >
            <div className="bg-gradient-to-r from-[#4C0D36] via-[#831843] to-[#BE185D] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CrownMark className="w-4 h-4 text-[#FDE68A]" />
                <div>
                  <p className="font-serif text-lg font-semibold leading-none">
                    WhatsApp Support
                  </p>
                  <p className="text-[11px] text-[#FDE68A] mt-1">
                    +91 {whatsappPhone.slice(-10)} · {studioSettings.studioHours}
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
                onClick={() => onToggle(false)}
                aria-label="Close WhatsApp concierge"
                className="text-white/70 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#574F4B]">Choose a quick inquiry</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_INQUIRIES.map((q, idx) => (
                    <motion.button
                      key={q.label}
                      type="button"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05, duration: 0.25, ease: ROYAL_EASE }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setCustomMessage(q.text)}
                      className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                        customMessage === q.text
                          ? 'bg-[#FDF2F8] border-[#BE185D] text-[#BE185D] font-medium'
                          : 'bg-[#FAF8F6] border-[#E7DFD8] text-[#4F4743] hover:border-[#121215]'
                      }`}
                    >
                      {q.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#574F4B] mb-1">
                  Your Message
                </label>
                <textarea
                  rows={3}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                />
              </div>

              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="royal-sheen w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] transition-colors rounded-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Continue to WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </motion.a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Button with Subtle Floating Motion */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.06, y: -2 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => onToggle(!isOpen)}
        aria-label="Open WhatsApp bridal concierge"
        className="royal-sheen fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] border border-white/25 shadow-lg rounded-full transition-colors min-h-[44px]"
      >
        <motion.span
          animate={{ rotate: isOpen ? 18 : [0, -8, 8, 0] }}
          transition={
            isOpen
              ? { duration: 0.2 }
              : { duration: 3.6, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }
          }
        >
          <MessageCircle className="w-4 h-4 text-white" />
        </motion.span>
        <span className="hidden sm:inline">WhatsApp Us</span>
      </motion.button>
    </>
  );
}

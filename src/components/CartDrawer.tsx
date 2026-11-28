import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Banknote,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { CosmeticOrder, PaymentMethod } from '../types';
import { CosmeticProductVisual } from './BrandVisual';
import { CelebrationBurst, ROYAL_EASE } from './MotionPrimitives';

const CASH_PAYMENT_METHOD: PaymentMethod = 'Cash Only (Pay at Studio / Delivery)';

export function CartDrawer() {
  const {
    cosmeticProducts,
    studioSettings,
    cartOpen,
    setCartOpen,
    cart,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    currentUser,
    placeCosmeticOrder,
    setActiveTab,
  } = useStore();

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoNote, setPromoNote] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState(currentUser?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email ?? '');
  const [address, setAddress] = useState(currentUser?.address ?? '');
  const paymentMethod: PaymentMethod = CASH_PAYMENT_METHOD;
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<CosmeticOrder | null>(null);

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.name);
      setCustomerPhone((prev) => prev || currentUser.phone);
      setCustomerEmail((prev) => prev || currentUser.email);
      setAddress((prev) => prev || currentUser.address);
    }
  }, [currentUser]);

  const activePromoCode = studioSettings.promoCode.trim().toUpperCase();
  const discount =
    appliedPromo && activePromoCode && appliedPromo === activePromoCode
      ? Math.round(cartSubtotal * (studioSettings.promoDiscountPercent / 100))
      : 0;
  const afterDiscount = cartSubtotal - discount;
  const threshold = Math.max(1, studioSettings.freeShippingThreshold);
  const shipping = afterDiscount === 0 || afterDiscount >= threshold ? 0 : 120;
  const grandTotal = afterDiscount + shipping;
  const freeShippingPct = Math.min(100, Math.round((afterDiscount / threshold) * 100));

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (activePromoCode && code === activePromoCode) {
      setAppliedPromo(activePromoCode);
      setPromoNote(
        `${activePromoCode} applied — ${studioSettings.promoDiscountPercent}% bridal boutique discount active.`
      );
    } else {
      setAppliedPromo(null);
      setPromoNote(`Invalid code. Try ${activePromoCode} for ${studioSettings.promoDiscountPercent}% off your bag.`);
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setError('Please enter your full name and 10-digit mobile number.');
      return;
    }
    if (!address.trim()) {
      setError('Please enter your delivery address.');
      return;
    }

    const safeEmail = customerEmail.trim().includes('@')
      ? customerEmail.trim()
      : `${customerPhone.replace(/\D/g, '').slice(-10)}@queensmakeover.in`;

    const res = placeCosmeticOrder({
      customerName,
      customerPhone,
      customerEmail: safeEmail,
      address,
      paymentMethod,
      promoCode: appliedPromo,
    });
    if (!res.ok) {
      setError(res.error ?? 'Order failed.');
      return;
    }
    setConfirmedOrder(res.order!);
    setStep('confirmed');
  };

  const handleClose = () => {
    setCartOpen(false);
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E7DFD8]"
          >
            {/* Colorful Header */}
            <div className="px-6 pt-[max(1rem,env(safe-area-inset-top,0px))] pb-4 bg-gradient-to-r from-[#FFF0F6] to-[#FFFBEB] border-b border-[#F3DCE6]">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#3B0A2A]">
                    {step === 'bag'
                      ? 'Your Shopping Bag'
                      : step === 'checkout'
                      ? 'Quick Checkout'
                      : 'Order Confirmed'}
                  </h2>
                  {step === 'bag' && (
                    <p className="text-xs text-[#6B625D] mt-0.5">
                      {afterDiscount >= threshold
                        ? 'Complimentary Royal Express Shipping unlocked'
                        : `Add ${formatINR(Math.max(threshold - afterDiscount, 0))} more for free shipping`}
                    </p>
                  )}
                </div>
                <motion.button
                  type="button"
                  whileHover={{ rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  onClick={handleClose}
                  aria-label="Close shopping bag"
                  className="w-9 h-9 rounded-full border border-[#E7DFD8] flex items-center justify-center text-[#121215] hover:border-[#121215]"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Animated Free Shipping Progress Bar */}
              {step === 'bag' && cart.length > 0 && (
                <div className="mt-3 h-1.5 w-full bg-[#EFE8E2] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: freeShippingPct / 100 }}
                    transition={{ duration: 0.45, ease: ROYAL_EASE }}
                    className="h-full origin-left bg-gradient-to-r from-[#B88A32] to-[#BE185D]"
                  />
                </div>
              )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <AnimatePresence mode="wait">
                {step === 'confirmed' && confirmedOrder ? (
                  <motion.div
                    key="step-confirmed"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: ROYAL_EASE }}
                    className="space-y-5 py-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative mt-0.5 shrink-0">
                        <motion.div
                          initial={{ scale: 0, rotate: -35 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                        >
                          <CheckCircle2 className="w-7 h-7 text-[#BE185D]" />
                        </motion.div>
                        <div className="absolute left-3.5 top-3.5">
                          <CelebrationBurst />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs tracking-[0.16em] uppercase text-[#B88A32] font-medium">
                          Order Confirmed · Preparing Shipment
                        </p>
                        <h3 className="font-serif text-2xl font-semibold text-[#121215] mt-1 tabular-nums">
                          {confirmedOrder.orderId}
                        </h3>
                        <p className="text-xs text-[#574F4B] mt-1">
                          Thank you, {confirmedOrder.customerName}. Your beauty essentials will be
                          dispatched to {confirmedOrder.address}.
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-b border-[#EFE8E2] py-4 space-y-2.5 text-xs">
                      {confirmedOrder.items.map((item) => (
                        <div key={item.productId} className="flex justify-between gap-2">
                          <span className="text-[#3D3633]">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="font-semibold text-[#121215] tabular-nums shrink-0">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                      {confirmedOrder.discount > 0 && (
                        <div className="flex justify-between text-[#BE185D]">
                          <span>Discount ({confirmedOrder.promoCode})</span>
                          <span className="tabular-nums">-{formatINR(confirmedOrder.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t border-[#F2EBE5] text-sm font-semibold text-[#121215]">
                        <span>Total Paid</span>
                        <span className="tabular-nums">{formatINR(confirmedOrder.total)}</span>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        handleClose();
                        setActiveTab('account');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="royal-sheen w-full py-3 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
                    >
                      Track Order in Account
                    </motion.button>
                  </motion.div>
                ) : cart.length === 0 ? (
                  <motion.div
                    key="step-empty"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="h-full flex flex-col items-center justify-center text-center py-16"
                  >
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <ShoppingBag className="w-10 h-10 text-[#C5B9B0]" />
                    </motion.div>
                    <p className="mt-4 font-serif text-2xl font-semibold text-[#121215]">
                      Your bag is empty
                    </p>
                    <p className="mt-1.5 text-xs text-[#6B625D] max-w-xs">
                      Discover royal velvet lipsticks, HD foundations, and pre-bridal saffron serums.
                    </p>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        setCartOpen(false);
                        setActiveTab('cosmetics');
                      }}
                      className="royal-sheen mt-6 px-5 py-2.5 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md"
                    >
                      Explore Cosmetics Store
                    </motion.button>
                  </motion.div>
                ) : step === 'bag' ? (
                  <motion.div
                    key="step-bag"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.22, ease: ROYAL_EASE }}
                    className="space-y-4"
                  >
                    <AnimatePresence initial={false}>
                      {cart.map((item) => {
                        const product = cosmeticProducts.find((p) => p.id === item.productId);
                        if (!product) return null;
                        return (
                          <motion.div
                            key={product.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: 32 }}
                            transition={{ duration: 0.22, ease: ROYAL_EASE }}
                            className="flex gap-3.5 pb-4 border-b border-[#F0E9E3]"
                          >
                            <div className="w-20 h-20 shrink-0 border border-[#E7DFD8] overflow-hidden">
                              <CosmeticProductVisual
                                visualType={product.visualType}
                                accentHex={product.accentHex}
                                brand={product.brand}
                                name={product.name}
                                imageUrl={product.imageUrl}
                                className="w-full h-full"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-semibold text-[#121215] leading-snug">
                                  {product.name}
                                </p>
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.8 }}
                                  onClick={() => removeFromCart(product.id)}
                                  aria-label={`Remove ${product.name}`}
                                  className="text-[#8C817A] hover:text-[#BE185D] p-1 shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </motion.button>
                              </div>
                              <p className="text-[11px] text-[#786E68] mt-0.5">{product.brand}</p>
                              <div className="mt-2.5 flex items-center justify-between">
                                <div className="inline-flex items-center border border-[#DDD4CC] rounded-md">
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.8 }}
                                    onClick={() =>
                                      updateCartQuantity(product.id, item.quantity - 1)
                                    }
                                    aria-label="Decrease quantity"
                                    className="px-2 py-1 text-[#121215] hover:text-[#BE185D]"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </motion.button>
                                  <motion.span
                                    key={item.quantity}
                                    initial={{ scale: 1.25 }}
                                    animate={{ scale: 1 }}
                                    className="px-2.5 text-xs font-medium tabular-nums"
                                  >
                                    {item.quantity}
                                  </motion.span>
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.8 }}
                                    onClick={() =>
                                      updateCartQuantity(product.id, item.quantity + 1)
                                    }
                                    aria-label="Increase quantity"
                                    className="px-2 py-1 text-[#121215] hover:text-[#BE185D]"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </motion.button>
                                </div>
                                <span className="text-sm font-semibold text-[#121215] tabular-nums">
                                  {formatINR(product.price * item.quantity)}
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>

                    {/* Promo Code with 1-Tap Apply */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label className="text-xs font-semibold text-[#3B0A2A]">
                          Discount Code
                        </label>
                        {activePromoCode && appliedPromo !== activePromoCode && (
                          <button
                            type="button"
                            onClick={() => {
                              setPromoInput(activePromoCode);
                              setAppliedPromo(activePromoCode);
                              setPromoNote(
                                `${activePromoCode} applied — ${studioSettings.promoDiscountPercent}% off!`
                              );
                            }}
                            className="text-[11px] font-semibold text-[#C81E68] hover:underline"
                          >
                            Tap to apply {activePromoCode} ({studioSettings.promoDiscountPercent}% off)
                          </button>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="w-3.5 h-3.5 text-[#9D174D] absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={promoInput}
                            onChange={(e) => setPromoInput(e.target.value)}
                            placeholder={activePromoCode}
                            className="w-full pl-8 pr-3 py-2 text-xs bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl uppercase focus:outline-none focus:border-[#C81E68]"
                          />
                        </div>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={handleApplyPromo}
                          className="px-4 py-2 text-xs font-semibold text-[#C81E68] border border-[#C81E68] hover:bg-[#C81E68] hover:text-white rounded-xl transition-colors"
                        >
                          Apply
                        </motion.button>
                      </div>
                      {promoNote && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-1.5 text-[11px] font-medium text-[#047857]"
                        >
                          {promoNote}
                        </motion.p>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="step-checkout"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.22, ease: ROYAL_EASE }}
                    id="cosmetic-checkout-form"
                    onSubmit={handlePlaceOrder}
                    className="space-y-3.5"
                  >
                    <p className="text-xs font-bold text-[#3B0A2A]">
                      Delivery &amp; Payment Details
                    </p>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your Full Name *"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl focus:outline-none focus:border-[#C81E68]"
                    />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="10-digit Mobile Number *"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl tabular-nums focus:outline-none focus:border-[#C81E68]"
                    />
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="Email Address (Optional)"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FB] border border-[#E5CAD7] rounded-xl focus:outline-none focus:border-[#C81E68]"
                    />
                    <textarea
                      rows={3}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Full Delivery Address & PIN Code *"
                      className="w-full px-3 py-2.5 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
                    />

                    <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3.5 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#15803D] text-white flex items-center justify-center shrink-0">
                        <Banknote className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#14532D]">
                          Cash on Delivery / Pay at Studio
                        </p>
                        <p className="text-[11px] text-[#166534]">
                          No online payment needed. Pay in cash when you receive your order.
                        </p>
                      </div>
                    </div>

                    {error && (
                      <motion.p
                        role="alert"
                        animate={{ x: [0, -4, 4, -2, 0] }}
                        className="text-xs text-[#9D174D] bg-[#FDF2F8] border border-[#FBCFE8] px-3 py-2 rounded-md"
                      >
                        {error}
                      </motion.p>
                    )}
                  </motion.form>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Totals & Action */}
            {cart.length > 0 && step !== 'confirmed' && (
              <div className="px-6 py-5 border-t border-[#EFE8E2] bg-[#FAF8F6] space-y-2 text-xs">
                <div className="flex justify-between text-[#574F4B]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#BE185D]">
                    <span>Promo ({appliedPromo})</span>
                    <span className="tabular-nums">-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#574F4B]">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {shipping === 0 ? 'Free' : formatINR(shipping)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E7DFD8] text-base font-semibold text-[#121215]">
                  <span>Total</span>
                  <motion.span
                    key={grandTotal}
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    className="tabular-nums"
                  >
                    {formatINR(grandTotal)}
                  </motion.span>
                </div>

                {step === 'bag' ? (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setStep('checkout')}
                    className="royal-sheen mt-3 w-full py-3 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors rounded-md"
                  >
                    Proceed to Checkout (Cash)
                  </motion.button>
                ) : (
                  <div className="mt-3 flex gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setStep('bag')}
                      className="px-4 py-3 text-xs font-medium text-[#121215] border border-[#D8CEC6] bg-white rounded-md"
                    >
                      Back
                    </motion.button>
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.97 }}
                      form="cosmetic-checkout-form"
                      className="royal-sheen flex-1 inline-flex items-center justify-center gap-2 py-3 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors rounded-md"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Place Cash Order ({formatINR(grandTotal)})</span>
                    </motion.button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CalendarHeart,
  Check,
  Gem,
  Heart,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { APP_MODE } from '../firebase';
import { PWAInstallButton } from './PWAWidgets';
import {
  BrandLogo,
  CosmeticProductVisual,
  CrownMark,
  HeroEditorialVisual,
  LehengaEditorialVisual,
  MakeupPackageVisual,
} from './BrandVisual';
import {
  AnimatedStatNumber,
  ROYAL_EASE,
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from './MotionPrimitives';
import { NotificationOptInStrip } from './CustomerNotificationCenter';

export function HomeView({ onOpenWhatsApp }: { onOpenWhatsApp: () => void }) {
  const {
    setActiveTab,
    navigateToMakeupBooking,
    addToCart,
    toggleWishlist,
    isWishlisted,
    makeupPackages,
    lehengas,
    cosmeticProducts,
    testimonials,
    studioSettings,
    openPriceRequest,
  } = useStore();
  const [showPromo, setShowPromo] = useState(true);
  const hidePrices = studioSettings.hidePrices;

  const featuredPackages = makeupPackages.filter((p) => p.featured).slice(0, 3);
  const featuredLehengas = lehengas.filter((l) => l.featured).slice(0, 3);
  const bestSellerCosmetics = cosmeticProducts.filter((p) => p.bestSeller && p.inStock).slice(0, 4);

  const goTab = (tab: 'makeup' | 'lehengas' | 'cosmetics' | 'account' | 'admin') => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pb-24 lg:pb-12">
      {/* Slim Dismissible Promo Bar */}
      <AnimatePresence>
        {studioSettings.promoEnabled && showPromo && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: ROYAL_EASE }}
            className="bg-gradient-to-r from-[#4C0D36] via-[#9D174D] to-[#4C0D36] text-white"
          >
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 min-h-[38px] py-1.5 flex items-center justify-between gap-4 text-xs">
              <p className="text-center flex-1 text-[#FFF5F9]">
                <span className="text-[#FDE68A] font-semibold">{studioSettings.promoLabel}</span>
                <span className="mx-2 text-white/40">·</span>
                <span>
                  Use code{' '}
                  <strong className="font-bold text-white tracking-wider">
                    {studioSettings.promoCode}
                  </strong>{' '}
                  {studioSettings.promoMessage}
                </span>
              </p>
              <button
                type="button"
                onClick={() => setShowPromo(false)}
                aria-label="Dismiss offer banner"
                className="text-white/70 hover:text-white p-1 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vibrant Hero Banner */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#F3D3E2] bg-gradient-to-br from-[#FFF0F6] via-[#FFF9F2] to-white overflow-hidden shadow-sm">
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
            <div>
              <motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, ease: ROYAL_EASE }}
                className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#B45309] font-semibold"
              >
                <CrownMark className="w-4 h-4 text-[#C81E68]" />
                <span>{studioSettings.tagline}</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: ROYAL_EASE }}
                className="mt-4 font-serif text-[clamp(2.25rem,4.3vw,3.65rem)] leading-[1.08] font-bold text-[#3B0A2A]"
              >
                Bridal Makeup, Royal Lehengas &amp; Beauty Shop
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14, ease: ROYAL_EASE }}
                className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#5C3D4E] max-w-xl"
              >
                Book your bridal or party makeup in 2 easy steps, rent or buy designer lehengas,
                and shop studio-tested cosmetics — all in one simple place.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: ROYAL_EASE }}
                className="mt-7 flex flex-wrap items-center gap-3.5"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigateToMakeupBooking()}
                  className="royal-sheen group inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all duration-200 rounded-xl shadow-md shadow-[#BE185D]/20 whitespace-nowrap"
                >
                  <span>Book Makeup Now</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => goTab('lehengas')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[48px] text-sm font-semibold text-[#7C2D12] bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#F59E0B]/40 transition-colors duration-200 rounded-xl whitespace-nowrap"
                >
                  <span>Explore Lehengas</span>
                </motion.button>
              </motion.div>
            </div>

            {/* Clean Proof Strip */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28, ease: ROYAL_EASE }}
              className="mt-9 pt-5 border-t border-[#F3D3E2] grid grid-cols-3 gap-4"
            >
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#BE185D] tabular-nums">
                  <AnimatedStatNumber target={2400} suffix="+" />
                </p>
                <p className="text-xs text-[#6B4A5B] mt-0.5">Happy Brides</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#B45309] tabular-nums">
                  <AnimatedStatNumber target={4.9} decimals={1} suffix=" / 5" />
                </p>
                <p className="text-xs text-[#6B4A5B] mt-0.5">Client Rating</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#047857] tabular-nums">
                  <AnimatedStatNumber target={100} suffix="%" />
                </p>
                <p className="text-xs text-[#6B4A5B] mt-0.5">Instant Slot Lock</p>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-6 flex items-stretch">
            <HeroEditorialVisual />
          </div>
        </div>

        {/* 3 Colorful 1-Tap Quick-Start Cards — Makes Navigation Instant */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigateToMakeupBooking()}
            className="text-left p-5 rounded-2xl bg-gradient-to-br from-[#FCE7F3] via-[#FFF1F6] to-white border border-[#F9A8D4]/70 hover:border-[#BE185D] transition-all flex items-center gap-4 shadow-xs"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#BE185D] to-[#DB2777] text-white flex items-center justify-center shrink-0 shadow-sm">
              <CalendarHeart className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-xl font-bold text-[#3B0A2A]">Makeup Booking</p>
              <p className="text-xs text-[#6B4A5B] mt-0.5">
                Bridal, Party &amp; Haldi · Book in 2 simple steps
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#BE185D] shrink-0" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => goTab('lehengas')}
            className="text-left p-5 rounded-2xl bg-gradient-to-br from-[#FEF3C7] via-[#FFFBEB] to-white border border-[#FCD34D]/80 hover:border-[#D97706] transition-all flex items-center gap-4 shadow-xs"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#B45309] to-[#D97706] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Gem className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-xl font-bold text-[#451A03]">Bridal Lehengas</p>
              <p className="text-xs text-[#785028] mt-0.5">
                Rent or buy royal zardozi lehengas
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#B45309] shrink-0" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => goTab('cosmetics')}
            className="text-left p-5 rounded-2xl bg-gradient-to-br from-[#F3E8FF] via-[#FAF5FF] to-white border border-[#D8B4FE]/80 hover:border-[#7E22CE] transition-all flex items-center gap-4 shadow-xs"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#7E22CE] to-[#A855F7] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-xl font-bold text-[#3B0764]">Cosmetics Shop</p>
              <p className="text-xs text-[#5B3D75] mt-0.5">
                Lipsticks, foundations, kajal &amp; skincare
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#7E22CE] shrink-0" />
          </motion.button>
        </div>
      </section>

      <NotificationOptInStrip />

      {/* Section 1: Popular Makeup Packages */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#C81E68] font-semibold">
              01. Makeup Studio
            </p>
            <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#3B0A2A]">
              Popular Makeup Packages
            </h2>
          </div>
          <motion.button
            type="button"
            whileHover={{ x: 3 }}
            onClick={() => navigateToMakeupBooking()}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C81E68] hover:text-[#9D174D] whitespace-nowrap self-start sm:self-auto"
          >
            <span>See all {makeupPackages.length} packages</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredPackages.map((pkg) => (
            <StaggerItem key={pkg.id} className="flex">
              <motion.article
                whileHover={{ y: -5 }}
                transition={{ duration: 0.22, ease: ROYAL_EASE }}
                className="group bg-white rounded-2xl border border-[#F3DCE6] hover:border-[#DB2777]/60 hover:shadow-lg transition-all duration-300 flex flex-col w-full overflow-hidden"
              >
                <MakeupPackageVisual
                  palette={pkg.visualPalette}
                  category={pkg.category}
                  imageUrl={pkg.imageUrl}
                />
                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#6B4A5B]">
                    <span className="text-[#C81E68] font-semibold">{pkg.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{pkg.duration}</span>
                  </div>

                  <h3 className="mt-1.5 font-serif text-2xl font-bold text-[#3B0A2A] leading-snug">
                    {pkg.name}
                  </h3>

                  <ul className="mt-3 space-y-1.5 text-xs text-[#5C3D4E] flex-1">
                    {pkg.includedServices.slice(0, 3).map((service) => (
                      <li key={service} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#047857] shrink-0 mt-0.5" />
                        <span>{service}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 pt-4 border-t border-[#F7E8EF] flex items-center justify-between gap-3">
                    {hidePrices ? (
                      <>
                        <div>
                          <p className="text-[11px] text-[#7A596B]">Custom Quote</p>
                          <p className="text-sm font-semibold text-[#B45309]">Price on Request</p>
                        </div>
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
                          className="royal-sheen px-4 py-2.5 min-h-[42px] text-xs font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all rounded-xl whitespace-nowrap"
                        >
                          Request for Price
                        </motion.button>
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="text-[11px] text-[#7A596B]">Package Price</p>
                          <p className="text-lg font-bold text-[#3B0A2A] tabular-nums">
                            {formatINR(pkg.price)}
                          </p>
                        </div>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => navigateToMakeupBooking(pkg.id)}
                          className="royal-sheen px-4 py-2.5 min-h-[42px] text-xs font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all rounded-xl whitespace-nowrap"
                        >
                          Book Now
                        </motion.button>
                      </>
                    )}
                  </div>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Section 2: Royal Lehengas */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#B45309] font-semibold">
              02. Bridal Lehengas
            </p>
            <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#3B0A2A]">
              Rent or Buy Royal Lehengas
            </h2>
          </div>
          <motion.button
            type="button"
            whileHover={{ x: 3 }}
            onClick={() => goTab('lehengas')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B45309] hover:text-[#92400E] whitespace-nowrap self-start sm:self-auto"
          >
            <span>See all {lehengas.length} lehengas</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredLehengas.map((lehenga) => {
            const wished = isWishlisted(lehenga.id);
            const primaryColor = lehenga.colors[0];
            return (
              <StaggerItem key={lehenga.id} className="flex">
                <motion.article
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.22, ease: ROYAL_EASE }}
                  className="group bg-white rounded-2xl border border-[#FDE68A]/80 hover:border-[#D97706] hover:shadow-lg transition-all duration-300 flex flex-col w-full overflow-hidden"
                >
                  <div className="relative overflow-hidden">
                    <LehengaEditorialVisual
                      colorHex={primaryColor.hex}
                      accentHex={primaryColor.accentHex}
                      view="full"
                      name={lehenga.name}
                      imageUrl={lehenga.imageUrl}
                      className="aspect-[4/4]"
                    />
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.8 }}
                      onClick={() => toggleWishlist(lehenga.id, lehenga.name)}
                      aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                      className="absolute top-3.5 right-3.5 w-10 h-10 bg-white/95 border border-[#F3DCE6] flex items-center justify-center rounded-full text-[#3B0A2A] hover:text-[#C81E68] transition-colors z-20 shadow-xs"
                    >
                      <Heart
                        className={`w-4 h-4 ${wished ? 'fill-[#C81E68] text-[#C81E68]' : ''}`}
                      />
                    </motion.button>
                  </div>

                  <div className="p-5 sm:p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#6B4A5B]">
                      <span className="text-[#B45309] font-semibold">{lehenga.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#047857] font-medium">{lehenga.availabilityStatus}</span>
                    </div>

                    <h3 className="mt-1.5 font-serif text-xl font-bold text-[#3B0A2A]">
                      {lehenga.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#6B4A5B]">{lehenga.embroidery}</p>

                    {hidePrices ? (
                      <>
                        <div className="mt-4 pt-3.5 border-t border-[#FEF3C7]">
                          <p className="text-[11px] text-[#7A596B]">Rent &amp; Buy</p>
                          <p className="text-sm font-semibold text-[#B45309]">Price on Request</p>
                        </div>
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
                          className="royal-sheen mt-4 w-full py-2.5 px-4 min-h-[44px] text-xs font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all rounded-xl"
                        >
                          Request for Price
                        </motion.button>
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

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => goTab('lehengas')}
                          className="mt-4 w-full py-2.5 px-4 min-h-[44px] text-xs font-semibold text-[#7C2D12] bg-[#FEF3C7] hover:bg-[#D97706] hover:text-white transition-colors rounded-xl"
                        >
                          View &amp; Book Lehenga
                        </motion.button>
                      </>
                    )}
                  </div>
                </motion.article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Section 3: Popular Cosmetics */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#7E22CE] font-semibold">
              03. Beauty Shop
            </p>
            <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#3B0A2A]">
              Best-Selling Cosmetics &amp; Skincare
            </h2>
          </div>
          <motion.button
            type="button"
            whileHover={{ x: 3 }}
            onClick={() => goTab('cosmetics')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7E22CE] hover:text-[#581C87] whitespace-nowrap self-start sm:self-auto"
          >
            <span>Shop all {cosmeticProducts.length} items</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </ScrollReveal>

        <StaggerGrid stagger={0.06} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {bestSellerCosmetics.map((product) => {
            const discountPct = Math.round(((product.mrp - product.price) / product.mrp) * 100);
            return (
              <StaggerItem key={product.id} className="flex">
                <motion.article
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.22, ease: ROYAL_EASE }}
                  className="group bg-white rounded-2xl border border-[#E9D5FF]/80 hover:border-[#9333EA]/60 hover:shadow-lg transition-all duration-300 flex flex-col w-full overflow-hidden"
                >
                  <CosmeticProductVisual
                    visualType={product.visualType}
                    accentHex={product.accentHex}
                    brand={product.brand}
                    name={product.name}
                    imageUrl={product.imageUrl}
                  />
                  <div className="p-4 sm:p-5 flex flex-col flex-1">
                    <div className="flex items-center justify-between text-xs text-[#6B4A5B]">
                      <span className="font-medium text-[#7E22CE]">{product.category}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-[#3B0A2A] font-semibold">
                        <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                        {product.rating}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-sm font-semibold text-[#3B0A2A] leading-snug line-clamp-2 font-sans">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#7A596B]">
                      {product.shadeOrNote} · {product.volume}
                    </p>

                    {hidePrices ? (
                      <>
                        <div className="mt-auto pt-3.5">
                          <span className="text-xs font-semibold text-[#B45309]">
                            Price on Request
                          </span>
                        </div>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() =>
                            openPriceRequest({
                              itemType: 'cosmetic',
                              itemId: product.id,
                              itemName: `${product.brand} ${product.name}`,
                              itemCategory: product.category,
                              itemImageUrl: product.imageUrl,
                            })
                          }
                          className="royal-sheen mt-3.5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 min-h-[42px] text-xs font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all rounded-xl"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Request for Price</span>
                        </motion.button>
                      </>
                    ) : (
                      <>
                        <div className="mt-auto pt-3.5 flex items-baseline gap-2 tabular-nums">
                          <span className="text-base font-bold text-[#3B0A2A]">
                            {formatINR(product.price)}
                          </span>
                          <span className="text-xs text-[#9C7D8D] line-through">
                            {formatINR(product.mrp)}
                          </span>
                          <span className="text-[11px] font-semibold text-[#047857]">
                            {discountPct}% off
                          </span>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => addToCart(product.id)}
                          className="royal-sheen mt-3.5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 min-h-[42px] text-xs font-semibold text-white bg-gradient-to-r from-[#7E22CE] to-[#BE185D] hover:from-[#6B21A8] hover:to-[#9D174D] transition-all rounded-xl"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </motion.button>
                      </>
                    )}
                  </div>
                </motion.article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Section 4: Bride Reviews */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ScrollReveal className="mb-7">
          <p className="text-xs tracking-[0.16em] uppercase text-[#C81E68] font-semibold">
            04. Happy Brides
          </p>
          <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#3B0A2A]">
            What Our Clients Say
          </h2>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <StaggerItem key={t.id} className="flex">
              <motion.figure
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22, ease: ROYAL_EASE }}
                className="bg-gradient-to-br from-white to-[#FFF5F9] rounded-2xl border border-[#F3DCE6] p-6 flex flex-col justify-between w-full"
              >
                <div>
                  <div
                    className="flex items-center gap-0.5 text-[#D97706]"
                    aria-label={`${t.rating} out of 5 stars`}
                  >
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#D97706]" />
                    ))}
                  </div>
                  <blockquote className="mt-3.5 text-sm leading-relaxed text-[#4A2538]">
                    “{t.quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-5 pt-4 border-t border-[#F3DCE6]">
                  <p className="font-serif text-lg font-bold text-[#3B0A2A]">{t.name}</p>
                  <p className="text-xs text-[#6B4A5B] mt-0.5">
                    {t.event} · {t.city}
                  </p>
                  <p className="text-xs text-[#C81E68] mt-1 font-semibold">{t.service}</p>
                </figcaption>
              </motion.figure>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Rich Royal Plum Footer */}
      <ScrollReveal y={14}>
        <footer className="mt-8 bg-gradient-to-br from-[#3B0A2A] via-[#4C0D36] to-[#29071D] text-[#FDECF4] border-t border-[#F59E0B]/30">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-11 grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3 text-white">
                <BrandLogo className="w-9 h-9 rounded-lg shrink-0" />
                <span className="font-serif text-2xl font-bold tracking-[0.05em]">
                  {studioSettings.brandName}
                </span>
              </div>
              <p className="mt-2 font-serif italic text-base text-[#FDE68A]">
                {studioSettings.tagline}
              </p>
              <p className="mt-3 text-sm text-white/75 max-w-sm leading-relaxed">
                {studioSettings.studioAddress}. Open daily {studioSettings.studioHours}.
              </p>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-sm">
              <p className="text-xs tracking-[0.16em] uppercase text-[#FDE68A] font-semibold">
                Quick Links
              </p>
              <div className="flex flex-col items-start gap-2 text-white/80">
                <button
                  type="button"
                  onClick={() => navigateToMakeupBooking()}
                  className="hover:text-white transition-colors"
                >
                  Book Makeup
                </button>
                <button
                  type="button"
                  onClick={() => goTab('lehengas')}
                  className="hover:text-white transition-colors"
                >
                  Bridal Lehengas
                </button>
                <button
                  type="button"
                  onClick={() => goTab('cosmetics')}
                  className="hover:text-white transition-colors"
                >
                  Cosmetics Shop
                </button>
                <button
                  type="button"
                  onClick={() => goTab('account')}
                  className="hover:text-white transition-colors"
                >
                  My Bookings &amp; Orders
                </button>
              </div>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs tracking-[0.16em] uppercase text-[#FDE68A] font-semibold">
                Need Help?
              </p>
              <p className="mt-2 text-sm text-white/80">
                Tap below to chat directly with our bridal team on WhatsApp.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onOpenWhatsApp}
                  className="royal-sheen inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </motion.button>
                <PWAInstallButton variant="customer" label="Install App" />
              </div>
            </div>
          </div>
          <div
            onClick={() => {
              if (APP_MODE !== 'combined') return;
              const now = Date.now();
              const win = window as Window & { __qmTapCount?: number; __qmTapAt?: number };
              if (!win.__qmTapAt || now - win.__qmTapAt > 2500) {
                win.__qmTapCount = 1;
              } else {
                win.__qmTapCount = (win.__qmTapCount ?? 0) + 1;
              }
              win.__qmTapAt = now;
              if (win.__qmTapCount >= 5) {
                win.__qmTapCount = 0;
                goTab('admin');
              }
            }}
            className="border-t border-white/10 py-4 text-center text-xs text-white/60 select-none"
          >
            © {new Date().getFullYear()} {studioSettings.brandName}. All rights reserved.
          </div>
        </footer>
      </ScrollReveal>
    </div>
  );
}

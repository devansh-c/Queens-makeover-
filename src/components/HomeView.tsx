import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Heart,
  MessageCircle,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import {
  formatINR,
} from '../data/catalog';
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

  return (
    <div className="pb-24 lg:pb-12">
      {/* Slim Dismissible Promotional Banner Controlled by Admin */}
      <AnimatePresence>
        {studioSettings.promoEnabled && showPromo && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: ROYAL_EASE }}
            className="bg-[#121215] text-white border-b border-[#B88A32]/30"
          >
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 min-h-[38px] py-1.5 flex items-center justify-between gap-4 text-xs">
              <p className="text-center flex-1 text-[#F4ECE4]">
                <span className="text-[#E8D5AE] font-medium">{studioSettings.promoLabel}</span>
                <span className="mx-2 text-white/35">·</span>
                <span>
                  Use code <strong className="font-semibold text-white tracking-wider">{studioSettings.promoCode}</strong> {studioSettings.promoMessage}
                </span>
              </p>
              <button
                type="button"
                onClick={() => setShowPromo(false)}
                aria-label="Dismiss offer banner"
                className="text-white/60 hover:text-white p-1 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Split Editorial Hero with Choreographed Entrance */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E7DFD8] bg-white overflow-hidden">
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-14 flex flex-col justify-between bg-white">
            <div>
              <motion.div
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: ROYAL_EASE }}
                className="flex items-center gap-2.5 text-xs tracking-[0.2em] uppercase text-[#B88A32] font-medium"
              >
                <CrownMark className="w-4 h-4" />
                <span>{studioSettings.tagline}</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: ROYAL_EASE }}
                className="mt-5 font-serif text-[clamp(2.35rem,4.4vw,3.85rem)] leading-[1.06] font-semibold text-[#121215]"
              >
                Bridal Artistry, Royal Lehengas &amp; Atelier Cosmetics
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16, ease: ROYAL_EASE }}
                className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#524A46] max-w-xl"
              >
                Reserve master bridal makeup artists with real-time slot confirmation, rent or own
                handcrafted zardozi lehengas, and curate your vanity from our studio-tested luxury
                beauty collection.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: ROYAL_EASE }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigateToMakeupBooking()}
                  className="royal-sheen group inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors duration-200 rounded-md whitespace-nowrap"
                >
                  <span>Book Makeup Appointment</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setActiveTab('lehengas');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#121215] border border-[#D8CEC6] hover:border-[#121215] transition-colors duration-200 rounded-md whitespace-nowrap"
                >
                  <span>Browse Bridal Lehengas</span>
                </motion.button>
              </motion.div>
            </div>

            {/* Animated Quantitative Proof Bar */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.34, ease: ROYAL_EASE }}
              className="mt-10 pt-6 border-t border-[#EFE8E2] grid grid-cols-3 gap-4"
            >
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#121215] tabular-nums">
                  <AnimatedStatNumber target={2400} suffix="+" />
                </p>
                <p className="text-xs text-[#6B625D] mt-0.5">Brides Styled Since 2019</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#121215] tabular-nums">
                  <AnimatedStatNumber target={4.9} decimals={1} suffix=" / 5" />
                </p>
                <p className="text-xs text-[#6B625D] mt-0.5">Verified Client Rating</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#121215] tabular-nums">
                  <AnimatedStatNumber target={100} suffix="%" />
                </p>
                <p className="text-xs text-[#6B625D] mt-0.5">Slot-Locked Guarantee</p>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-6 flex items-stretch">
            <HeroEditorialVisual />
          </div>
        </div>
      </section>

      {/* Section 1: Featured Bridal Makeup Packages */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#EAE2DC]">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#B88A32] font-medium">
              01. Makeup Studio
            </p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#121215]">
              Featured Bridal Packages
            </h2>
          </div>
          <motion.button
            type="button"
            whileHover={{ x: 3 }}
            onClick={() => navigateToMakeupBooking()}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#BE185D] hover:text-[#9D174D] whitespace-nowrap self-start sm:self-auto"
          >
            <span>View all 8 makeup categories</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {featuredPackages.map((pkg) => (
            <StaggerItem key={pkg.id} className="flex">
              <motion.article
                whileHover={{ y: -6 }}
                transition={{ duration: 0.25, ease: ROYAL_EASE }}
                className="group bg-white border border-[#E7DFD8] hover:border-[#B88A32]/70 hover:shadow-lg transition-shadow duration-300 flex flex-col w-full"
              >
                <MakeupPackageVisual
                  palette={pkg.visualPalette}
                  category={pkg.category}
                  imageUrl={pkg.imageUrl}
                />
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#6B625D]">
                    <span className="text-[#BE185D] font-medium">{pkg.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{pkg.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pkg.venueSupport}</span>
                  </div>

                  <h3 className="mt-2 font-serif text-2xl font-semibold text-[#121215] leading-snug">
                    {pkg.name}
                  </h3>

                  <p className="mt-2.5 text-sm text-[#574F4B] leading-relaxed">
                    {pkg.description}
                  </p>

                  <ul className="mt-4 space-y-1.5 text-xs text-[#4F4743] flex-1">
                    {pkg.includedServices.slice(0, 3).map((service) => (
                      <li key={service} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#B88A32] shrink-0 mt-0.5" />
                        <span>{service}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-4 border-t border-[#F0E9E3] flex items-center justify-between gap-3">
                    {hidePrices ? (
                      <>
                        <div>
                          <p className="text-[11px] text-[#786E68]">Custom Quote</p>
                          <p className="text-sm font-semibold text-[#B88A32]">
                            Price on Request
                          </p>
                        </div>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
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
                          className="royal-sheen px-4 py-2.5 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors rounded-md whitespace-nowrap"
                        >
                          Request for Price
                        </motion.button>
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="text-[11px] text-[#786E68]">Package Price</p>
                          <p className="text-lg font-semibold text-[#121215] tabular-nums">
                            {formatINR(pkg.price)}
                          </p>
                        </div>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => navigateToMakeupBooking(pkg.id)}
                          className="royal-sheen px-4 py-2.5 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] transition-colors rounded-md whitespace-nowrap"
                        >
                          Select &amp; Book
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

      {/* Section 2: Royal Bridal Lehenga Collection */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#EAE2DC]">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#B88A32] font-medium">
              02. Bridal Couture Vault
            </p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#121215]">
              Royal Lehengas to Rent or Own
            </h2>
          </div>
          <motion.button
            type="button"
            whileHover={{ x: 3 }}
            onClick={() => {
              setActiveTab('lehengas');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#BE185D] hover:text-[#9D174D] whitespace-nowrap self-start sm:self-auto"
          >
            <span>Explore full lehenga vault</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {featuredLehengas.map((lehenga) => {
            const wished = isWishlisted(lehenga.id);
            const primaryColor = lehenga.colors[0];
            return (
              <StaggerItem key={lehenga.id} className="flex">
                <motion.article
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25, ease: ROYAL_EASE }}
                  className="group bg-white border border-[#E7DFD8] hover:border-[#B88A32]/70 hover:shadow-lg transition-shadow duration-300 flex flex-col w-full"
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
                        <Heart
                          className={`w-4 h-4 ${wished ? 'fill-[#BE185D] text-[#BE185D]' : ''}`}
                        />
                      </motion.span>
                    </motion.button>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#6B625D]">
                      <span>{lehenga.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lehenga.availabilityStatus}</span>
                    </div>

                    <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#121215]">
                      {lehenga.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#635A55]">{lehenga.embroidery}</p>

                    {hidePrices ? (
                      <>
                        <div className="mt-5 pt-4 border-t border-[#F0E9E3]">
                          <p className="text-[11px] text-[#786E68]">Rent &amp; Couture Purchase</p>
                          <p className="text-sm font-semibold text-[#B88A32] mt-0.5">
                            Price on Request
                          </p>
                        </div>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() =>
                            openPriceRequest({
                              itemType: 'lehenga',
                              itemId: lehenga.id,
                              itemName: lehenga.name,
                              itemCategory: `${lehenga.category} Lehenga`,
                              itemImageUrl: lehenga.imageUrl,
                            })
                          }
                          className="royal-sheen mt-5 w-full py-2.5 px-4 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors rounded-md"
                        >
                          Request for Price
                        </motion.button>
                      </>
                    ) : (
                      <>
                        <div className="mt-5 pt-4 border-t border-[#F0E9E3] grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-[11px] text-[#786E68]">Rent (3 Days)</p>
                            <p className="text-base font-semibold text-[#BE185D] tabular-nums">
                              {formatINR(lehenga.rentalPrice)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#786E68]">Buy Couture</p>
                            <p className="text-base font-semibold text-[#121215] tabular-nums">
                              {formatINR(lehenga.purchasePrice)}
                            </p>
                          </div>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => {
                            setActiveTab('lehengas');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="mt-5 w-full py-2.5 px-4 text-xs font-medium text-[#121215] border border-[#D8CEC6] hover:bg-[#121215] hover:text-white hover:border-[#121215] transition-colors rounded-md"
                        >
                          Check Dates &amp; Reserve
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

      {/* Section 3: Best-Selling Cosmetics & Skincare */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#EAE2DC]">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#B88A32] font-medium">
              03. Luxury Beauty Boutique
            </p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#121215]">
              Best-Selling Cosmetics &amp; Skincare
            </h2>
          </div>
          <motion.button
            type="button"
            whileHover={{ x: 3 }}
            onClick={() => {
              setActiveTab('cosmetics');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#BE185D] hover:text-[#9D174D] whitespace-nowrap self-start sm:self-auto"
          >
            <span>Shop all {cosmeticProducts.length} products</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </ScrollReveal>

        <StaggerGrid stagger={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellerCosmetics.map((product) => {
            const discountPct = Math.round(((product.mrp - product.price) / product.mrp) * 100);
            return (
              <StaggerItem key={product.id} className="flex">
                <motion.article
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25, ease: ROYAL_EASE }}
                  className="group bg-white border border-[#E7DFD8] hover:border-[#B88A32]/70 hover:shadow-lg transition-shadow duration-300 flex flex-col w-full"
                >
                  <CosmeticProductVisual
                    visualType={product.visualType}
                    accentHex={product.accentHex}
                    brand={product.brand}
                    name={product.name}
                    imageUrl={product.imageUrl}
                  />
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center justify-between text-xs text-[#6B625D]">
                      <span>{product.category}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-[#121215] font-medium">
                        <Star className="w-3.5 h-3.5 fill-[#B88A32] text-[#B88A32]" />
                        {product.rating}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-sm font-semibold text-[#121215] leading-snug line-clamp-2 font-sans">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#736963]">
                      {product.shadeOrNote} · {product.volume}
                    </p>

                    {hidePrices ? (
                      <>
                        <div className="mt-auto pt-4">
                          <span className="text-xs font-semibold text-[#B88A32]">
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
                          className="royal-sheen mt-4 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors rounded-md"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Request for Price</span>
                        </motion.button>
                      </>
                    ) : (
                      <>
                        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-2 tabular-nums">
                            <span className="text-base font-semibold text-[#121215]">
                              {formatINR(product.price)}
                            </span>
                            <span className="text-xs text-[#8C817A] line-through">
                              {formatINR(product.mrp)}
                            </span>
                            <span className="text-[11px] font-medium text-[#BE185D]">
                              {discountPct}% off
                            </span>
                          </div>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => addToCart(product.id)}
                          className="royal-sheen mt-4 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] transition-colors rounded-md"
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

      {/* Section 4: Attributable Client Testimonials */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#EAE2DC]">
        <ScrollReveal className="mb-8">
          <p className="text-xs tracking-[0.18em] uppercase text-[#B88A32] font-medium">
            04. Bride Chronicles
          </p>
          <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl font-semibold text-[#121215]">
            Trusted by Royal Brides Across India
          </h2>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {testimonials.map((t) => (
            <StaggerItem key={t.id} className="flex">
              <motion.figure
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25, ease: ROYAL_EASE }}
                className="bg-white border border-[#E7DFD8] hover:border-[#B88A32]/60 p-6 sm:p-7 flex flex-col justify-between w-full transition-colors"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-[#B88A32]" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#B88A32]" />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-sm leading-relaxed text-[#3D3633]">
                    “{t.quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-6 pt-4 border-t border-[#F0E9E3]">
                  <p className="font-serif text-lg font-semibold text-[#121215]">{t.name}</p>
                  <p className="text-xs text-[#6B625D] mt-0.5">
                    {t.event} · {t.city}
                  </p>
                  <p className="text-xs text-[#BE185D] mt-1 font-medium">{t.service}</p>
                </figcaption>
              </motion.figure>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Clean Editorial Footer with WhatsApp Consultation CTA */}
      <ScrollReveal y={16}>
        <footer className="mt-8 bg-[#121215] text-[#EDE5DD] border-t border-[#B88A32]/30">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3 text-white">
                <BrandLogo className="w-9 h-9 rounded-lg shrink-0" />
                <span className="font-serif text-2xl font-semibold tracking-[0.06em]">
                  {studioSettings.brandName}
                </span>
              </div>
              <p className="mt-2 font-serif italic text-base text-[#E8D5AE]">
                {studioSettings.tagline}
              </p>
              <p className="mt-3 text-sm text-white/70 max-w-sm leading-relaxed">
                Flagship Bridal Studio &amp; Couture Atelier · {studioSettings.studioAddress}. Open daily {studioSettings.studioHours} by appointment.
              </p>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-sm">
              <p className="text-xs tracking-[0.18em] uppercase text-[#E8D5AE] font-medium">
                Explore Atelier
              </p>
              <div className="flex flex-col items-start gap-2 text-white/75">
                <button
                  type="button"
                  onClick={() => navigateToMakeupBooking()}
                  className="hover:text-white transition-colors"
                >
                  Bridal &amp; Party Makeup Booking
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('lehengas');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors"
                >
                  Lehenga Rental &amp; Couture Purchase
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('cosmetics');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors"
                >
                  Cosmetics &amp; Skincare Boutique
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('account');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-white transition-colors"
                >
                  Track Bookings &amp; Orders
                </button>
                {APP_MODE !== 'customer' && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('admin');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-[#E8D5AE] hover:text-white transition-colors font-medium"
                  >
                    Admin Control Panel
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs tracking-[0.18em] uppercase text-[#E8D5AE] font-medium">
                Bridal Concierge
              </p>
              <p className="mt-2 text-sm text-white/75">
                Need help matching your bridal makeup &amp; lehenga schedule?
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onOpenWhatsApp}
                  className="royal-sheen inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#BE185D] hover:bg-[#9D174D] text-white rounded-md transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </motion.button>
                <PWAInstallButton variant="admin" label="Install App" />
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
            © {new Date().getFullYear()} Queens Makeover Atelier. All rights reserved.
          </div>
        </footer>
      </ScrollReveal>
    </div>
  );
}

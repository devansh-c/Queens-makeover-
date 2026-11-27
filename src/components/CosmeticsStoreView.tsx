import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { COSMETIC_CATEGORIES, formatINR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { CosmeticCategory } from '../types';
import { CosmeticProductVisual } from './BrandVisual';
import { ROYAL_EASE } from './MotionPrimitives';

type PriceRange = 'all' | 'under-1000' | '1000-1999' | '2000-plus';
type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export function CosmeticsStoreView() {
  const {
    cosmeticProducts,
    studioSettings,
    cart,
    addToCart,
    updateCartQuantity,
    toggleWishlist,
    isWishlisted,
    setCartOpen,
    openPriceRequest,
  } = useStore();
  const hidePrices = studioSettings.hidePrices;

  const [selectedCategory, setSelectedCategory] = useState<'All' | CosmeticCategory>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All Brands');
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [sortBy, setSortBy] = useState<SortMode>('featured');
  const [searchQuery, setSearchQuery] = useState('');

  const brands = useMemo(() => {
    const unique = Array.from(new Set(cosmeticProducts.map((p) => p.brand)));
    return ['All Brands', ...unique];
  }, [cosmeticProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = cosmeticProducts.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedBrand !== 'All Brands' && p.brand !== selectedBrand) return false;
      if (priceRange === 'under-1000' && p.price >= 1000) return false;
      if (priceRange === '1000-1999' && (p.price < 1000 || p.price >= 2000)) return false;
      if (priceRange === '2000-plus' && p.price < 2000) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.brand.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    else sorted.sort((a, b) => Number(Boolean(b.bestSeller)) - Number(Boolean(a.bestSeller)));
    return sorted;
  }, [selectedCategory, selectedBrand, priceRange, sortBy, searchQuery, cosmeticProducts]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedBrand('All Brands');
    setPriceRange('all');
    setSortBy('featured');
    setSearchQuery('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-28 lg:pb-16">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: ROYAL_EASE }}
        className="border-b border-[#E7DFD8] pb-6"
      >
        <p className="text-xs tracking-[0.18em] uppercase text-[#B88A32] font-medium">
          Cosmetics &amp; Skincare Store
        </p>
        <h1 className="mt-1.5 font-serif text-3xl sm:text-5xl font-semibold text-[#121215]">
          Queens Atelier Beauty Boutique
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#574F4B] max-w-2xl">
          {hidePrices
            ? 'Explore studio-tested lipsticks, HD foundations, waterproof kajals, botanical skincare, and pro brushes. Tap Request for Price on any item for instant studio rates.'
            : `Shop studio-tested lipsticks, HD foundations, waterproof kajals, botanical skincare, and pro brushes. Free shipping on orders above ${formatINR(studioSettings.freeShippingThreshold)}.`}
        </p>
      </motion.div>

      {/* Animated Category Filter Tabs */}
      <div className="mt-6 overflow-x-auto no-scrollbar pb-2">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F2ECE7] rounded-lg">
          {(['All', ...COSMETIC_CATEGORIES] as const).map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#BE185D]' : 'text-[#574F4B] hover:text-[#121215]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="cosmeticCatPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-white rounded-md shadow-xs"
                  />
                )}
                <span className="relative z-10">
                  {cat === 'All' ? `All Products (${cosmeticProducts.length})` : cat}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search, Brand, Price Range & Sort Controls */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08, ease: ROYAL_EASE }}
        className="mt-4 bg-white border border-[#E7DFD8] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center"
      >
        <div className={hidePrices ? 'lg:col-span-5 relative' : 'relative lg:col-span-4'}>
          <Search className="w-4 h-4 text-[#8C817A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search lipsticks, serum, foundation..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
          />
        </div>

        <div className={hidePrices ? 'lg:col-span-4' : 'lg:col-span-3'}>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            aria-label="Filter by brand"
            className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {!hidePrices && (
          <div className="lg:col-span-3">
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value as PriceRange)}
              aria-label="Filter by price range"
              className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
            >
              <option value="all">All Price Ranges</option>
              <option value="under-1000">Under ₹1,000</option>
              <option value="1000-1999">₹1,000 – ₹1,999</option>
              <option value="2000-plus">₹2,000 &amp; Above</option>
            </select>
          </div>
        )}

        <div className={hidePrices ? 'lg:col-span-3' : 'lg:col-span-2'}>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
            aria-label="Sort products"
            className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAF8F6] border border-[#DDD4CC] rounded-md focus:outline-none focus:border-[#BE185D]"
          >
            <option value="featured">Featured</option>
            {!hidePrices && <option value="price-asc">Price: Low to High</option>}
            {!hidePrices && <option value="price-desc">Price: High to Low</option>}
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </motion.div>

      {/* Results Count */}
      <div className="mt-5 flex items-center justify-between text-xs text-[#6B625D]">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#B88A32]" />
          Showing {filteredProducts.length} of {cosmeticProducts.length} products
        </span>
        {(selectedCategory !== 'All' ||
          selectedBrand !== 'All Brands' ||
          priceRange !== 'all' ||
          searchQuery) && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[#BE185D] font-medium hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Animated Product Grid */}
      {filteredProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-10 bg-white border border-[#E7DFD8] p-12 text-center"
        >
          <p className="font-serif text-2xl font-semibold text-[#121215]">
            No products match your filters
          </p>
          <p className="mt-2 text-sm text-[#6B625D]">
            Try broadening your price range, clearing the search term, or switching categories.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-5 py-2.5 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] rounded-md"
          >
            Show All Products
          </button>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, idx) => {
              const discountPct = Math.round(((product.mrp - product.price) / product.mrp) * 100);
              const cartEntry = cart.find((c) => c.productId === product.id);
              const wished = isWishlisted(product.id);

              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(idx * 0.035, 0.28),
                    ease: ROYAL_EASE,
                  }}
                  whileHover={{ y: -6 }}
                  className="group bg-white border border-[#E7DFD8] hover:border-[#B88A32]/70 hover:shadow-lg transition-shadow duration-300 flex flex-col"
                >
                  <div className="relative overflow-hidden">
                    <CosmeticProductVisual
                      visualType={product.visualType}
                      accentHex={product.accentHex}
                      brand={product.brand}
                      name={product.name}
                      imageUrl={product.imageUrl}
                    />
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.12 }}
                      whileTap={{ scale: 0.8 }}
                      onClick={() => toggleWishlist(product.id, product.name)}
                      aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                      className="absolute top-3 right-3 w-9 h-9 bg-white/95 border border-[#E7DFD8] rounded-full flex items-center justify-center text-[#121215] hover:text-[#BE185D] transition-colors z-20"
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

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B625D]">
                      <span className="truncate">{product.category}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-[#121215] font-medium shrink-0">
                        <Star className="w-3.5 h-3.5 fill-[#B88A32] text-[#B88A32]" />
                        {product.rating}
                        <span className="text-[#8C817A] font-normal">({product.reviewCount})</span>
                      </span>
                    </div>

                    <h2 className="mt-1.5 text-[15px] font-semibold text-[#121215] leading-snug font-sans">
                      {product.name}
                    </h2>

                    <p className="mt-1.5 text-xs text-[#574F4B] leading-relaxed line-clamp-2 flex-1">
                      {product.description}
                    </p>

                    <p className="mt-2.5 text-[11px] text-[#786E68]">
                      {product.shadeOrNote} · {product.volume}
                    </p>

                    {hidePrices ? (
                      <>
                        <div className="mt-3 pt-3 border-t border-[#F0E9E3]">
                          <span className="text-xs font-semibold text-[#B88A32]">
                            Price on Request
                          </span>
                        </div>
                        <div className="mt-4">
                          <motion.button
                            type="button"
                            disabled={!product.inStock}
                            whileTap={product.inStock ? { scale: 0.95 } : undefined}
                            onClick={() =>
                              openPriceRequest({
                                itemType: 'cosmetic',
                                itemId: product.id,
                                itemName: `${product.brand} ${product.name}`,
                                itemCategory: product.category,
                                itemImageUrl: product.imageUrl,
                              })
                            }
                            className={`w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-medium rounded-md transition-colors ${
                              product.inStock
                                ? 'royal-sheen text-white bg-[#BE185D] hover:bg-[#9D174D]'
                                : 'bg-[#F2ECE7] text-[#8C817A] cursor-not-allowed'
                            }`}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{product.inStock ? 'Request for Price' : 'Out of Stock'}</span>
                          </motion.button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="mt-3 pt-3 border-t border-[#F0E9E3] flex items-baseline gap-2 tabular-nums">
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

                        <div className="mt-4">
                          <AnimatePresence mode="wait" initial={false}>
                            {cartEntry ? (
                              <motion.div
                                key="qty-controls"
                                initial={{ opacity: 0, scale: 0.94 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.94 }}
                                transition={{ duration: 0.18 }}
                                className="flex items-center gap-2"
                              >
                                <div className="flex-1 flex items-center justify-between border border-[#121215] rounded-md h-10 px-2">
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.8 }}
                                    onClick={() =>
                                      updateCartQuantity(product.id, cartEntry.quantity - 1)
                                    }
                                    aria-label="Decrease quantity"
                                    className="p-1.5 text-[#121215] hover:text-[#BE185D]"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </motion.button>
                                  <motion.span
                                    key={cartEntry.quantity}
                                    initial={{ scale: 1.25 }}
                                    animate={{ scale: 1 }}
                                    className="text-xs font-semibold tabular-nums"
                                  >
                                    {cartEntry.quantity} in bag
                                  </motion.span>
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.8 }}
                                    onClick={() =>
                                      updateCartQuantity(product.id, cartEntry.quantity + 1)
                                    }
                                    aria-label="Increase quantity"
                                    className="p-1.5 text-[#121215] hover:text-[#BE185D]"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </motion.button>
                                </div>
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => setCartOpen(true)}
                                  className="royal-sheen px-3 h-10 text-xs font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] rounded-md whitespace-nowrap"
                                >
                                  Checkout
                                </motion.button>
                              </motion.div>
                            ) : (
                              <motion.button
                                key="add-btn"
                                type="button"
                                disabled={!product.inStock}
                                initial={{ opacity: 0, scale: 0.96 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                whileTap={product.inStock ? { scale: 0.95 } : undefined}
                                onClick={() => addToCart(product.id)}
                                className={`w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-medium rounded-md transition-colors ${
                                  product.inStock
                                    ? 'royal-sheen text-white bg-[#121215] hover:bg-[#BE185D]'
                                    : 'bg-[#F2ECE7] text-[#8C817A] cursor-not-allowed'
                                }`}
                              >
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>{product.inStock ? 'Add to Bag' : 'Out of Stock'}</span>
                              </motion.button>
                            )}
                          </AnimatePresence>
                        </div>
                      </>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

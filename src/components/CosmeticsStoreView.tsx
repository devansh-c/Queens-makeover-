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
  const [showFilters, setShowFilters] = useState(false);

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

  const activeFilterCount =
    (selectedBrand !== 'All Brands' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (sortBy !== 'featured' ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedBrand('All Brands');
    setPriceRange('all');
    setSortBy('featured');
    setSearchQuery('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-16">
      {/* Colorful Berry-Rose Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: ROYAL_EASE }}
        className="rounded-2xl bg-gradient-to-r from-[#F3E8FF] via-[#FDF2F8] to-[#FEF3C7]/60 border border-[#E9D5FF] p-6 sm:p-8"
      >
        <p className="text-xs tracking-[0.16em] uppercase text-[#7E22CE] font-semibold">
          Cosmetics &amp; Skincare Shop
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-5xl font-bold text-[#3B0A2A]">
          Queens Beauty Boutique
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5C3D4E] max-w-2xl">
          {hidePrices
            ? 'Browse lipsticks, HD foundations, kajals, and skincare. Tap Request for Price on any product.'
            : `Easy shopping for bridal beauty essentials. Free delivery on orders above ${formatINR(studioSettings.freeShippingThreshold)}.`}
        </p>
      </motion.div>

      {/* Simple Search + Filter Toggle Bar */}
      <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#9D174D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search lipstick, serum, kajal, foundation..."
            className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-[#E9D5FF] rounded-xl focus:outline-none focus:border-[#7E22CE] shadow-xs"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((p) => !p)}
          className={`inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
            showFilters || activeFilterCount > 0
              ? 'bg-[#7E22CE] text-white border-[#7E22CE]'
              : 'bg-white text-[#3B0A2A] border-[#E9D5FF] hover:border-[#7E22CE]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>
            Filter &amp; Sort{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </span>
        </button>
      </div>

      {/* Collapsible Extra Filters (Hidden by Default for Simplicity!) */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: ROYAL_EASE }}
            className="mt-3 bg-white rounded-2xl border border-[#E9D5FF] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <div>
              <label className="block text-[11px] font-semibold text-[#5C3D4E] mb-1">Brand</label>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-[#FAF5FF] border border-[#E9D5FF] rounded-xl"
              >
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            {!hidePrices && (
              <div>
                <label className="block text-[11px] font-semibold text-[#5C3D4E] mb-1">
                  Price Range
                </label>
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value as PriceRange)}
                  className="w-full px-3 py-2.5 text-xs bg-[#FAF5FF] border border-[#E9D5FF] rounded-xl"
                >
                  <option value="all">All Prices</option>
                  <option value="under-1000">Under ₹1,000</option>
                  <option value="1000-1999">₹1,000 – ₹1,999</option>
                  <option value="2000-plus">₹2,000 &amp; Above</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-[#5C3D4E] mb-1">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="w-full px-3 py-2.5 text-xs bg-[#FAF5FF] border border-[#E9D5FF] rounded-xl"
              >
                <option value="featured">Most Popular</option>
                {!hidePrices && <option value="price-asc">Price: Low to High</option>}
                {!hidePrices && <option value="price-desc">Price: High to Low</option>}
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Colorful Category Tabs */}
      <div className="mt-4 overflow-x-auto no-scrollbar pb-2">
        <div className="inline-flex items-center gap-1.5 p-1.5 bg-[#F3E8FF]/70 border border-[#E9D5FF] rounded-xl">
          {(['All', ...COSMETIC_CATEGORIES] as const).map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-white' : 'text-[#5B3D75] hover:text-[#3B0764]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="cosmeticCatPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-gradient-to-r from-[#7E22CE] to-[#BE185D] rounded-lg shadow-xs"
                  />
                )}
                <span className="relative z-10">
                  {cat === 'All' ? `All (${cosmeticProducts.length})` : cat}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Row */}
      {(selectedCategory !== 'All' || activeFilterCount > 0 || searchQuery) && (
        <div className="mt-2 flex items-center justify-between text-xs text-[#6B4A5B]">
          <span className="tabular-nums">
            Showing {filteredProducts.length} of {cosmeticProducts.length} products
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="text-[#C81E68] font-semibold hover:underline"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-8 bg-white rounded-2xl border border-[#E9D5FF] p-10 text-center">
          <p className="font-serif text-2xl font-bold text-[#3B0A2A]">No products found</p>
          <p className="mt-1.5 text-sm text-[#6B4A5B]">Try another search word or show all items.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-5 py-2.5 min-h-[44px] text-xs font-semibold text-white bg-gradient-to-r from-[#7E22CE] to-[#BE185D] rounded-xl"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <motion.div
          layout
          className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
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
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(idx * 0.03, 0.2),
                    ease: ROYAL_EASE,
                  }}
                  whileHover={{ y: -5 }}
                  className="group bg-white rounded-2xl border border-[#E9D5FF]/80 hover:border-[#BE185D]/60 hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden"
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
                      whileTap={{ scale: 0.8 }}
                      onClick={() => toggleWishlist(product.id, product.name)}
                      aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                      className="absolute top-3 right-3 w-10 h-10 bg-white/95 border border-[#F3DCE6] rounded-full flex items-center justify-center text-[#3B0A2A] hover:text-[#C81E68] transition-colors z-20 shadow-xs"
                    >
                      <Heart
                        className={`w-4 h-4 ${wished ? 'fill-[#C81E68] text-[#C81E68]' : ''}`}
                      />
                    </motion.button>
                  </div>

                  <div className="p-4 sm:p-5 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B4A5B]">
                      <span className="truncate font-semibold text-[#7E22CE]">
                        {product.category}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-[#3B0A2A] font-semibold shrink-0">
                        <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                        {product.rating}
                      </span>
                    </div>

                    <h2 className="mt-1.5 text-[15px] font-semibold text-[#3B0A2A] leading-snug font-sans">
                      {product.name}
                    </h2>

                    <p className="mt-1 text-xs text-[#6B4A5B] line-clamp-2 flex-1">
                      {product.description}
                    </p>

                    <p className="mt-2 text-[11px] text-[#7A596B]">
                      {product.shadeOrNote} · {product.volume}
                    </p>

                    {hidePrices ? (
                      <>
                        <div className="mt-3 pt-3 border-t border-[#F7E8EF]">
                          <span className="text-xs font-semibold text-[#B45309]">
                            Price on Request
                          </span>
                        </div>
                        <div className="mt-3.5">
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
                            className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 text-xs font-semibold rounded-xl transition-all ${
                              product.inStock
                                ? 'royal-sheen text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D]'
                                : 'bg-[#F5EEF2] text-[#9C7D8D] cursor-not-allowed'
                            }`}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{product.inStock ? 'Request for Price' : 'Out of Stock'}</span>
                          </motion.button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="mt-3 pt-3 border-t border-[#F7E8EF] flex items-baseline gap-2 tabular-nums">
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

                        <div className="mt-3.5">
                          {cartEntry ? (
                            <div className="flex items-center gap-2">
                              <div className="flex-1 flex items-center justify-between border border-[#C81E68] bg-[#FFF5F9] rounded-xl h-[44px] px-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateCartQuantity(product.id, cartEntry.quantity - 1)
                                  }
                                  aria-label="Decrease quantity"
                                  className="p-2 text-[#C81E68]"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-xs font-bold text-[#3B0A2A] tabular-nums">
                                  {cartEntry.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateCartQuantity(product.id, cartEntry.quantity + 1)
                                  }
                                  aria-label="Increase quantity"
                                  className="p-2 text-[#C81E68]"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => setCartOpen(true)}
                                className="royal-sheen px-3.5 h-[44px] text-xs font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] rounded-xl whitespace-nowrap"
                              >
                                Buy Now
                              </button>
                            </div>
                          ) : (
                            <motion.button
                              type="button"
                              disabled={!product.inStock}
                              whileTap={product.inStock ? { scale: 0.95 } : undefined}
                              onClick={() => addToCart(product.id)}
                              className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 text-xs font-semibold rounded-xl transition-all ${
                                product.inStock
                                  ? 'royal-sheen text-white bg-gradient-to-r from-[#7E22CE] to-[#BE185D] hover:from-[#6B21A8] hover:to-[#9D174D]'
                                  : 'bg-[#F5EEF2] text-[#9C7D8D] cursor-not-allowed'
                              }`}
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>{product.inStock ? 'Add to Bag' : 'Out of Stock'}</span>
                            </motion.button>
                          )}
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

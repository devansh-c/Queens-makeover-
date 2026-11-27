import React from 'react';
import { motion } from 'motion/react';
import {
  CalendarHeart,
  Home,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  User,
  Gem,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppTab } from '../types';
import { BrandLogo } from './BrandVisual';

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', mobileLabel: 'Home', icon: Home },
  { id: 'makeup', label: 'Makeup', mobileLabel: 'Makeup', icon: CalendarHeart },
  { id: 'lehengas', label: 'Lehengas', mobileLabel: 'Lehengas', icon: Gem },
  { id: 'cosmetics', label: 'Cosmetics', mobileLabel: 'Shop', icon: Sparkles },
  { id: 'account', label: 'Bookings', mobileLabel: 'Account', icon: User },
];

export function TopHeader() {
  const {
    activeTab,
    setActiveTab,
    cartCount,
    setCartOpen,
    currentUser,
    studioSettings,
    openPriceRequest,
  } = useStore();

  const handleNav = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E9E2DC]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-[#121215] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BE185D]"
        >
          <BrandLogo className="w-8 h-8 rounded-lg shadow-xs shrink-0" />
          <span className="font-serif text-xl sm:text-2xl font-semibold tracking-[0.06em]">
            {studioSettings.brandName}
          </span>
        </motion.button>

        {/* Zone 2: 5 Clean Single-Line Nav Links with Shared-Element Gliding Underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const displayLabel =
              item.id === 'account' && currentUser
                ? currentUser.name.split(' ')[0]
                : item.label;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleNav(item.id)}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BE185D] ${
                  isActive
                    ? 'text-[#BE185D]'
                    : 'text-[#4B4542] hover:text-[#121215]'
                }`}
              >
                {displayLabel}
                {isActive && (
                  <motion.span
                    layoutId="desktopNavUnderline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute left-0 right-0 -bottom-[13px] h-[2px] bg-[#BE185D]"
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          {studioSettings.hidePrices ? (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={() =>
                openPriceRequest({
                  itemType: 'general',
                  itemId: 'general-inquiry',
                  itemName: 'Bridal Makeup, Lehenga & Cosmetics Quote',
                  itemCategory: 'General Price Inquiry',
                })
              }
              aria-label="Request for price quote"
              className="royal-sheen inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#BE185D] hover:bg-[#9D174D] transition-colors duration-200 rounded-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BE185D]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Request Price</span>
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="royal-sheen inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#121215] hover:bg-[#BE185D] transition-colors duration-200 rounded-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BE185D]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag</span>
              <motion.span
                key={cartCount}
                initial={{ scale: 1.45, color: '#FFFFFF' }}
                animate={{ scale: 1, color: '#E8D5AE' }}
                transition={{ type: 'spring', stiffness: 480, damping: 20 }}
                className="tabular-nums inline-block"
              >
                ({cartCount})
              </motion.span>
            </motion.button>
          )}
        </div>
      </div>
    </header>
  );
}

export function BottomNavigation() {
  const { activeTab, setActiveTab, userAppointments, userLehengaBookings, userOrders } = useStore();
  const totalBookings =
    userAppointments.length + userLehengaBookings.length + userOrders.length;

  const handleNav = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/98 backdrop-blur-md border-t border-[#E9E2DC] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={() => handleNav(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                isActive ? 'text-[#BE185D]' : 'text-[#6B625D] hover:text-[#121215]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileBottomIndicator"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute top-0 left-4 right-4 h-[2px] bg-[#BE185D]"
                />
              )}
              <motion.div
                animate={{ y: isActive ? -2 : 0, scale: isActive ? 1.08 : 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                className="relative"
              >
                <Icon className="w-5 h-5" />
                {item.id === 'account' && totalBookings > 0 && (
                  <motion.span
                    key={totalBookings}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 text-[10px] font-semibold bg-[#BE185D] text-white rounded-full flex items-center justify-center tabular-nums"
                  >
                    {totalBookings}
                  </motion.span>
                )}
              </motion.div>
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}

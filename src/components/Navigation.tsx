import React from 'react';
import { motion } from 'motion/react';
import {
  Bell,
  CalendarHeart,
  Gem,
  Home,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  User,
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
  { id: 'cosmetics', label: 'Shop', mobileLabel: 'Shop', icon: Sparkles },
  { id: 'account', label: 'My Orders', mobileLabel: 'Orders', icon: User },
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
    unreadNotificationCount,
    setNotificationsDrawerOpen,
  } = useStore();

  const handleNav = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9FB]/95 backdrop-blur-md border-b border-[#F3DCE6] shadow-[0_2px_14px_rgba(190,24,93,0.06)] pt-[env(safe-area-inset-top,0px)]">
      {/* Subtle Royal Rose-Gold Accent Line */}
      <div
        className="h-[2.5px] w-full bg-gradient-to-r from-[#BE185D] via-[#D97706] to-[#BE185D]"
        aria-hidden="true"
      />
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 h-[60px] sm:h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleNav('home')}
          className="min-w-0 flex items-center gap-1.5 sm:gap-2.5 text-[#3B0A2A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E68]"
        >
          <BrandLogo className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg shadow-xs shrink-0" />
          <span className="font-serif text-[15px] sm:text-xl lg:text-2xl font-bold tracking-[0.03em] sm:tracking-[0.05em] truncate">
            {studioSettings.brandName}
          </span>
        </motion.button>

        {/* Zone 2: 5 Clean Single-Line Nav Links (Tablets & Laptops) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-4 lg:gap-7 text-xs lg:text-sm font-medium"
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
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E68] ${
                  isActive
                    ? 'text-[#C81E68] font-semibold'
                    : 'text-[#5C3D4E] hover:text-[#3B0A2A]'
                }`}
              >
                {displayLabel}
                {isActive && (
                  <motion.span
                    layoutId="desktopNavUnderline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute left-0 right-0 -bottom-[13px] h-[2.5px] rounded-full bg-gradient-to-r from-[#C81E68] to-[#D97706]"
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Zone 3: Notification Bell + Primary Action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setNotificationsDrawerOpen(true)}
            aria-label={`Open notifications${unreadNotificationCount > 0 ? ` (${unreadNotificationCount} unread)` : ''}`}
            className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#F3DCE6] bg-white hover:bg-[#FFF1F6] text-[#3B0A2A] hover:text-[#BE185D] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E68]"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#BE185D] text-white text-[10px] font-bold flex items-center justify-center shadow-xs tabular-nums">
                {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
              </span>
            )}
          </motion.button>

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
              className="royal-sheen inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 min-h-[38px] sm:min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all duration-200 rounded-xl shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E68]"
            >
              <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="sm:hidden">Price</span>
              <span className="hidden sm:inline">Request Price</span>
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="royal-sheen inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 min-h-[38px] sm:min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] transition-all duration-200 rounded-xl shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E68]"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Bag</span>
              <motion.span
                key={cartCount}
                initial={{ scale: 1.4, color: '#FFFFFF' }}
                animate={{ scale: 1, color: '#FEF08A' }}
                transition={{ type: 'spring', stiffness: 480, damping: 20 }}
                className="tabular-nums inline-block font-bold"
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
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#F3DCE6] shadow-[0_-4px_20px_rgba(190,24,93,0.07)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-[62px] max-w-lg mx-auto px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={() => handleNav(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                isActive ? 'text-[#C81E68]' : 'text-[#7A596B] hover:text-[#3B0A2A]'
              }`}
            >
              <motion.div
                animate={{ y: isActive ? -1 : 0, scale: isActive ? 1.05 : 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className={`relative px-3 py-1 rounded-xl transition-colors ${
                  isActive ? 'bg-[#FCE7F3]' : ''
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                {item.id === 'account' && totalBookings > 0 && (
                  <motion.span
                    key={totalBookings}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    className="absolute -top-1 right-0.5 min-w-[16px] h-4 px-1 text-[10px] font-bold bg-[#C81E68] text-white rounded-full flex items-center justify-center tabular-nums"
                  >
                    {totalBookings}
                  </motion.span>
                )}
              </motion.div>
              <span
                className={`text-[10.5px] leading-none whitespace-nowrap ${
                  isActive ? 'font-bold text-[#C81E68]' : 'font-medium'
                }`}
              >
                {item.mobileLabel}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}

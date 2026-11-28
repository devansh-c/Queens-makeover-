import React, { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { APP_MODE } from './firebase';
import { StoreProvider, useStore } from './context/StoreContext';
import { BottomNavigation, TopHeader } from './components/Navigation';
import { HomeView } from './components/HomeView';
import { MakeupBookingView } from './components/MakeupBookingView';
import { LehengaCatalogView } from './components/LehengaCatalogView';
import { CosmeticsStoreView } from './components/CosmeticsStoreView';
import { AccountView } from './components/AccountView';
import { AdminPanelView } from './components/AdminPanelView';
import { CartDrawer } from './components/CartDrawer';
import { RequestPriceModal } from './components/RequestPriceModal';
import { WhatsAppConcierge } from './components/WhatsAppConcierge';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/PWAWidgets';
import { ROYAL_EASE, ScrollProgressBar } from './components/MotionPrimitives';
import { CustomerAuthGate } from './components/CustomerAuthGate';
import { SplashScreen } from './components/SplashScreen';

function QueensMakeoverShell() {
  const { activeTab, toast, currentUser } = useStore();
  const [whatsAppOpen, setWhatsAppOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const isStandaloneAdmin = APP_MODE === 'admin';
  const effectiveTab = isStandaloneAdmin
    ? 'admin'
    : APP_MODE === 'customer' && activeTab === 'admin'
      ? 'home'
      : activeTab;
  const isAdminScreen = effectiveTab === 'admin';
  const showCustomerGate = !isAdminScreen && !currentUser;

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9FB] text-[#24101C]">
      <AnimatePresence>
        {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      </AnimatePresence>

      {showCustomerGate ? (
        <CustomerAuthGate />
      ) : (
        <>
          {!isAdminScreen && <TopHeader />}
          {!isAdminScreen && <ScrollProgressBar />}

          <main className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={effectiveTab}
                initial={{ opacity: 0, y: 12, scale: 0.995 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.995 }}
                transition={{ duration: 0.24, ease: ROYAL_EASE }}
              >
                {effectiveTab === 'home' && (
                  <HomeView onOpenWhatsApp={() => setWhatsAppOpen(true)} />
                )}
                {effectiveTab === 'makeup' && <MakeupBookingView />}
                {effectiveTab === 'lehengas' && <LehengaCatalogView />}
                {effectiveTab === 'cosmetics' && <CosmeticsStoreView />}
                {effectiveTab === 'account' && <AccountView />}
                {effectiveTab === 'admin' && <AdminPanelView />}
              </motion.div>
            </AnimatePresence>
          </main>

          {!isAdminScreen && <BottomNavigation />}
          {!isAdminScreen && <CartDrawer />}
          {!isAdminScreen && <RequestPriceModal />}
          {!isAdminScreen && (
            <WhatsAppConcierge isOpen={whatsAppOpen} onToggle={setWhatsAppOpen} />
          )}
        </>
      )}

      <OfflineIndicator />

      {/* Spring-Animated Royal Toast Confirmation */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-[#4C0D36] to-[#9D174D] text-white border border-[#FDE68A]/50 px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs font-medium max-w-[90vw]"
          >
            <motion.span
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
            >
              <CheckCircle2 className="w-4 h-4 text-[#FDE68A] shrink-0" />
            </motion.span>
            <span className="truncate">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <StoreProvider>
          <QueensMakeoverShell />
        </StoreProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

import React, { Suspense, lazy, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { APP_MODE } from './firebase';
import { StoreProvider, useStore } from './context/StoreContext';
import { BottomNavigation, TopHeader } from './components/Navigation';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/PWAWidgets';
import { ROYAL_EASE, ScrollProgressBar } from './components/MotionPrimitives';
import { SplashScreen } from './components/SplashScreen';

// Lazy-load views so Customer/Admin/Login each parse only the code needed on boot
const HomeView = lazy(() =>
  import('./components/HomeView').then((m) => ({ default: m.HomeView }))
);
const CustomerAuthGate = lazy(() =>
  import('./components/CustomerAuthGate').then((m) => ({ default: m.CustomerAuthGate }))
);
const MakeupBookingView = lazy(() =>
  import('./components/MakeupBookingView').then((m) => ({ default: m.MakeupBookingView }))
);
const LehengaCatalogView = lazy(() =>
  import('./components/LehengaCatalogView').then((m) => ({ default: m.LehengaCatalogView }))
);
const CosmeticsStoreView = lazy(() =>
  import('./components/CosmeticsStoreView').then((m) => ({ default: m.CosmeticsStoreView }))
);
const AccountView = lazy(() =>
  import('./components/AccountView').then((m) => ({ default: m.AccountView }))
);
const AdminPanelView = lazy(() =>
  import('./components/AdminPanelView').then((m) => ({ default: m.AdminPanelView }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const RequestPriceModal = lazy(() =>
  import('./components/RequestPriceModal').then((m) => ({ default: m.RequestPriceModal }))
);
const WhatsAppConcierge = lazy(() =>
  import('./components/WhatsAppConcierge').then((m) => ({ default: m.WhatsAppConcierge }))
);
const ForegroundPushBanner = lazy(() =>
  import('./components/CustomerNotificationCenter').then((m) => ({
    default: m.ForegroundPushBanner,
  }))
);
const CustomerNotificationDrawer = lazy(() =>
  import('./components/CustomerNotificationCenter').then((m) => ({
    default: m.CustomerNotificationDrawer,
  }))
);

function ViewFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center px-6">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#BE185D]/25 border-t-[#BE185D] animate-spin" />
        <p className="text-xs font-medium text-[#7A596B]">Loading Queens Makeover…</p>
      </div>
    </div>
  );
}

function QueensMakeoverShell() {
  const { activeTab, toast, currentUser, cartOpen, priceRequestTarget } = useStore();
  const [whatsAppOpen, setWhatsAppOpen] = useState(false);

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
      <SplashScreen />

      {showCustomerGate ? (
        <Suspense fallback={<ViewFallback />}>
          <CustomerAuthGate />
        </Suspense>
      ) : (
        <>
          {!isAdminScreen && <TopHeader />}
          {!isAdminScreen && <ScrollProgressBar />}

          <main className="flex-1">
            <Suspense fallback={<ViewFallback />}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={effectiveTab}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: ROYAL_EASE }}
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
            </Suspense>
          </main>

          {!isAdminScreen && <BottomNavigation />}
          {!isAdminScreen && (
            <Suspense fallback={null}>
              <ForegroundPushBanner />
              <CustomerNotificationDrawer />
              {cartOpen && <CartDrawer />}
              {priceRequestTarget && <RequestPriceModal />}
              <WhatsAppConcierge isOpen={whatsAppOpen} onToggle={setWhatsAppOpen} />
            </Suspense>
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
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2, ease: ROYAL_EASE }}
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-[#4C0D36] to-[#9D174D] text-white border border-[#FDE68A]/50 px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs font-medium max-w-[90vw]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#FDE68A] shrink-0" />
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

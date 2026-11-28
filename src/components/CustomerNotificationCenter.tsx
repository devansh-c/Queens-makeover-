import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BellOff,
  BellRing,
  CalendarHeart,
  Check,
  Copy,
  Gift,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PushNotificationCampaign } from '../types';
import { ROYAL_EASE } from './MotionPrimitives';

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function ForegroundPushBanner() {
  const { activePushBanner, dismissPushBanner, setActiveTab, showToast } = useStore();

  useEffect(() => {
    if (!activePushBanner) return;
    const t = window.setTimeout(dismissPushBanner, 9000);
    return () => window.clearTimeout(t);
  }, [activePushBanner, dismissPushBanner]);

  const handleOpen = (n: PushNotificationCampaign) => {
    if (n.promoCode && navigator.clipboard) {
      void navigator.clipboard.writeText(n.promoCode).catch(() => {});
      showToast(`Promo code ${n.promoCode} copied!`);
    }
    setActiveTab(n.targetTab || 'home');
    dismissPushBanner();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {activePushBanner && (
        <motion.div
          key={activePushBanner.id}
          role="alert"
          initial={{ opacity: 0, y: -24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -18, scale: 0.98 }}
          transition={{ duration: 0.24, ease: ROYAL_EASE }}
          className="fixed top-[calc(4.5rem+env(safe-area-inset-top,0px))] sm:top-[calc(5rem+env(safe-area-inset-top,0px))] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md rounded-2xl bg-gradient-to-br from-[#3B0A2A] via-[#6B1246] to-[#26071B] text-white border border-[#FDE68A]/45 shadow-[0_20px_50px_rgba(38,7,27,0.45)] p-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/12 border border-[#FDE68A]/35 flex items-center justify-center shrink-0">
              {activePushBanner.type === 'appointment_reminder' ? (
                <CalendarHeart className="w-5 h-5 text-[#FDE68A]" />
              ) : (
                <Gift className="w-5 h-5 text-[#FDE68A]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#FDE68A]">
                  {activePushBanner.type === 'appointment_reminder'
                    ? 'Appointment Reminder'
                    : 'Exclusive Studio Offer'}
                </span>
                <button
                  type="button"
                  onClick={dismissPushBanner}
                  aria-label="Dismiss alert"
                  className="text-white/70 hover:text-white p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-0.5 font-serif text-base font-bold leading-snug text-white">
                {activePushBanner.title}
              </p>
              <p className="mt-1 text-xs text-[#FCE7F3]/90 leading-relaxed">
                {activePushBanner.body}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {activePushBanner.promoCode && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FDE68A]/18 border border-[#FDE68A]/45 text-[11px] font-bold tracking-wider text-[#FDE68A]">
                    <Tag className="w-3 h-3" />
                    {activePushBanner.promoCode}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleOpen(activePushBanner)}
                  className="ml-auto px-3.5 py-1.5 rounded-lg bg-[#FDE68A] text-[#3B0A2A] hover:bg-[#FEF08A] text-xs font-bold transition-colors"
                >
                  {activePushBanner.type === 'appointment_reminder'
                    ? 'View Booking'
                    : activePushBanner.promoCode
                      ? 'Copy Code & Shop'
                      : 'Explore Now'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CustomerNotificationDrawer() {
  const {
    notificationsDrawerOpen,
    setNotificationsDrawerOpen,
    fcmPermission,
    fcmToken,
    notificationPrefs,
    customerNotifications,
    enablePushNotifications,
    updateNotificationPrefs,
    markNotificationsRead,
    setActiveTab,
    showToast,
  } = useStore();

  const [enabling, setEnabling] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (notificationsDrawerOpen) {
      markNotificationsRead();
    }
  }, [notificationsDrawerOpen, markNotificationsRead]);

  const handleEnable = async () => {
    setEnabling(true);
    await enablePushNotifications();
    setEnabling(false);
  };

  const handleCopyCode = (id: string, code: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedId(id);
    showToast(`Promo code ${code} copied!`);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleOpenNotif = (n: PushNotificationCampaign) => {
    if (n.promoCode && navigator.clipboard) {
      void navigator.clipboard.writeText(n.promoCode).catch(() => {});
      showToast(`Code ${n.promoCode} copied — apply at checkout!`);
    }
    setActiveTab(n.targetTab || 'home');
    setNotificationsDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {notificationsDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setNotificationsDrawerOpen(false)}
            className="fixed inset-0 bg-[#24101C]/50"
          />

          <motion.aside
            role="dialog"
            aria-label="Studio notifications and alerts"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: ROYAL_EASE }}
            className="relative z-10 w-full max-w-md bg-[#FFF9FB] h-full flex flex-col shadow-2xl border-l border-[#F3DCE6]"
          >
            {/* Header */}
            <div className="px-5 pt-[max(1rem,env(safe-area-inset-top,0px))] pb-4 bg-gradient-to-r from-[#3B0A2A] to-[#831843] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/12 border border-[#FDE68A]/35 flex items-center justify-center">
                  <BellRing className="w-4 h-4 text-[#FDE68A]" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold leading-tight">
                    Reminders &amp; VIP Offers
                  </h2>
                  <p className="text-[11px] text-[#FDE68A]/90">
                    Firebase Cloud Messaging Push Alerts
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotificationsDrawerOpen(false)}
                aria-label="Close notifications"
                className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Push Opt-in & Preferences Card */}
            <div className="p-4 border-b border-[#F3DCE6] bg-white space-y-3">
              {notificationPrefs.enabled && fcmPermission === 'granted' ? (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#FDF2F8] border border-[#FBCFE8]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#9D174D]">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>
                      {fcmToken
                        ? 'FCM Push Alerts Active on This Device'
                        : 'Device Push Alerts Active'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void updateNotificationPrefs({ enabled: false })}
                    className="text-[11px] font-medium text-[#7A596B] hover:text-[#9D174D]"
                  >
                    Pause
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-gradient-to-br from-[#FFF1F6] to-[#FFFBEB] border border-[#F3D3E2] p-3.5 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <Bell className="w-4 h-4 text-[#BE185D] shrink-0 mt-0.5" />
                    <div className="text-xs text-[#4A2538]">
                      <p className="font-bold text-[#3B0A2A]">
                        Get Instant Appointment Reminders &amp; VIP Offers
                      </p>
                      <p className="text-[11px] text-[#6E445A] mt-0.5">
                        Never miss your bridal makeup slot or seasonal lehenga &amp; cosmetics
                        discounts.
                      </p>
                    </div>
                  </div>
                  {fcmPermission === 'denied' ? (
                    <p className="text-[11px] text-[#9D174D] flex items-center gap-1.5">
                      <BellOff className="w-3.5 h-3.5 shrink-0" />
                      Notifications are blocked in your browser settings. Allow notifications for
                      this site and try again.
                    </p>
                  ) : (
                    <button
                      type="button"
                      disabled={enabling}
                      onClick={handleEnable}
                      className="w-full py-2.5 min-h-[42px] rounded-xl bg-gradient-to-r from-[#BE185D] to-[#DB2777] hover:from-[#9D174D] hover:to-[#BE185D] text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-60"
                    >
                      {enabling ? 'Connecting Device…' : 'Enable Push Notifications'}
                    </button>
                  )}
                </div>
              )}

              {/* Preference Toggles */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void updateNotificationPrefs({
                      appointmentReminders: !notificationPrefs.appointmentReminders,
                    })
                  }
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left text-xs transition-colors ${
                    notificationPrefs.appointmentReminders
                      ? 'bg-[#FFF1F6] border-[#BE185D]/45 text-[#3B0A2A]'
                      : 'bg-[#FAF8F6] border-[#E7DFD8] text-[#7A596B]'
                  }`}
                >
                  <span className="font-medium truncate">Booking Reminders</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      notificationPrefs.appointmentReminders ? 'bg-[#BE185D]' : 'bg-[#D6CBC2]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void updateNotificationPrefs({
                      exclusiveOffers: !notificationPrefs.exclusiveOffers,
                    })
                  }
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left text-xs transition-colors ${
                    notificationPrefs.exclusiveOffers
                      ? 'bg-[#FFFBEB] border-[#D97706]/45 text-[#3B0A2A]'
                      : 'bg-[#FAF8F6] border-[#E7DFD8] text-[#7A596B]'
                  }`}
                >
                  <span className="font-medium truncate">Exclusive Offers</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      notificationPrefs.exclusiveOffers ? 'bg-[#D97706]' : 'bg-[#D6CBC2]'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Notification Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {customerNotifications.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF1F6] border border-[#F3DCE6] flex items-center justify-center text-[#BE185D]">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <p className="mt-3 font-serif text-lg font-semibold text-[#3B0A2A]">
                    No Notifications Yet
                  </p>
                  <p className="mt-1 text-xs text-[#7A596B] max-w-xs mx-auto">
                    Your upcoming bridal appointment reminders and Queens Makeover exclusive offers
                    will appear here automatically.
                  </p>
                </div>
              ) : (
                customerNotifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-2xl bg-white border border-[#F3DCE6] p-4 shadow-2xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            n.type === 'appointment_reminder'
                              ? 'bg-[#FDF2F8] text-[#BE185D]'
                              : 'bg-[#FEF3C7] text-[#B45309]'
                          }`}
                        >
                          {n.type === 'appointment_reminder' ? (
                            <CalendarHeart className="w-4 h-4" />
                          ) : (
                            <Gift className="w-4 h-4" />
                          )}
                        </span>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9D174D]">
                            {n.type === 'appointment_reminder'
                              ? 'Appointment Reminder'
                              : 'Exclusive Offer'}
                          </p>
                          <p className="text-[11px] text-[#7A596B]">
                            {formatRelativeTime(n.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-serif text-base font-bold text-[#3B0A2A] leading-snug">
                        {n.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#5C3D4E] leading-relaxed">{n.body}</p>
                    </div>

                    {(n.appointmentDate || n.appointmentTime) && (
                      <div className="text-[11px] font-medium text-[#9D174D] bg-[#FFF1F6] px-3 py-1.5 rounded-lg inline-block">
                        {n.appointmentDate}
                        {n.appointmentTime ? ` · ${n.appointmentTime}` : ''}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {n.promoCode && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(n.id, n.promoCode)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[11px] font-bold tracking-wider text-[#92400E]"
                        >
                          {copiedId === n.id ? (
                            <Check className="w-3 h-3 text-[#15803D]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{n.promoCode}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenNotif(n)}
                        className="ml-auto px-3 py-1.5 rounded-lg bg-[#3B0A2A] hover:bg-[#BE185D] text-white text-xs font-semibold transition-colors"
                      >
                        {n.type === 'appointment_reminder' ? 'Open My Bookings' : 'View Now'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function NotificationOptInStrip() {
  const { fcmPermission, notificationPrefs, enablePushNotifications } = useStore();
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);

  if (
    dismissed ||
    fcmPermission === 'unsupported' ||
    fcmPermission === 'denied' ||
    (notificationPrefs.enabled && fcmPermission === 'granted')
  ) {
    return null;
  }

  const handleTurnOn = async () => {
    setBusy(true);
    await enablePushNotifications();
    setBusy(false);
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#3B0A2A] via-[#6B1246] to-[#831843] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#FDE68A]/30 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/12 border border-[#FDE68A]/35 flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5 text-[#FDE68A]" />
          </div>
          <div>
            <p className="font-serif text-lg font-bold leading-snug text-white">
              Never Miss Your Bridal Appointment or VIP Discounts
            </p>
            <p className="text-xs text-[#FCE7F3]/90 mt-0.5">
              Turn on Queens Makeover push alerts for timely makeup reminders &amp; exclusive
              festive offers.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={busy}
            onClick={handleTurnOn}
            className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#FDE68A] hover:bg-[#FEF08A] text-[#3B0A2A] text-xs font-bold whitespace-nowrap transition-colors disabled:opacity-60"
          >
            {busy ? 'Enabling…' : 'Enable Push Alerts'}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss notification prompt"
            className="p-2 text-white/70 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

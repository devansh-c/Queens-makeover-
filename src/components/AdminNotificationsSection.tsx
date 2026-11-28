import React, { useMemo, useState } from 'react';
import {
  BellRing,
  CalendarHeart,
  Check,
  Copy,
  Gift,
  KeyRound,
  MessageCircle,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { formatDisplayDate } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { MakeupAppointment, PushNotificationCampaign } from '../types';

const OFFER_TEMPLATES = [
  {
    label: 'Bridal Season 15% Off',
    title: 'Bridal Season Royal Offer — Flat 15% Off',
    body: 'Book your HD or Airbrush Bridal Makeup this week and enjoy 15% off luxury cosmetics + complimentary lehenga fitting!',
    targetTab: 'makeup' as const,
  },
  {
    label: 'New Designer Lehengas',
    title: 'New Couture Bridal Lehengas Just Arrived',
    body: 'Fresh Velvet & Zardozi bridal lehengas are now open for wedding date reservations. Reserve your favorite before dates fill up!',
    targetTab: 'lehengas' as const,
  },
  {
    label: 'Cosmetics Flash Deal',
    title: 'VIP Beauty Boutique Offer Inside',
    body: 'Stock up on studio-tested lipsticks, foundations & skincare with our exclusive customer discount code.',
    targetTab: 'cosmetics' as const,
  },
];

export function AdminNotificationsSection() {
  const {
    appointments,
    fcmDevices,
    pushNotifications,
    studioSettings,
    updateStudioSettings,
    sendExclusiveOfferNotification,
    sendAppointmentReminderNotification,
    deletePushNotification,
    deleteFcmDevice,
    showToast,
  } = useStore();

  // Exclusive Offer composer state
  const [offerTitle, setOfferTitle] = useState('');
  const [offerBody, setOfferBody] = useState('');
  const [offerPromo, setOfferPromo] = useState(studioSettings.promoCode || '');
  const [offerTab, setOfferTab] = useState<PushNotificationCampaign['targetTab']>('cosmetics');
  const [sendingOffer, setSendingOffer] = useState(false);

  // Custom Appointment Reminder state
  const [customRemPhone, setCustomRemPhone] = useState('');
  const [customRemName, setCustomRemName] = useState('');
  const [customRemDate, setCustomRemDate] = useState('');
  const [customRemTime, setCustomRemTime] = useState('');
  const [customRemMsg, setCustomRemMsg] = useState('');
  const [sendingRemId, setSendingRemId] = useState<string | null>(null);

  // FCM VAPID Key config
  const [vapidInput, setVapidInput] = useState(studioSettings.fcmVapidKey ?? '');
  const [copiedDeviceId, setCopiedDeviceId] = useState<string | null>(null);

  const upcomingAppointments = useMemo(() => {
    const todayISO = new Date().toISOString().slice(0, 10);
    return appointments
      .filter((a) => a.status !== 'Cancelled' && a.status !== 'Completed' && a.date >= todayISO)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [appointments]);

  const fcmTokenCount = useMemo(
    () => fcmDevices.filter((d) => d.hasFcmToken && d.token).length,
    [fcmDevices]
  );
  const remindersSentCount = useMemo(
    () => pushNotifications.filter((n) => n.type === 'appointment_reminder').length,
    [pushNotifications]
  );
  const offersSentCount = useMemo(
    () => pushNotifications.filter((n) => n.type === 'exclusive_offer').length,
    [pushNotifications]
  );

  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingOffer(true);
    const res = await sendExclusiveOfferNotification({
      title: offerTitle,
      body: offerBody,
      promoCode: offerPromo,
      targetTab: offerTab,
    });
    setSendingOffer(false);
    if (res.ok) {
      setOfferTitle('');
      setOfferBody('');
    }
  };

  const handleQuickAppointmentReminder = async (appt: MakeupAppointment) => {
    setSendingRemId(appt.bookingId);
    await sendAppointmentReminderNotification({
      appointment: appt,
      title: `Appointment Reminder · ${formatDisplayDate(appt.date)}`,
      body: `Hi ${appt.customerName.split(' ')[0]}, your ${appt.packageName} appointment is confirmed for ${formatDisplayDate(appt.date)} at ${appt.timeSlot} (${appt.venueType}). We look forward to seeing you at ${studioSettings.brandName}!`,
    });
    setSendingRemId(null);
  };

  const handleCustomReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingRemId('custom');
    const res = await sendAppointmentReminderNotification({
      title: customRemDate
        ? `Appointment Reminder · ${formatDisplayDate(customRemDate)}`
        : 'Upcoming Studio Appointment Reminder',
      body: customRemMsg,
      customerPhone: customRemPhone,
      customerName: customRemName,
      appointmentDate: customRemDate,
      appointmentTime: customRemTime,
    });
    setSendingRemId(null);
    if (res.ok) {
      setCustomRemMsg('');
      setCustomRemPhone('');
      setCustomRemName('');
      setCustomRemDate('');
      setCustomRemTime('');
    }
  };

  const handleSaveVapid = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudioSettings({ fcmVapidKey: vapidInput.trim() });
  };

  const handleCopyToken = (deviceId: string, token: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(token).catch(() => {});
    }
    setCopiedDeviceId(deviceId);
    showToast('FCM Device Token copied');
    window.setTimeout(() => setCopiedDeviceId(null), 1800);
  };

  const buildWhatsAppReminderUrl = (appt: MakeupAppointment) => {
    const cleanPhone = appt.customerPhone.replace(/\D/g, '');
    const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const text = `Namaste ${appt.customerName}! Reminder from ${studioSettings.brandName}: Your ${appt.packageName} appointment (${appt.bookingId}) is scheduled for ${formatDisplayDate(appt.date)} at ${appt.timeSlot}. See you soon!`;
    return `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#121215]">
          Push Alerts, Reminders &amp; Exclusive Offers (FCM)
        </h1>
        <p className="text-xs text-[#6B625D] mt-1">
          Send appointment reminders and promotional offers directly to customers&apos; devices via
          Firebase Cloud Messaging and live push alerts.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E7DFD8] p-4 rounded-xl">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#6B625D]">
              Subscribed Devices
            </span>
            <Smartphone className="w-4 h-4 text-[#BE185D]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#121215] tabular-nums">
            {fcmDevices.length}
          </p>
          <p className="text-[11px] text-[#6B625D] mt-0.5">
            {fcmTokenCount} with Firebase FCM Web Push token
          </p>
        </div>

        <div className="bg-white border border-[#E7DFD8] p-4 rounded-xl">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#6B625D]">
              Exclusive Offers Sent
            </span>
            <Gift className="w-4 h-4 text-[#B88A32]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#121215] tabular-nums">
            {offersSentCount}
          </p>
          <p className="text-[11px] text-[#6B625D] mt-0.5">Broadcast to opted-in customers</p>
        </div>

        <div className="bg-white border border-[#E7DFD8] p-4 rounded-xl">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#6B625D]">
              Reminders Sent
            </span>
            <CalendarHeart className="w-4 h-4 text-[#BE185D]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#121215] tabular-nums">
            {remindersSentCount}
          </p>
          <p className="text-[11px] text-[#6B625D] mt-0.5">
            {upcomingAppointments.length} upcoming bookings ready
          </p>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Broadcast Exclusive Offer */}
        <form
          onSubmit={handleSendOffer}
          className="lg:col-span-6 bg-white border border-[#E7DFD8] rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
              <Gift className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#121215]">
                Broadcast Exclusive Offer
              </h2>
              <p className="text-xs text-[#6B625D]">
                Pushes an instant offer notification to all opted-in customer devices.
              </p>
            </div>
          </div>

          {/* Quick Templates */}
          <div className="flex flex-wrap gap-2">
            {OFFER_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setOfferTitle(tpl.title);
                  setOfferBody(tpl.body);
                  setOfferTab(tpl.targetTab);
                  if (!offerPromo && studioSettings.promoCode) {
                    setOfferPromo(studioSettings.promoCode);
                  }
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF8F6] hover:bg-[#FDF2F8] border border-[#E7DFD8] hover:border-[#FBCFE8] text-[11px] font-medium text-[#3B0A2A] transition-colors"
              >
                <Sparkles className="w-3 h-3 text-[#BE185D]" />
                <span>{tpl.label}</span>
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#121215] mb-1">
              Offer Headline *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={offerTitle}
              onChange={(e) => setOfferTitle(e.target.value)}
              placeholder="e.g., Festive Bridal Offer — Flat 15% Off"
              className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg focus:outline-none focus:border-[#BE185D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#121215] mb-1">
              Offer Message *
            </label>
            <textarea
              required
              rows={3}
              maxLength={500}
              value={offerBody}
              onChange={(e) => setOfferBody(e.target.value)}
              placeholder="Write the offer details, validity, or special perk for customers..."
              className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg focus:outline-none focus:border-[#BE185D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#121215] mb-1">
                Promo Code (Optional)
              </label>
              <input
                type="text"
                maxLength={32}
                value={offerPromo}
                onChange={(e) => setOfferPromo(e.target.value.toUpperCase())}
                placeholder="ROYAL15"
                className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg uppercase tracking-wider focus:outline-none focus:border-[#BE185D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#121215] mb-1">
                Open Section on Tap
              </label>
              <select
                value={offerTab}
                onChange={(e) =>
                  setOfferTab(e.target.value as PushNotificationCampaign['targetTab'])
                }
                className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg focus:outline-none focus:border-[#BE185D]"
              >
                <option value="cosmetics">Cosmetics Shop</option>
                <option value="makeup">Bridal Makeup Packages</option>
                <option value="lehengas">Royal Lehenga Catalog</option>
                <option value="home">Home Storefront</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={sendingOffer}
            className="w-full py-2.5 min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#BE185D] hover:bg-[#9D174D] text-white text-xs font-semibold transition-colors disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sendingOffer ? 'Broadcasting Offer…' : 'Send Exclusive Offer to Customers'}</span>
          </button>
        </form>

        {/* Right: Upcoming Appointment Reminders */}
        <div className="lg:col-span-6 bg-white border border-[#E7DFD8] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#FDF2F8] text-[#BE185D] flex items-center justify-center shrink-0">
              <CalendarHeart className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#121215]">
                1-Tap Appointment Reminders
              </h2>
              <p className="text-xs text-[#6B625D]">
                Notify booked clients before their makeup session (device push + WhatsApp backup).
              </p>
            </div>
          </div>

          {upcomingAppointments.length === 0 ? (
            <p className="text-xs text-[#6B625D] bg-[#FAF8F6] border border-[#E7DFD8] rounded-lg p-4">
              No upcoming confirmed appointments right now. Use the custom reminder form below to
              send a direct reminder anytime.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {upcomingAppointments.slice(0, 8).map((appt) => (
                <div
                  key={appt.bookingId}
                  className="p-3 rounded-lg bg-[#FAF8F6] border border-[#E7DFD8] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#121215] truncate">
                      {appt.customerName} · {appt.packageName}
                    </p>
                    <p className="text-[11px] text-[#6B625D]">
                      {formatDisplayDate(appt.date)} at {appt.timeSlot} · {appt.customerPhone}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={sendingRemId === appt.bookingId}
                      onClick={() => void handleQuickAppointmentReminder(appt)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#121215] hover:bg-[#BE185D] text-white text-[11px] font-semibold transition-colors disabled:opacity-60"
                    >
                      <BellRing className="w-3 h-3" />
                      <span>
                        {sendingRemId === appt.bookingId ? 'Sending…' : 'Send Push'}
                      </span>
                    </button>
                    {appt.customerPhone && (
                      <a
                        href={buildWhatsAppReminderUrl(appt)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Send WhatsApp reminder to ${appt.customerName}`}
                        className="inline-flex items-center justify-center p-1.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] hover:bg-[#D1FAE5]"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Custom Appointment Reminder Form */}
          <form onSubmit={handleCustomReminder} className="pt-3 border-t border-[#E7DFD8] space-y-2.5">
            <p className="text-xs font-semibold text-[#121215]">Custom Reminder Message</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={customRemName}
                onChange={(e) => setCustomRemName(e.target.value)}
                placeholder="Client Name (optional)"
                className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg"
              />
              <input
                type="tel"
                value={customRemPhone}
                onChange={(e) => setCustomRemPhone(e.target.value)}
                placeholder="Client Phone (blank = all)"
                className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg"
              />
              <input
                type="date"
                value={customRemDate}
                onChange={(e) => setCustomRemDate(e.target.value)}
                className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg"
              />
              <input
                type="text"
                value={customRemTime}
                onChange={(e) => setCustomRemTime(e.target.value)}
                placeholder="Time e.g. 10:00 AM"
                className="px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg"
              />
            </div>
            <input
              type="text"
              required
              maxLength={400}
              value={customRemMsg}
              onChange={(e) => setCustomRemMsg(e.target.value)}
              placeholder="e.g., Please arrive 15 mins early with clean moisturized skin for your bridal session."
              className="w-full px-3 py-2 text-xs bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg"
            />
            <button
              type="submit"
              disabled={sendingRemId === 'custom'}
              className="w-full py-2 rounded-lg bg-[#121215] hover:bg-[#BE185D] text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {sendingRemId === 'custom' ? 'Sending Reminder…' : 'Send Custom Reminder'}
            </button>
          </form>
        </div>
      </div>

      {/* Firebase Web Push VAPID Configuration */}
      <form
        onSubmit={handleSaveVapid}
        className="bg-white border border-[#E7DFD8] rounded-xl p-5 sm:p-6 space-y-3"
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#FAF8F6] border border-[#E7DFD8] flex items-center justify-center text-[#B88A32] shrink-0">
            <KeyRound className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-serif text-lg font-semibold text-[#121215]">
              Firebase Cloud Messaging Web Push Key (VAPID Public Key)
            </h3>
            <p className="text-xs text-[#6B625D] mt-0.5 leading-relaxed">
              Live in-app &amp; service-worker push alerts work immediately. To also issue
              background FCM Web Push tokens from Firebase Console, open{' '}
              <strong>
                Firebase Console → Project Settings → Cloud Messaging → Web Push certificates
              </strong>
              , generate a key pair, and paste the public key below.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            maxLength={220}
            value={vapidInput}
            onChange={(e) => setVapidInput(e.target.value)}
            placeholder="Paste Firebase Web Push Public VAPID Key (e.g., BEl62iUYgUivxIkv69yViEuiBIa...)"
            className="flex-1 px-3 py-2 text-xs font-mono bg-[#FAF8F6] border border-[#DDD4CC] rounded-lg focus:outline-none focus:border-[#BE185D]"
          />
          <button
            type="submit"
            className="px-4 py-2 min-h-[40px] rounded-lg bg-[#121215] hover:bg-[#BE185D] text-white text-xs font-semibold whitespace-nowrap transition-colors"
          >
            Save VAPID Key
          </button>
        </div>
      </form>

      {/* Subscribed Devices & Sent History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Registered Customer Devices */}
        <div className="lg:col-span-6 bg-white border border-[#E7DFD8] rounded-xl p-5 space-y-3">
          <h3 className="font-serif text-xl font-semibold text-[#121215]">
            Registered Customer Devices ({fcmDevices.length})
          </h3>
          {fcmDevices.length === 0 ? (
            <p className="text-xs text-[#6B625D] py-4">
              No customer devices have opted in yet. Once customers tap &ldquo;Enable Push
              Notifications&rdquo;, their device registration and FCM token will appear here.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
              {fcmDevices.map((dev) => (
                <div
                  key={dev.deviceId}
                  className="p-3 rounded-lg bg-[#FAF8F6] border border-[#E7DFD8] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#121215] truncate">
                      {dev.customerName || 'Queens Guest'}{' '}
                      <span className="font-normal text-[#6B625D]">
                        ({dev.platform.toUpperCase()})
                      </span>
                    </p>
                    <p className="text-[11px] text-[#6B625D] truncate">
                      {dev.customerPhone || 'No phone'} ·{' '}
                      {dev.hasFcmToken ? 'FCM Token Active' : 'Live SW Alerts'} ·{' '}
                      {dev.appointmentReminders ? 'Reminders ✓' : 'Reminders ✕'} ·{' '}
                      {dev.exclusiveOffers ? 'Offers ✓' : 'Offers ✕'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {dev.token && (
                      <button
                        type="button"
                        onClick={() => handleCopyToken(dev.deviceId, dev.token)}
                        title="Copy FCM Registration Token for Firebase Console"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white border border-[#DDD4CC] text-[11px] font-medium text-[#121215] hover:border-[#BE185D]"
                      >
                        {copiedDeviceId === dev.deviceId ? (
                          <Check className="w-3 h-3 text-[#15803D]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>Token</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteFcmDevice(dev.deviceId)}
                      aria-label="Remove device"
                      className="p-1.5 rounded-md text-[#6B625D] hover:text-[#9D174D] hover:bg-[#FDF2F8]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sent Notifications Log */}
        <div className="lg:col-span-6 bg-white border border-[#E7DFD8] rounded-xl p-5 space-y-3">
          <h3 className="font-serif text-xl font-semibold text-[#121215]">
            Sent Reminders &amp; Offers ({pushNotifications.length})
          </h3>
          {pushNotifications.length === 0 ? (
            <p className="text-xs text-[#6B625D] py-4">
              No notifications sent yet. Broadcast an exclusive offer or send an appointment
              reminder above.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
              {pushNotifications.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-lg bg-[#FAF8F6] border border-[#E7DFD8] flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          n.type === 'appointment_reminder'
                            ? 'bg-[#FDF2F8] text-[#BE185D]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        {n.type === 'appointment_reminder' ? 'Reminder' : 'Offer'}
                      </span>
                      <span className="text-[11px] text-[#6B625D] truncate">
                        To: {n.recipientLabel || 'All Customers'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#121215]">{n.title}</p>
                    <p className="text-[11px] text-[#574F4B] line-clamp-2">{n.body}</p>
                    {n.promoCode && (
                      <p className="mt-1 text-[10px] font-bold text-[#92400E]">
                        Code: {n.promoCode}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => deletePushNotification(n.id)}
                    aria-label="Delete notification"
                    className="p-1.5 rounded-md text-[#6B625D] hover:text-[#9D174D] hover:bg-[#FDF2F8] shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

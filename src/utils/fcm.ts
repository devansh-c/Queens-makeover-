import { getApp } from 'firebase/app';
import { getMessaging, getToken, isSupported, onMessage, type MessagePayload } from 'firebase/messaging';

export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';
export type DevicePlatform = 'web' | 'pwa' | 'android' | 'ios';

const FCM_SW_URL = '/firebase-messaging-sw.js';
const FCM_SW_SCOPE = '/firebase-cloud-messaging-push-scope/';

let cachedSwRegistration: ServiceWorkerRegistration | null = null;

export function detectDevicePlatform(): DevicePlatform {
  if (typeof window === 'undefined') return 'web';
  const ua = window.navigator.userAgent.toLowerCase();
  const isCapacitor =
    typeof (window as unknown as { Capacitor?: unknown }).Capacitor !== 'undefined';
  if (isCapacitor || ua.includes('wv')) {
    return /iphone|ipad|ipod/.test(ua) ? 'ios' : 'android';
  }
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  if (isStandalone) return 'pwa';
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'web';
}

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function isFcmSupported(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return false;
  try {
    return await isSupported();
  } catch {
    return false;
  }
}

export async function ensureFcmServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  if (cachedSwRegistration) return cachedSwRegistration;
  try {
    const reg = await navigator.serviceWorker.register(FCM_SW_URL, {
      scope: FCM_SW_SCOPE,
    });
    cachedSwRegistration = reg;
    return reg;
  } catch {
    // Fallback to any active service worker registration (e.g. VitePWA sw.js)
    try {
      const ready = await navigator.serviceWorker.ready;
      cachedSwRegistration = ready;
      return ready;
    } catch {
      return null;
    }
  }
}

export interface FcmRegistrationResult {
  permission: NotificationPermissionState;
  token: string;
  hasFcmToken: boolean;
  platform: DevicePlatform;
  error?: string;
}

export async function requestFcmToken(vapidKey?: string): Promise<FcmRegistrationResult> {
  const platform = detectDevicePlatform();

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      permission: 'unsupported',
      token: '',
      hasFcmToken: false,
      platform,
      error: 'Browser notifications are not supported on this device.',
    };
  }

  let permission: NotificationPermission = Notification.permission;
  if (permission === 'default') {
    try {
      permission = await Notification.requestPermission();
    } catch {
      return {
        permission: 'denied',
        token: '',
        hasFcmToken: false,
        platform,
        error: 'Notification permission request was blocked.',
      };
    }
  }

  if (permission !== 'granted') {
    return {
      permission,
      token: '',
      hasFcmToken: false,
      platform,
      error: 'Notification permission was denied. Enable it in browser/site settings.',
    };
  }

  const swReg = await ensureFcmServiceWorker();
  const effectiveVapidKey = (
    vapidKey?.trim() ||
    (import.meta.env.VITE_FIREBASE_VAPID_KEY as string | undefined)?.trim() ||
    ''
  ).trim();

  const supported = await isFcmSupported();
  if (!supported || !effectiveVapidKey || !swReg) {
    // Permission is granted — live studio alerts & service worker notifications still work
    return {
      permission: 'granted',
      token: '',
      hasFcmToken: false,
      platform,
    };
  }

  try {
    const messaging = getMessaging(getApp());
    const token = await getToken(messaging, {
      vapidKey: effectiveVapidKey,
      serviceWorkerRegistration: swReg,
    });
    return {
      permission: 'granted',
      token: token || '',
      hasFcmToken: Boolean(token),
      platform,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to obtain FCM token';
    return {
      permission: 'granted',
      token: '',
      hasFcmToken: false,
      platform,
      error: msg,
    };
  }
}

export async function subscribeForegroundFcm(
  handler: (payload: MessagePayload) => void
): Promise<() => void> {
  const supported = await isFcmSupported();
  if (!supported) return () => {};
  try {
    const messaging = getMessaging(getApp());
    return onMessage(messaging, handler);
  } catch {
    return () => {};
  }
}

export async function showDeviceNotification(opts: {
  title: string;
  body: string;
  tag?: string;
  targetTab?: string;
  promoCode?: string;
}): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const targetTab = opts.targetTab || 'home';
  const promoCode = opts.promoCode || '';
  const notificationOptions: NotificationOptions = {
    body: opts.body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: opts.tag || `qm-${Date.now()}`,
    data: {
      url: `/?tab=${encodeURIComponent(targetTab)}${promoCode ? `&promo=${encodeURIComponent(promoCode)}` : ''}`,
      targetTab,
      promoCode,
    },
  };

  try {
    const swReg = await ensureFcmServiceWorker();
    if (swReg && typeof swReg.showNotification === 'function') {
      await swReg.showNotification(opts.title, notificationOptions);
      return true;
    }
  } catch {
    // Fall back to direct Notification constructor below
  }

  try {
    new Notification(opts.title, notificationOptions);
    return true;
  } catch {
    return false;
  }
}

export async function hashRecipientKey(rawValue: string): Promise<string> {
  const normalized = rawValue.replace(/\D/g, '').slice(-10) || rawValue.trim().toLowerCase();
  if (!normalized) return '';
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`qm-recipient:${normalized}`);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 40);
  }
  let h = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h${(h >>> 0).toString(16)}`;
}

export function generateSecureDeviceId(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return `dev_${Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')}`;
  }
  return `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/11.6.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.6.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyBvt1UJZN0zMTGJi-XslILBjSO7bbru9U4',
  authDomain: 'studio-9409412291-7e891.firebaseapp.com',
  projectId: 'studio-9409412291-7e891',
  storageBucket: 'studio-9409412291-7e891.firebasestorage.app',
  messagingSenderId: '111802176671',
  appId: '1:111802176671:web:240207024acf14ef107eaa',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title =
    (payload && payload.notification && payload.notification.title) ||
    (payload && payload.data && payload.data.title) ||
    'Queens Makeover';
  const body =
    (payload && payload.notification && payload.notification.body) ||
    (payload && payload.data && payload.data.body) ||
    'You have a new studio update from Queens Makeover.';
  const targetTab = (payload && payload.data && payload.data.targetTab) || 'home';
  const promoCode = (payload && payload.data && payload.data.promoCode) || '';
  const tag = (payload && payload.data && payload.data.notificationId) || 'queens-makeover-fcm';

  return self.registration.showNotification(title, {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag,
    renotify: true,
    vibrate: [120, 60, 120],
    data: {
      url: `/?tab=${encodeURIComponent(targetTab)}${promoCode ? `&promo=${encodeURIComponent(promoCode)}` : ''}`,
      targetTab,
      promoCode,
    },
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = (event.notification && event.notification.data) || {};
  const targetUrl = typeof data.url === 'string' && data.url.startsWith('/') ? data.url : '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({
            type: 'QM_NOTIFICATION_CLICK',
            targetTab: data.targetTab || 'home',
            promoCode: data.promoCode || '',
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});

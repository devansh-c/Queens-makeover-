# QUEENS MAKEOVER — Customer App & Admin App

**Your Beauty, Our Royal Touch** — Luxury bridal makeup booking, bridal lehenga rental & purchase, cosmetics boutique, and a live studio **Admin Command Center**, synced in real time via **Firebase Firestore & Authentication**.

---

## 1. Two Separate Android APKs via GitHub Actions

This single GitHub repository automatically compiles **two separate Android APK apps**:

1. **`QueensMakeover-Customer.apk`** (`com.queensmakeover.customer`) — Customer storefront, booking calendar, lehenga vault, cosmetics store, wishlist, and order tracking.
2. **`QueensMakeover-Admin.apk`** (`com.queensmakeover.admin`) — Dedicated onyx-and-gold studio owner app for managing appointments, blocking slots, editing prices/stock, updating order statuses, and configuring promo codes.

### How to Download Both APKs from GitHub

1. In Google AI Studio, click **Export to GitHub** (top-right toolbar) to push this repository to your GitHub account.
2. Open your repository on GitHub and click the **Actions** tab.
3. Open the workflow **Queens Makeover Android APKs (Customer + Admin)** (`android-build.yml`) — it starts automatically on push to `main`, or click **Run workflow** manually.
4. Once both jobs finish (green checkmarks), scroll down to **Artifacts** and download:
   - `QueensMakeover-Customer-APK`
   - `QueensMakeover-Admin-APK`
5. Unzip each download and install the `.apk` on your Android phone.

---

## 2. Live Firebase Cloud Sync

Both apps share the same live **Firebase Firestore** database configured in `firebase-applet-config.json`:

- **Studio Owner Admin Login**: Sign in with Google using your studio owner email (`shopykarttt@gmail.com`) inside the Admin App to unlock live cloud control over packages, lehengas, cosmetics, slot blocking, appointments, and orders.
- **Customer Sync**: Customers sign in with Google to save their profile, wishlist, and real-time booking/order tracking across devices.
- **Zero Double-Booking**: Booking or manually blocking a makeup time slot updates the cloud `slotLocks` collection immediately across all connected devices.

---

## 3. Local Build & PWA Commands

```bash
# Run combined preview (Customer + Admin switcher)
npm run dev

# Build standalone Customer PWA / web bundle
npm run build:customer

# Build standalone Admin PWA / web bundle
npm run build:admin
```

Both builds include full **Progressive Web App (PWA)** manifests, offline asset caching via Workbox, iOS Safari `apple-touch-icon.png`, Android maskable icons, and an in-app **Install App** button.

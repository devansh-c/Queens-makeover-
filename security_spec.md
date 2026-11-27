# Queens Makeover Firestore Security Specification (Eight Pillars TDD)

## 1. Data Invariants
1. **PII Isolation**: Customer profiles (`users/{uid}`), makeup appointments (`appointments/{bookingId}`), lehenga bookings (`lehengaBookings/{bookingId}`), and cosmetics orders (`orders/{orderId}`) MUST only be readable by the owning authenticated user (`resource.data.userId == request.auth.uid`) or a verified Studio Admin.
2. **Non-PII Slot Locking**: Time slot availability (`slotLocks/{slotKey}`) stores zero customer personal information so any visitor can check real-time makeup availability without reading other customers' appointments.
3. **Immutable Ownership & Timestamps**: `userId` and `createdAt` cannot be altered after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. **Terminal State Locking**: Once an appointment reaches `Completed` or `Cancelled`, a lehenga booking reaches `Returned`, or an order reaches `Delivered`, non-admin users cannot mutate it.
5. **Verified Admin Bootstrap**: Admin writes require `request.auth != null && request.auth.token.email_verified == true` AND either the bootstrapped owner email (`shopykarttt@gmail.com`) or an existing `admins/{uid}` document.
6. **Strict Schema & Bounds**: Every document write passes a standalone `isValid[Entity]()` blueprint validating allowed keys (`hasAll`/`hasOnly`), field types, string `.size()` bounds, array `.size()` bounds, and numeric positivity.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on User Profile**: `{ id: uid, name: "A", email: "a@b.com", phone: "9876543210", address: "X", role: "admin", createdAt: ts, updatedAt: ts }` -> Blocked by `hasOnly()`.
2. **Identity Spoofing on Appointment Create**: Customer A creates `appointments/QM-MKP-999` with `userId: "customer-B"`. -> Blocked by `data.userId == request.auth.uid`.
3. **Email Spoofing Without Verification**: Unverified token (`email_verified: false`) with `email: "shopykarttt@gmail.com"` writes to `makeupPackages`. -> Blocked by `request.auth.token.email_verified == true`.
4. **PII Blanket Read Attack**: Customer A requests `get` or `list` on `users/customer-B` or unfiltered `appointments`. -> Blocked by `resource.data.userId == request.auth.uid`.
5. **Client Timestamp Forgery**: Creating an order with backdated `createdAt: "2020-01-01"`. -> Blocked by `incoming().createdAt == request.time`.
6. **Price Manipulation / Negative Price**: Admin or user submits `price: -500` on package or order. -> Blocked by `data.price >= 0`.
7. **ID Poisoning Attack**: Document write with 1.5KB junk characters as `{bookingId}`. -> Blocked by `isValidId(bookingId)`.
8. **Array Resource Exhaustion**: Writing 500 items into `wishlist` or `items`. -> Blocked by bounded `.size() <= MAX`.
9. **State Shortcutting by Customer**: Customer updates their own appointment status directly to `Completed` or changes `paidAmount` to `999999`. -> Blocked by Action-Based `affectedKeys().hasOnly(['status', 'updatedAt'])` restricting customer action strictly to `Cancelled`.
10. **Terminal State Re-opening**: Customer attempts to change a `Cancelled` or `Completed` appointment back to `Confirmed`. -> Blocked by terminal state guard `existing().status != 'Cancelled' && existing().status != 'Completed'`.
11. **Slot Overwrite Hijack**: Customer B attempts to overwrite Customer A's existing `slotLocks/{date_slot}` document. -> Blocked because `slotLocks` only permits `create` (not `update`) for non-admins.
12. **Catalog Tampering by Customer**: Authenticated non-admin attempts to edit `studioSettings/main` `promoDiscountPercent` to `100`. -> Blocked by `isAdmin()`.

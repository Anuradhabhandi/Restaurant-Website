# LUMIÈRE Security Specification

## 1. Data Invariants
- A `users/{userId}` document may only be created or read by the owning authenticated user (`request.auth.uid == userId`) or a verified admin. Client creation strictly enforces `role == 'customer'`. Passwords are never stored in Firestore.
- Admin privileges are verified strictly through `admins/{uid}` document existence or a verified Auth token email (`anuradhabhandi50@gmail.com` with `email_verified == true`).
- A `reservations/{reservationId}` document may only be created with `status == 'pending'`, server timestamps (`request.time`), and `userId` matching either the signed-in caller's UID or `'guest'` when unauthenticated. Reads and lists are strictly limited to the owning user or an admin.
- Customers may only cancel their own `pending` or `confirmed` reservation via `affectedKeys().hasOnly(['status', 'updatedAt'])`. Terminal statuses (`completed`, `cancelled`, `no_show`) cannot be altered by customers.
- `contact_messages/{messageId}` and `newsletter_subscribers/{subscriberId}` are write-only for public visitors and strictly readable/manageable by verified admins.
- `menu_items/{itemId}` is publicly readable and writable strictly by verified admins.

## 2. Adversarial "Dirty Dozen" Payloads (All Rejected by Rules)
1. **Self-assigned admin role on signup**: `POST /users/{uid}` with `{ role: "admin" }` -> DENIED.
2. **Profile shadow field injection**: `UPDATE /users/{uid}` with `{ isVerified: true }` -> DENIED.
3. **Spoofed admin email**: Token has `email: "anuradhabhandi50@gmail.com"`, `email_verified: false` -> DENIED.
4. **Cross-user reservation read**: User A calls `GET /reservations/{resBelongingToUserB}` -> DENIED.
5. **Unscoped reservation list**: Non-admin calls `LIST /reservations` without matching `userId` -> DENIED.
6. **Direct confirmed booking**: Create reservation with `{ status: "confirmed" }` -> DENIED.
7. **Customer mutating guest count after booking**: User updates `guests` or `date` on existing reservation -> DENIED.
8. **Forged timestamp**: Create reservation with client-supplied `createdAt: "2020-01-01"` -> DENIED.
9. **Public PII leak on contact enquiries**: Unauthenticated user calls `LIST /contact_messages` -> DENIED.
10. **Public PII leak on newsletter**: Authenticated customer calls `GET /newsletter_subscribers/{id}` -> DENIED.
11. **Oversized message poisoning**: Create contact enquiry with 50,000-char `message` -> DENIED.
12. **Path variable ID poisoning**: Create document with ID containing spaces, slashes, or >128 chars -> DENIED.

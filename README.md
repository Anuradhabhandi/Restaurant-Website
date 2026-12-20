# LUMIÈRE – Modern Dining & Kitchen

Full-stack restaurant website built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router, Firebase (Authentication, Firestore, Security Rules, App Check, Cloud Functions), and Resend transactional emails.

## Local Setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` if connecting to a different Firebase project. By default, the app loads the provisioned `firebase-applet-config.json`.

## Firebase Configuration Checklist

1. **Enable Email/Password Auth**: In the Firebase Console (`virtual-hour-9szp9`), go to **Authentication → Sign-in method** and enable **Email/Password** (Google sign-in is already active).
2. **Firestore Security Rules & Indexes**: Rules (`firestore.rules`) are deployed for database `ai-studio-b2e9938f-5921-4d97-9ffb-aa1a0ba91122`. Deploy composite indexes with:
   ```bash
   firebase deploy --only firestore:indexes
   ```
3. **Admin Access**: Admin dashboard access (`/admin`) is enforced server-side in `firestore.rules` via either:
   - Verified email matching `anuradhabhandi50@gmail.com` (`email_verified == true`), or
   - A document created server-side at `admins/{uid}`.
4. **App Check (optional but recommended)**: Create a reCAPTCHA v3 site key and set `VITE_FIREBASE_APP_CHECK_SITE_KEY`.

## Cloud Functions & Transactional Emails (Resend)

The backend triggers live in `functions/src/index.ts` and handle:
- Welcome email on customer profile creation (`users/{userId}`)
- Reservation confirmation + owner notification (`reservations/{reservationId}`)
- Contact enquiry acknowledgement + owner notification (`contact_messages/{messageId}`)

Configure secrets and deploy:

```bash
cd functions
npm install
firebase functions:secrets:set RESEND_API_KEY
firebase functions:secrets:set RESTAURANT_OWNER_EMAIL
firebase deploy --only functions
```

## Production Build & Hosting Deployment

```bash
npm run build
firebase deploy --only hosting
```

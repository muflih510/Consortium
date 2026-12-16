# CONSORTIUM 30 — 30th Anniversary Campaign & Dynamic Event Management System

A full-stack, Firebase Spark Plan-compatible campaign website and admin event management system built for **Consortium's 30th Anniversary Campaign**.

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons, Recharts
- **Backend (Spark Plan Compatible):** Firebase Authentication & Cloud Firestore (zero Cloud Functions, zero Firebase Storage)
- **Media & PDF Storage:** Cloudinary Unsigned Upload Preset
- **Hosting:** Vercel (with SPA rewrites configured in `vercel.json`)

---

## Local Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Firebase and Cloudinary values:
   ```env
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_APP_ID=

   VITE_CLOUDINARY_CLOUD_NAME=
   VITE_CLOUDINARY_UPLOAD_PRESET=
   ```
   > Never place Firebase Admin SDK keys or Cloudinary API Secrets in `.env` or frontend code.

3. **Run the development server:**
   ```bash
   npm run dev
   ```

---

## Firebase Setup & Security Deployment

1. **Enable Firebase Authentication:**
   - In Firebase Console → Authentication → Sign-in method, enable **Email/Password**.
   - Create your admin user(s) in Authentication → Users and copy their `UID`.

2. **Authorize Admin UID in Firestore:**
   - In Firestore Database, create a collection named `adminUsers`.
   - Create a document whose **Document ID equals the admin's Auth UID**:
     ```json
     {
       "email": "admin@consortium30.org",
       "name": "Campaign Administrator",
       "role": "admin",
       "active": true
     }
     ```
   - `firestore.rules` explicitly blocks client-side writes to `adminUsers`, preventing privilege escalation.

3. **Deploy Firestore Security Rules & Composite Indexes:**
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use <your-firebase-project-id>
   firebase deploy --only firestore:rules,firestore:indexes
   ```

---

## Cloudinary Unsigned Upload Setup

1. Open Cloudinary Console → Settings → Upload → Upload Presets.
2. Click **Add upload preset**, set **Signing Mode** to **Unsigned**, and save the preset name into `VITE_CLOUDINARY_UPLOAD_PRESET`.
3. To allow PDF brochure uploads (`Admin → Brochure`), ensure your Cloudinary account/preset permits raw/PDF delivery (in Cloudinary Security settings, enable **PDF and ZIP files delivery** if disabled by default).

---

## Security Architecture Notes (Firebase Spark Client-Only)

- **Registration Privacy:** `registrations` and `registrationLocks` deny all public `read`, `list`, `update`, and `delete` operations. Only verified admins in `adminUsers/{uid}` can read or manage participant submissions.
- **Public Statistics Without PII:** Public participant counts are stored in `projectCounters/{projectId}` containing only `{ projectId, count, updatedAt }`—no personal data is exposed.
- **Duplicate & Capacity Controls:** `submitProjectRegistration()` runs inside a Firestore `runTransaction` that atomically creates the `registrations` document, creates create-only `registrationLocks` keys (`{projectId}__m__{normalizedMobile}` and `{projectId}__e__{email}`), and increments `projectCounters/{projectId}` (+1, bounded by `maxParticipants` in `firestore.rules`).
- **Client-Only Limitations:** Because Firebase Spark Plan runs without Cloud Functions, server-side rate limiting, CAPTCHA verification, and tamper-proof external counter reconciliation are not available natively. Enabling **Firebase App Check** (reCAPTCHA v3) in the Firebase Console is strongly recommended before high-traffic public launches.

---

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel**.
3. Add all `VITE_FIREBASE_*` and `VITE_CLOUDINARY_*` environment variables in Vercel Project Settings → Environment Variables.
4. Deploy. `vercel.json` handles SPA fallback routing for `/projects/:slug`, `/projects/:slug/register`, and `/admin/*`.
"# Consortium" 

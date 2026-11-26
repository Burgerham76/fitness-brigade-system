# Final Defense Roadmap — Fitness Brigade Gym Management System

This document captures the features and production polish intentionally deferred from the **Midterm MVP** to the **Final Defense**.

---

## 1. Real Email Delivery & Verification (Nodemailer)
- **What's already in place:** User registration, Staff/Admin member creation, and payment verification/rejection endpoints in `server/src/routes/auth.js`, `users.js`, and `payments.js`.
- **To implement:**
  1. Install `nodemailer` in `server/` and create `server/src/config/mailer.js`.
  2. Configure SMTP environment variables in `server/.env` and Render (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — e.g., Gmail App Password or Resend/Brevo SMTP).
  3. Trigger real emails for:
     - **Self-Registration:** Welcome email + optional email verification code/link.
     - **Staff/Admin-Created Accounts:** Deliver the generated temporary password directly to the new member/staff inbox.
     - **Payment Verified / Rejected:** Send digital receipt confirmation or rejection reason.
     - **Forgot / Reset Password:** Time-limited reset token flow.

---

## 2. Google Integration ("Continue with Google")
- **What's already in place:** JWT session handling (`server/src/middleware/auth.js`) and `AuthPage.jsx`.
- **To implement:**
  1. Create a Google OAuth 2.0 Client ID in Google Cloud Console with your Netlify URL (`https://calm-entremet-5bdd49.netlify.app`) and `http://localhost:5173` as authorized JavaScript origins.
  2. Add **Continue with Google** button in `client/src/pages/auth/AuthPage.jsx` (`@react-oauth/google`).
  3. Add `POST /api/auth/google` in `server/src/routes/auth.js` to verify the Google ID token, find or create the `User` record in PostgreSQL, and return the standard app JWT.

---

## 3. Real AI Workout Generation (Gemini API)
- **What's already in place:** `WorkoutProgram` PostgreSQL table, `GET /api/workouts`, `POST /api/workouts/generate`, and automatic reload persistence in `MemberViews.jsx`.
- **To implement:**
  1. Add `GEMINI_API_KEY` to `server/.env` and Render Environment Variables.
  2. Install `@google/genai` in `server/` and update `POST /api/workouts/generate` in `server/src/routes/workouts.js` to prompt Gemini for a tailored multi-day split based on `heightCm`, `weightKg`, `bmi`, `goal`, and `daysPerWeek`.
  3. Keep the existing structured generator as an automatic fallback if the AI call fails or times out.

---

## 4. Production Hardening & UI Polish
- **Remove Demo Quick-Login Buttons:** Remove `DEMO_QUICK` and the `Quick Demo Access` button grid from `client/src/pages/auth/AuthPage.jsx` for final production/defense handoff.
- **Minor UI Visibility Polish (from Midterm QA):**
  - Surface `membershipEnd` expiry date in Admin's `Members` table (`AdminViews.jsx`).
  - Display `referenceNumber` alongside/instead of the internal CUID in Owner's `Verified Subscription Ledger` (`OwnerViews.jsx`).
- **Hosting / Zero Cold-Start:** Upgrade Render to Starter (`$7/mo`) for real gym deployment, or enable an UptimeRobot ping on `/api/health` on defense day.

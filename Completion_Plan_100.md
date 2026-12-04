# Fitness Brigade — 100% Completion Master Plan

> **Goal:** Complete every core, security, reliability, and polish requirement tonight so the system is 100% ready for final defense without context drift.  
> **Live Frontend:** `https://calm-entremet-5bdd49.netlify.app`  
> **Live API:** `https://fitness-brigade-system.onrender.com`

---

## Phase 0: Free Credentials Checklist (User Action)

Add these to local `server/.env` / `client/.env` and to **Render** / **Netlify** Environment Variables:

- [x] **`GEMINI_API_KEY`** *(Backend — `server/.env` saved locally; still needs to be added to Render)*
  - Separate free API key saved locally in gitignored `server/.env`.
- [ ] **`GOOGLE_CLIENT_ID` & `VITE_GOOGLE_CLIENT_ID`** *(Backend: `server/.env` & Render; Frontend: `client/.env` & Netlify)*
  - Google Cloud Console → *APIs & Services → Credentials → Create OAuth Client ID (Web application)*.
  - Authorized JavaScript origins:
    - `http://localhost:5173`
    - `https://calm-entremet-5bdd49.netlify.app`
- [ ] **`SMTP_USER` & `SMTP_PASS`** *(Backend — `server/.env` & Render)*
  - Gmail address + 16-character **Gmail App Password** (`https://myaccount.google.com/apppasswords` with 2-Step Verification enabled; `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`).

---

## Phase 1: Core Feature Build

### Batch 1A — Database Schema Prep + Full Input Validation *(Fixes Peer Review TC-01 & TC-07)*
- [x] Update `server/prisma/schema.prisma` (additive, zero data loss) and push to Supabase:
  - `User`: `deletedAt DateTime?`, `googleId String? @unique`, `authProvider String @default("LOCAL")`, `resetTokenHash String?`, `resetTokenExpiresAt DateTime?`
  - `Equipment`: `isDeleted Boolean @default(false)`, `deletedAt DateTime?`
  - `CoachingEnrollment`: `isDeleted Boolean @default(false)`, `endedAt DateTime?`
- [x] Create shared validators in `server/src/utils/validators.js` and `client/src/utils/validators.js`:
  - `name`, `emergencyContactName`, `walkinName`: letters, spaces, hyphens, apostrophes, periods (`2–80` chars — blocks `"123!@#"`)
  - `phone`, `emergencyContactPhone`, `gcashNumber`, `mayaNumber`: digits / PH mobile format (`09XX-XXX-XXXX` or `+639XXXXXXXXX` — blocks `"abcdef"`)
  - `email`, `password` (`6–128` chars), `referenceNumber` (`4–50` chars), optional `http(s)` URLs, numeric bounds (`heightCm` `100–250`, `weightKg` `25–300`, `daysPerWeek` `2–5`, `fees > 0`, `quantity` `1–500`)
- [x] Wire server validation into `auth.js`, `users.js`, `attendance.js`, `payments.js`, `admin.js`, `workouts.js`
- [x] Wire client validation + inline errors into `AuthPage.jsx`, `ProfileView.jsx`, `StaffViews.jsx`, `AdminViews.jsx`, `MemberViews.jsx`
- [x] Fix missing `await` modal close bugs in `StaffViews.jsx` (`createMember`) and `AdminViews.jsx` (`createMember`, `createPersonnel`)

### Batch 1B — Google Authentication ("Continue with Google")
- [x] Install `google-auth-library` in `server/` and implement `POST /api/auth/google` in `server/src/routes/auth.js`:
  - Verify Google ID token with `OAuth2Client.verifyIdToken` (`GOOGLE_CLIENT_ID`) + `email_verified === true`
  - Match existing active user (link `googleId`, block `isDeleted` / `INACTIVE`) or create `MEMBER` (`PENDING`, `authProvider: 'GOOGLE'`, welcome notification) and issue standard 7-day JWT
  - Support setting an initial password cleanly in `PATCH /api/auth/change-password` & `ProfileView.jsx` for `GOOGLE` accounts
- [x] Install `@react-oauth/google` in `client/`, wrap app in `<GoogleOAuthProvider>`, and add **Continue with Google** button on `AuthPage.jsx` (Sign In & Register tabs, graceful fallback if `VITE_GOOGLE_CLIENT_ID` is unset)

### Batch 1C — Gemini AI Workout Generator + Literature-Grounded RAG *(Fixes Peer Review TC-03)*
- [x] Upgrade `@google/genai` in `server/` to `>= 3.5.0` and use the current **Interactions API** (`client.interactions.create`) with `gemini-3.5-flash-lite` (+ `gemini-3.1-flash-lite` fallback) and JSON Schema `response_format`
- [x] Create curated exercise science corpus (`server/src/data/exerciseLiterature.js`) citing ACSM Guidelines, NSCA Essentials, and Schoenfeld et al. hypertrophy studies + equipment-mapped movement library
- [x] Build RAG retrieval & grounding service (`server/src/services/workoutRag.js`):
  - Query live `prisma.equipment` (`isDeleted: false`), split `Operational` vs `Out of Order` / `Maintenance Required`
  - Retrieve matching literature chunks + strictly operational-equipment exercises for BMI category, goal, and `daysPerWeek`
  - Return structured `days[]` (`equipmentUsed`, `cue`), `rationale`, `equipmentUsedSummary[]`, `excludedOutOfOrder[]`, and `citations[]`
  - Equipment-aware structured fallback if `GEMINI_API_KEY` is missing or rate-limited
- [x] Update `MemberViews.jsx` AI Workout Planner with loading state and display for rationale, operational equipment used, excluded out-of-order equipment, and literature citations (remove unused `SAMPLE_WORKOUTS`)

### Batch 1D — Real Email Delivery & Forgot/Reset Password (`Nodemailer`)
- [x] Create `server/src/config/mailer.js` with `nodemailer` (non-blocking graceful skip if SMTP vars aren't configured)
- [x] Wire real emails:
  - Self-registration welcome email (`POST /api/auth/register` & Google first-time sign-up)
  - Staff/Admin-created member & personnel credentials email (`POST /api/users/members`, `POST /api/users/personnel`)
  - Payment Verified / Rejected confirmation email (`PATCH /api/payments/:id/verify`)
  - `POST /api/auth/forgot-password` + `POST /api/auth/reset-password` (cryptographically hashed 15-minute reset token stored in `User.resetTokenHash` / `resetTokenExpiresAt`)
- [x] Add **Forgot Password?** & **Reset Password** UI flow in `client/src/pages/auth/AuthPage.jsx`

---

## Phase 2: Web Dev Rules, Delete Architecture & UX Hardening

### Batch 2A — Soft Delete Architecture + Security/RBAC Hardening
- [x] **Soft Delete (`isDeleted`, `deletedAt`) + Archive/Restore:**
  - `User` (Members & Personnel): soft delete + Admin restore (`PATCH /api/users/members/:id/restore`, `PATCH /api/users/personnel/:id/restore`) + block Admin self-delete/self-deactivate + cleanly handle re-registering soft-deleted emails
  - `Equipment`: soft delete (`isDeleted: true, deletedAt`) + restore (`PATCH /api/equipment/:id/restore`) + filter `isDeleted: false` everywhere
  - `CoachingEnrollment`: archive (`isDeleted: true, endedAt`) on unassign/reassign instead of hard delete + filter `isDeleted: false` on active queries
- [x] **Immutable Ledgers (No Delete):** `Payment`, `Attendance`
- [x] **Safe Hard Delete / In-Place Update:** Allow members to delete old saved `WorkoutProgram` items (`DELETE /api/workouts/:id`) + keep `Notification` / `TrainerSchedule`
- [x] **RBAC & Security Hardening:**
  - Block `TRAINER` role from fetching all `GET /api/payments` or `GET /api/attendance` (update `store.jsx` accordingly)
  - Enforce `target.role === 'MEMBER'` in `PATCH/DELETE /api/users/members/:id`
  - Add `express-rate-limit` on `/api/auth/*` and `/api/workouts/generate`
  - Add production `JWT_SECRET` safety guard in `server/src/middleware/auth.js`

### Batch 2B — Confirmation Popups, Bug Fixes & Defense UI Polish
- [x] Reusable `<ConfirmModal />` in `client/src/components/ui/Primitives.jsx` wired to:
  - Archive/Delete Member (`StaffViews`, `AdminViews`)
  - Archive/Delete Personnel & Deactivate/Activate account (`AdminViews`)
  - Archive/Delete Equipment (`AdminViews`)
  - Unassign Trainer (`AdminViews`)
  - Approve / Reject Payment (`StaffViews`)
  - Accept / Decline Coaching Request (`TrainerViews`)
- [x] Fix stale `settingsForm` sync in `AdminViews.jsx` + add loading/disabled submit states across forms to prevent double-clicks
- [x] Defense UI polish:
  - Surface `membershipEnd` expiry column in Admin's `Members` table (`AdminViews.jsx`)
  - Show `referenceNumber` + date instead of raw CUID in Owner's `Verified Subscription Ledger` (`OwnerViews.jsx`)
  - Add **Export CSV** button on Owner's `Revenue & Financials` (`OwnerViews.jsx`)
  - Add **Show Archived / Restore** toggle for Admin on Members, Personnel, and Equipment (`AdminViews.jsx`)

---

## Phase 3: Final Polish, Demo Removal & Multi-Pass Verification Loop

### Batch 3A — Final Production Switch + Code Hygiene + Docs Sync
- [ ] **After all features pass QA**, remove the `DEMO:` switcher bar (`AppShell.jsx`), `Quick Demo Access` buttons + pre-filled demo credentials (`AuthPage.jsx`), and `switchDemoUser` (`store.jsx`)
- [ ] Fix all `oxlint` warnings in `client/` (`0 errors, 0 warnings`) and verify clean `npm run build`
- [ ] Sync `ERD.md`, `System_Workflow_Guide.md`, `Product_Backlog.md`, `server/.env.example`, `client/.env.example`, and `render.yaml`

### Batch 3B — Security Audit & Multi-Pass Live QA Loop
- [ ] Scan repo, `git ls-files`, `git diff`, and `client/dist/` for zero leaked secrets or `.env` files
- [ ] Run end-to-end API + browser verification (TC-01/TC-07 validation, TC-03 equipment-aware Gemini RAG, Google OAuth verification error/success handling, Nodemailer/forgot-password flow, soft-delete + restore + confirmation modals, RBAC `403` enforcement)
- [ ] Clean up any QA test records from Supabase, mark all checklist items complete, and push final clean build to `main`

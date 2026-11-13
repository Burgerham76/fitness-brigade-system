# Fitness Brigade — Full-Stack Implementation Roadmap (Saved for Phase 2)

> **Current Phase:** Phase 1 — Frontend UI/UX Revision (No backend wiring yet)  
> **Target Stack:** React + Vite + Tailwind CSS (Frontend) | Node.js + Express (Backend API) | Supabase PostgreSQL + Storage (Database & Files)

---

## 1. Prerequisites & Tools to Download / Set Up

Before starting Phase 2 (Backend & Integration), make sure the following are installed or created:

* **Local Development Tools:**
  * **Node.js (LTS v20+)** — Runs both the Vite frontend and Express backend (`node -v`, `npm -v`).
  * **Git** — Version control for tracking frontend/backend changes cleanly.
  * **Postman** — For testing Express API routes and saving reusable request collections before wiring them to React.
* **Cloud Accounts (Free Tiers for Online Hosting & Media):**
  * **Supabase** — Managed PostgreSQL database **and** Supabase Storage for Member GCash/Maya payment receipts and Admin promo banners (keeps DB and file storage in one place).
  * **Google AI Studio (Gemini API Key)** — Powers the **AI Workout Generator** (`007` in Product Backlog).
  * **Netlify** — Hosts the React + Vite frontend.
  * **Render** — Hosts the Node.js + Express backend (true free tier for web services; just open the URL ~30 seconds before a live demo to wake it up if idle).

---

## 2. Project Architecture (Monorepo Layout)

Once the UI revision is complete, organize the project into two clean folders:

```text
FITNESSBRIGADESYSTEM/
├── client/                  # Revised React + Vite + Tailwind frontend
└── server/                  # Node.js + Express REST API
    ├── src/
    │   ├── config/          # DB connection (Prisma + Supabase), Storage, env
    │   ├── middleware/      # JWT auth verification & role guards (RBAC)
    │   ├── routes/          # Express route definitions
    │   ├── controllers/     # Business logic per feature
    │   └── utils/           # Password hashing, expiry date calculators
    ├── prisma/              # Clean PostgreSQL schema & seed script
    └── package.json
```

---

## 3. Step-by-Step Backend & Integration Plan

### Step 1: Design a Clean Database Schema (Supabase PostgreSQL)
* **Do not** copy the old `ERD.md` blindly. Design a clean, properly normalized PostgreSQL schema from scratch (using **Prisma ORM**) based on the finalized system features and UI workflows (Users, Memberships/Payments, Attendance, Workouts, Trainer Schedules, Coaching Enrollments, Equipment, System Settings).
* Create a **seed script** for initial test accounts (`Admin`, `Owner`, `Staff`, `Trainer`, `Active Member`, `Pending Member`) and default system settings (Monthly/Yearly pricing, GCash/Maya details).
* *(Optional)* Once the schema is finalized, update `ERD.md` so the thesis paper matches the real database 1-to-1.

### Step 2: Authentication, Email & Role-Based Access Control (RBAC)
* **Password Security:** Hash all passwords with `bcrypt` before saving to PostgreSQL (never store plain-text passwords).
* **Email Notifications (`Nodemailer`):** Send automated emails for staff-created account credentials and payment verification updates (matches your thesis paper).
* **Login & Registration (`/api/auth`):**
  * `POST /api/auth/register` — Public member self-registration (sets status to `PENDING`).
  * `POST /api/auth/login` — Verifies email + password, returns a signed **JWT (JSON Web Token)** containing `user_id` and `role`.
  * `GET /api/auth/me` — Returns current logged-in user profile and live membership status.
* **Middleware Guards:**
  * `verifyToken` — Blocks unauthenticated requests.
  * `requireRole(['ADMIN', 'STAFF', ...])` — Enforces role permissions on every route (e.g., only Staff/Admin can verify payments; unpaid `PENDING` members are blocked from Self Check-in, AI Workout, and Coach Enrollment).

### Step 3: Core Feature APIs (Mapped to the 15-Item Product Backlog)
1. **Admin & Personnel Management (`002`, `013`):**
   * CRUD routes for Staff/Trainer/Admin accounts (`/api/admin/users`).
   * CRUD routes for Gym Equipment & condition status (`/api/equipment`).
   * System settings & dynamic pricing (`/api/settings`).
2. **Member Management & Payments (`003`, `004`, `005`, `006`):**
   * Staff member registration (`/api/staff/members`).
   * Payment proof upload (`/api/payments`) using `multer` + **Supabase Storage** to save receipt images securely online.
   * Staff verification (`PATCH /api/payments/:id/verify`) — Approving sets member status to `ACTIVE` and **stacks** the new 30/365 days onto any remaining active days (or starts from approval date if expired/pending) in a single database transaction.
3. **Attendance (`008`):**
   * Member Self Check-in (`POST /api/attendance/self-checkin`) — Verifies `membership_status === 'ACTIVE'` on the server, logs timestamp in `ATTENDANCE`, and returns pass data.
   * Staff Walk-in Day Pass & Attendance feed (`/api/attendance`).
4. **AI Workout Generator (`007`):**
   * `POST /api/workouts/generate` — Validates active membership, sends BMI/goals/schedule to the Gemini API on the backend (so the API key stays hidden), structures the JSON response, and saves it to `WORKOUT_PROGRAM`.
5. **Trainer Schedules & Coaching Enrollments (`009`, `010`, `011`, `012`):**
   * Trainer weekly availability (`/api/trainers/schedule`).
   * Member enrollment request & Trainer Accept/Reject (`/api/enrollments`).
   * Trainer Active Clients list (`/api/trainers/clients`).
6. **Owner Analytics & Financials (`014`, `015`):**
   * Aggregated SQL queries for revenue totals, monthly/yearly trends, peak check-in hours, and top trainers (`/api/owner/analytics`, `/api/owner/financials`).

### Step 4: Wire Frontend to Backend
* Replace `localStorage` / mock data in React with API calls (`fetch` or `axios`) attaching `Authorization: Bearer <token>`.
* Add proper loading states, error handling, and route guards in React Router.

### Step 5: Online Deployment & Testing
* Push Prisma schema to **Supabase PostgreSQL** and configure **Supabase Storage** bucket for payment receipts/banners.
* Deploy Express backend to **Render** with environment variables (`DATABASE_URL`, `JWT_SECRET`, `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`).
* Deploy React + Vite frontend to **Netlify** pointing to the live Render Express API URL.
* Run end-to-end tests for every role before final thesis defense.

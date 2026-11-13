# Fitness Brigade — Phase 2 Execution Sequence ("You Do X → I Do Y")

> **Status:** Ready to start Stage 1  
> **Phase 1 (`client/`):** Complete (React + Vite + Tailwind, full 1:1 feature parity + Admin Trainer Assignment + Change Password)  
> **Phase 2 Stack:** Node.js + Express | Prisma ORM | Supabase (PostgreSQL + Storage) | JWT + bcrypt | Nodemailer | Gemini API | Netlify + Render

---

## Stage 1: Project & Database Setup (Supabase PostgreSQL)
- [ ] **I do:**
  1. Scaffold `server/` (Node.js + Express + Prisma ORM + `bcrypt` + `jsonwebtoken` + `multer` + `nodemailer` + `@google/genai`).
  2. Design a clean, normalized **Prisma PostgreSQL schema** from scratch based on our actual app features (`Users`, `Payments`, `Attendance`, `TrainerSchedules`, `CoachingEnrollments`, `Equipment`, `SystemSettings`, `Notifications`, `WorkoutPrograms`).
  3. Create `server/.env.example` so you know the exact keys to fill in.
  4. Write the seed script (`server/prisma/seed.js`) with all 6 demo accounts (with real `bcrypt` hashed passwords) and default settings.
- [ ] **You do:**
  1. Create a free **Supabase** project.
  2. Copy your **PostgreSQL Connection String (`DATABASE_URL`)**, **Supabase Project URL**, and **Service Role Key**.
  3. In Supabase → **Storage**, create a public bucket named `receipts`.
  4. *(Optional now or Stage 3)* Grab a **Gemini API Key** (Google AI Studio) and **Nodemailer** SMTP/Gmail App Password.
  5. Paste those into `server/.env` locally (never paste secret keys in chat).
- [ ] **I do:**
  5. Run Prisma migration & seed against your Supabase DB so tables and demo data go live.

---

## Stage 2: Authentication, RBAC & Profile API
- [ ] **I do:**
  1. Build `/api/auth` (`register`, `login`, `me`, `change-password`, `update-profile`), JWT middleware (`verifyToken`), and role guards (`requireRole`).
  2. Wire **Nodemailer** for staff-created member credentials and payment verification emails (with graceful fallback if email creds aren't configured yet).
- [ ] **You do:**
  1. Test login, registration, and change-password in **Postman** (or confirm via quick test run).

---

## Stage 3: Core Feature APIs
- [ ] **I do:**
  1. **Members & Staff:** Attendance (`self-checkin`, `walk-in`, `manual`), Payments (upload receipt to Supabase Storage, `verify`/`reject` with stacked renewal days), Member CRUD.
  2. **Trainers:** Interactive weekly schedule grid save/load, Coaching Enrollment requests (`Accept`/`Reject`), Active Clients + session/notes edit.
  3. **Admin:** **Assign / Reassign / Unassign Trainer**, Personnel CRUD, Gym Equipment CRUD, System Settings.
  4. **Owner:** Aggregated Analytics & Revenue Ledger queries.
  5. **AI Workout:** `POST /api/workouts/generate` calling **Gemini API** on the backend and saving generated plans.
- [ ] **You do:**
  1. Confirm the **AI Workout** prompt/output format fits your thesis demo.

---

## Stage 4: Wire `client/` (React) to `server/` (Express)
- [ ] **I do:**
  1. Replace the `localStorage` mock layer in `client/src/services/store.jsx` with real `fetch()` API calls using JWT `Authorization: Bearer <token>`, loading/error states, and real receipt file uploads.
- [ ] **You do:**
  1. Click through all 5 roles in the browser (`http://localhost:5173/`) connected to the live Supabase DB and verify every feature end-to-end.

---

## Stage 5: Online Deployment (Netlify + Render)
- [ ] **I do:**
  1. Add production CORS config, `render.yaml`, and `netlify.toml` (SPA redirect rules).
- [ ] **You do:**
  1. Create a **Render** Web Service pointing to `server/` and add the `.env` variables in Render's Environment tab.
  2. Update your **Netlify** site to build `client/` with `VITE_API_URL=<your-render-url>`.
- [ ] **Both:** Verify the live online URLs work cleanly across all 5 roles.

---

## Stage 6: Regenerate `ERD.md` (Optional, for Thesis Paper)
- [ ] **I do:**
  1. Generate a clean, accurate `ERD.md` directly from our final Prisma PostgreSQL schema so your thesis documentation matches the real database 1-to-1.

# Fitness Brigade System - Workflow & Role Guide

Welcome to the Fitness Brigade Gym Management System! This document serves as a comprehensive guide to understanding how the platform operates, the specific responsibilities of each user role, and the step-by-step processes for crucial gym workflows (like Payments, Check-ins, and Coaching).

---

## 1. User Roles & Responsibilities

The system is divided into five (5) distinct roles, each with a tailored portal and specific permissions.

### 👤 Member (The Gym Goer)
**Goal:** Manage their subscription, access the facility, and enroll in coaching.
* **Authentication & Password Recovery:** Members can register with email/password, sign in with **Continue with Google** (Google OAuth 2.0), or recover access via **Forgot password?** (6-digit email verification code valid for 15 minutes via Nodemailer/Gmail SMTP).
* **Dashboard (Restricted vs Active):** New members start as `PENDING`. They cannot check-in, use the AI Workout, or enroll with trainers until they pay. Once `ACTIVE`, the dashboard unlocks.
* **Payments:** Can view active promo pricing, select Monthly/Yearly plans, scan the gym's GCash/Maya QR code, and upload payment receipts. Receive email confirmations when verified or rejected, and can view a historical ledger of all their past payment submissions.
* **Self Check-in:** Once active, they have a "Digital Member Pass" on their phone. Tapping it logs their attendance automatically in the system—they just show the pulsing green screen to the front desk.
* **Gemini AI Workout Program (RAG):** Fills out body metrics (`Height`, `Weight`, auto-calculated `BMI`) and training preferences (`Goal`, `Days/Week`). The backend combines curated exercise-science literature (`ACSM`, `NSCA`, `Schoenfeld`) with live operational gym equipment from the database—automatically excluding machines marked `Maintenance Required` or `Out of Order`—and saves splits to history (which members can delete cleanly).
* **Trainer Enrollment:** Can browse the directory of available coaches, check their schedules, and request personal training.

### 🎧 Staff (The Front Desk)
**Goal:** Handle day-to-day facility operations, verify entry, and manage the member roster.
* **Payment Approvals:** Reviews receipts submitted by Members online. Clicking "Verify & Activate" automatically upgrades the Member to `ACTIVE` and unlocks their app.
* **Walk-in Passes:** Logs guests who do not have a membership. Staff enters the guest's name and amount paid (e.g., ₱200), which automatically logs to both Attendance and Revenue.
* **Manual Check-ins:** If an active member forgets their phone or loses internet connection, the Staff can search their name in the Member Roster and manually check them in.
* **Member Directory (CRUD):** Can Search, Edit (update phone, emergency contacts, plan), or Soft-Delete members from the system.
* **Trainer Schedules Override:** Staff can view any Trainer's interactive timetable and toggle their availability slots on their behalf if a trainer is absent or calls in a schedule change.

### 🏋️ Trainer (The Coach)
**Goal:** Manage their coaching schedule, accept new students, and monitor active clients.
* **Interactive Timetable:** A weekly matrix (Mon–Sun, 6 AM–9 PM) where trainers toggle the hours they are available on the gym floor.
* **Client Requests:** A queue of Members requesting personal training. Trainers can review the member's goals and **Accept** or **Decline** them.
* **Active Clients:** A roster of currently accepted students. Trainers can adjust specific training session days/times here or remove a client if the program ends.
* **Direct Messaging:** Trainers configure a preferred chat link (Telegram, WhatsApp, Messenger, etc.) in their Profile Settings. Accepted clients use this link to chat with them directly.

### 🛠️ System Admin (The IT / Technical Manager)
**Goal:** Configure system-wide settings, manage equipment, supervise operations, and handle employee credentials.
* **Operational Supervision:** Has full supervisory access to Front-Desk tabs (`Attendance`, `Payments`, `Members` with expiry dates and Archive/Restore views, and `Trainer Schedules` + Member-Trainer Assignments) as well as Executive `Reports & Analytics`.
* **Gym Equipment (Archive & Restore):** Maintains the inventory of machines and weights. Can add new equipment, filter by category, update operational status (`Operational`, `Maintenance Required`, `Out of Order`), archive retired machines (`isDeleted: true`), and restore archived items.
* **System Settings & Pricing:** Configures the master data for the gym:
  * Monthly / Yearly / Day Pass prices.
  * GCash & Maya receiver names and mobile numbers.
  * Uploading the payment QR code image.
  * Editing the Member Dashboard's Promotional Banner (Title, Description, and Image).
* **Staff Accounts (Archive & Restore):** Creates, edits, suspends (`INACTIVE`), archives (`isDeleted: true`), and restores accounts for Front-Desk Staff and Trainers (with temporary credentials emailed automatically on creation). Self-deletion/deactivation is blocked.

### 👔 Owner (The Executive)
**Goal:** Monitor financial health, equipment readiness, business growth, and facility analytics without operational clutter.
* **Executive Dashboard:** High-level overview of Gross Revenue, Active Members, Attendance Rate, and Walk-in collections.
* **Revenue & Financials:** Detailed ledger splitting Online Subscriptions (`Reference #`, date, verifier) vs Walk-in revenue, plus an **Export CSV** download button.
* **Gym Equipment & Analytics:** Can inspect facility equipment condition and view charts tracking Attendance by Entry Method and Trainer Utilization.

---

## 2. Crucial System Workflows

### A. The Payment & Activation Process
This is the core loop that transforms a newly registered user into a paying, active gym member.

```mermaid
sequenceDiagram
    participant M as Member
    participant S as Staff
    participant Sys as System
    
    Note over M,Sys: 1. Registration Phase
    M->>Sys: Creates Account (Status defaults to PENDING)
    Sys-->>M: Dashboard is Locked (Requires Payment)
    
    Note over M,Sys: 2. Payment Phase
    M->>Sys: Scans Admin-set QR Code & Pays via GCash/Maya
    M->>Sys: Submits Reference Number + Receipt Photo
    Sys->>S: Alert: New Pending Payment in Staff Queue
    
    Note over S,Sys: 3. Verification Phase
    S->>Sys: Reviews Receipt & Clicks "Verify & Activate"
    Sys->>M: Status changes to ACTIVE
    Sys->>M: Digital Pass and Features Unlocked
```

**What happens financially?** Once the Staff verifies the payment, the transaction is marked as `VERIFIED` and the amount is immediately routed to the **Owner's Revenue Ledger**.

### B. The Facility Entry (Check-in) Process
There are three (3) distinct ways a person can enter the gym and be logged into the Attendance tracker.

1. **Self Check-in (The Standard Way):** 
   * An `ACTIVE` Member opens their app, taps the big green **"Self Check-in"** button, and is presented with a pulsing Digital Pass. 
   * The app automatically logs their attendance in the database. 
   * They simply flash the phone screen to the Staff on their way in.
2. **Manual Check-in (The Backup Way):** 
   * A Member arrives but their phone is dead or out of data. 
   * The Staff opens the **Members** tab, searches their name, confirms they have an active plan, and clicks a button to manually inject their attendance into the log.
3. **Walk-in Pass (For Non-Members):** 
   * A guest walks in just for the day. 
   * Staff opens the **Log Walk-in Pass** modal, types the guest's name, inputs the ₱200 fee, and logs it. 
   * This simultaneously records a facility entry AND adds ₱200 to the Walk-in Revenue stream.

### C. The Coaching Enrollment Process
How a member gets paired with a personal trainer.

```mermaid
sequenceDiagram
    participant T as Trainer
    participant M as Member
    participant Sys as System
    
    Note over T,M: 1. Setup Phase
    T->>Sys: Highlights available hours on Weekly Timetable
    T->>Sys: Adds their WhatsApp/Messenger Link in Profile
    
    Note over M,Sys: 2. Enrollment Phase
    M->>Sys: Browses Trainers & Submits Coaching Request
    Sys->>T: Request appears in Trainer's "Client Requests"
    
    Note over T,M: 3. Approval Phase
    T->>Sys: Clicks "Accept Trainee"
    Sys-->>M: Grants access to Trainer's Messaging Link
    Sys->>T: Member moved to Trainer's "Active Clients" List
```

---

## 3. Data Integrity, Security & 3-Tier Delete Architecture
To balance audit compliance with clean user management, the platform enforces three delete policies alongside input validation, RBAC middleware, and rate limiting:

1. **Soft Delete + Archive/Restore (`User`, `Equipment`, `CoachingEnrollment`):**
   * Deleting a Member, Personnel account, or Equipment sets `isDeleted: true` and `deletedAt` instead of issuing SQL `DELETE`, blocking login immediately and removing them from active rosters while preserving financial and attendance history. Admins can toggle **Show Archived** and **Restore** them anytime.
   * Reassigning or unassigning a Trainer archives the prior `CoachingEnrollment` (`isDeleted: true`, `endedAt`) so coaching history stays auditable.
2. **Immutable Ledgers (No Delete):**
   * `Payment` and `Attendance` records cannot be deleted through any endpoint so the Owner's financial and facility logs remain tamper-resistant.
3. **Safe Hard Delete (`WorkoutProgram`):**
   * Members can permanently delete old saved AI workout programs (`DELETE /api/workouts/:id`) with a confirmation modal, keeping their planner uncluttered without affecting ledger data.
4. **Confirmation Modals & Validation:**
   * All destructive/high-impact actions (Archive/Restore, Payment Verify/Reject, Accept/Decline Coaching, Unassign Trainer, Delete Workout) require explicit `<ConfirmModal />` confirmation.
   * Strict format & numeric range checks reject invalid names (`"123!@#"`), invalid phones (`"abcdef"`), and out-of-range biometric inputs on both client and server (`400 Bad Request`).
   * Rate limiters protect authentication endpoints and Gemini AI generation routes from abuse.


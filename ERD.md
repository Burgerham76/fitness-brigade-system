# Entity-Relationship Diagram (ERD) — Fitness Brigade Gym Management System

Verified directly against the live **Supabase PostgreSQL** database (`public` schema) and [`server/prisma/schema.prisma`](file:///c:/Users/aaron/FITNESSBRIGADESYSTEM/server/prisma/schema.prisma).  
**Summary:** 9 tables · 6 PostgreSQL enums · 7 foreign-key relationships · 13 unique indexes (9 PK + 4 unique constraints).

---

## 1. Mermaid ER Diagram

```mermaid
erDiagram
    User {
        text id PK "cuid()"
        text name "NOT NULL"
        text email UK "NOT NULL, unique"
        text passwordHash "NOT NULL, bcrypt"
        Role role "NOT NULL, default MEMBER"
        AccountStatus status "NOT NULL, default PENDING"
        text avatar "nullable"
        text phone "nullable"
        text address "nullable"
        text emergencyContactName "nullable"
        text emergencyContactPhone "nullable"
        text specialty "nullable, Trainers"
        text contactLink "nullable, Trainers"
        text plan "nullable, default Monthly"
        timestamp membershipEnd "nullable"
        bool isDeleted "NOT NULL, default false"
        timestamp deletedAt "nullable"
        text googleId UK "nullable, unique"
        text authProvider "NOT NULL, default LOCAL"
        text resetTokenHash "nullable"
        timestamp resetTokenExpiresAt "nullable"
        timestamp createdAt "NOT NULL, default CURRENT_TIMESTAMP"
        timestamp updatedAt "NOT NULL, Prisma updatedAt"
    }

    Payment {
        text id PK "cuid()"
        text userId FK "NOT NULL"
        text memberName "NOT NULL, snapshot"
        text plan "NOT NULL"
        int4 amount "NOT NULL"
        text method "NOT NULL"
        text referenceNumber "NOT NULL"
        text receiptUrl "nullable, Supabase Storage"
        PaymentStatus status "NOT NULL, default PENDING"
        text verifiedBy "nullable, snapshot"
        timestamp verifiedAt "nullable"
        text rejectionReason "nullable"
        timestamp dateSubmitted "NOT NULL, default CURRENT_TIMESTAMP"
        timestamp createdAt "NOT NULL, default CURRENT_TIMESTAMP"
    }

    Attendance {
        text id PK "cuid()"
        text userId FK "nullable, walk-in guests"
        text name "NOT NULL, snapshot"
        AttendanceType type "NOT NULL"
        text plan "nullable"
        int4 amount "nullable"
        text status "NOT NULL"
        timestamp timestamp "NOT NULL, default CURRENT_TIMESTAMP"
    }

    TrainerSchedule {
        text id PK "cuid()"
        text trainerId FK,UK "NOT NULL, unique"
        jsonb scheduleJson "NOT NULL, default empty JSON object"
        timestamp updatedAt "NOT NULL, Prisma updatedAt"
    }

    CoachingEnrollment {
        text id PK "cuid()"
        text memberId FK "NOT NULL"
        text trainerId FK "NOT NULL"
        text memberName "NOT NULL, snapshot"
        text trainerName "NOT NULL, snapshot"
        text specialty "nullable"
        text schedule "NOT NULL"
        EnrollmentStatus status "NOT NULL, default PENDING"
        AssignmentSource assignedBy "NOT NULL, default MEMBER_REQUEST"
        text notes "nullable"
        text contactLink "nullable"
        text rejectionReason "nullable"
        bool isDeleted "NOT NULL, default false"
        timestamp endedAt "nullable"
        timestamp dateSubmitted "NOT NULL, default CURRENT_TIMESTAMP"
        timestamp updatedAt "NOT NULL, Prisma updatedAt"
    }

    Equipment {
        text id PK "cuid()"
        text code UK "NOT NULL, unique"
        text name "NOT NULL"
        text category "NOT NULL"
        int4 quantity "NOT NULL, default 1"
        text status "NOT NULL, default Operational"
        timestamp lastInspected "NOT NULL, default CURRENT_TIMESTAMP"
        text notes "nullable"
        bool isDeleted "NOT NULL, default false"
        timestamp deletedAt "nullable"
        timestamp createdAt "NOT NULL, default CURRENT_TIMESTAMP"
        timestamp updatedAt "NOT NULL, Prisma updatedAt"
    }

    SystemSetting {
        int4 id PK "singleton, default 1"
        int4 monthlyFee "NOT NULL, default 1500"
        int4 quarterlyFee "NOT NULL, default 4000"
        int4 yearlyFee "NOT NULL, default 15000"
        int4 dayPassFee "NOT NULL, default 200"
        text gcashName "NOT NULL, default FITNESS BRIGADE GYM CORP"
        text gcashNumber "NOT NULL, default 0917-882-9412"
        text mayaNumber "NOT NULL, default 0917-882-9412"
        text qrCodeUrl "NOT NULL"
        text promoTitle "NOT NULL"
        text promoDescription "NOT NULL"
        int4 promoDiscountPercent "NOT NULL, default 20"
        text promoBannerUrl "nullable"
        timestamp updatedAt "NOT NULL, Prisma updatedAt"
    }

    Notification {
        text id PK "cuid()"
        text userId FK "nullable, system-wide alerts"
        text title "NOT NULL"
        text message "NOT NULL"
        bool read "NOT NULL, default false"
        timestamp createdAt "NOT NULL, default CURRENT_TIMESTAMP"
    }

    WorkoutProgram {
        text id PK "cuid()"
        text userId FK "NOT NULL"
        float8 heightCm "NOT NULL"
        float8 weightKg "NOT NULL"
        float8 bmi "NOT NULL"
        text goal "NOT NULL"
        int4 daysPerWeek "NOT NULL"
        jsonb planJson "NOT NULL"
        timestamp createdAt "NOT NULL, default CURRENT_TIMESTAMP"
    }

    User ||--o{ Payment : "submits"
    User |o--o{ Attendance : "logs"
    User ||--o| TrainerSchedule : "owns"
    User ||--o{ CoachingEnrollment : "enrolls as member"
    User ||--o{ CoachingEnrollment : "coaches as trainer"
    User |o--o{ Notification : "receives"
    User ||--o{ WorkoutProgram : "generates"
```

---

## 2. Relationships & Referential Integrity

| Relationship | Cardinality | Foreign Key | `ON DELETE` | `ON UPDATE` | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `User` → `Payment` | `1 : N` | `Payment.userId` → `User.id` | `CASCADE` | `CASCADE` | Membership & renewal payments with Supabase Storage `receiptUrl`. |
| `User` → `Attendance` | `0..1 : N` | `Attendance.userId` → `User.id` | `SET NULL` | `CASCADE` | `userId` is nullable to support unregistered `WALK_IN` guests and preserve check-in logs. |
| `User` → `TrainerSchedule` | `1 : 0..1` | `TrainerSchedule.trainerId` → `User.id` | `CASCADE` | `CASCADE` | `trainerId` has a unique constraint (`TrainerSchedule_trainerId_key`), enforcing 1 schedule per trainer. |
| `User` (Member) → `CoachingEnrollment` | `1 : N` | `CoachingEnrollment.memberId` → `User.id` | `CASCADE` | `CASCADE` | Links the member to their coaching request or admin assignment. |
| `User` (Trainer) → `CoachingEnrollment` | `1 : N` | `CoachingEnrollment.trainerId` → `User.id` | `CASCADE` | `CASCADE` | Links the trainer to the coaching enrollment (`assignedBy` tracks `MEMBER_REQUEST` vs `ADMIN`). |
| `User` → `Notification` | `0..1 : N` | `Notification.userId` → `User.id` | `CASCADE` | `CASCADE` | `userId` is nullable to allow broadcast/system-wide notifications (`userId = NULL`). |
| `User` → `WorkoutProgram` | `1 : N` | `WorkoutProgram.userId` → `User.id` | `CASCADE` | `CASCADE` | Persists BMI calculations and generated multi-day workout splits (`planJson`). |
| `Equipment` | Standalone | — | — | — | Facility asset inventory keyed by unique `code`. |
| `SystemSetting` | Singleton | — | — | — | Global single-row configuration (`id = 1`) for fees, e-wallet info, QR URL, and promos. |

---

## 3. PostgreSQL Enums & Indexes

### Custom Enum Types (`public` schema)

| Enum Name | Allowed Values | Used In |
| :--- | :--- | :--- |
| **Role** | `MEMBER`, `STAFF`, `TRAINER`, `ADMIN`, `OWNER` | `User.role` |
| **AccountStatus** | `ACTIVE`, `PENDING`, `EXPIRED`, `INACTIVE` | `User.status` |
| **PaymentStatus** | `PENDING`, `VERIFIED`, `REJECTED` | `Payment.status` |
| **AttendanceType** | `SELF_CHECKIN`, `WALK_IN`, `STAFF_MANUAL` | `Attendance.type` |
| **EnrollmentStatus** | `PENDING`, `ACCEPTED`, `REJECTED` | `CoachingEnrollment.status` |
| **AssignmentSource** | `MEMBER_REQUEST`, `ADMIN` | `CoachingEnrollment.assignedBy` |

### Unique Indexes & Constraints (`pg_indexes`)

| Table | Index Name | Type | Column(s) |
| :--- | :--- | :--- | :--- |
| `User` | `User_pkey` | Primary Key | `id` |
| `User` | `User_email_key` | Unique Index | `email` |
| `User` | `User_googleId_key` | Unique Index | `googleId` |
| `Payment` | `Payment_pkey` | Primary Key | `id` |
| `Attendance` | `Attendance_pkey` | Primary Key | `id` |
| `TrainerSchedule` | `TrainerSchedule_pkey` | Primary Key | `id` |
| `TrainerSchedule` | `TrainerSchedule_trainerId_key` | Unique Index | `trainerId` |
| `CoachingEnrollment` | `CoachingEnrollment_pkey` | Primary Key | `id` |
| `Equipment` | `Equipment_pkey` | Primary Key | `id` |
| `Equipment` | `Equipment_code_key` | Unique Index | `code` |
| `SystemSetting` | `SystemSetting_pkey` | Primary Key | `id` |
| `Notification` | `Notification_pkey` | Primary Key | `id` |
| `WorkoutProgram` | `WorkoutProgram_pkey` | Primary Key | `id` |

---

## 4. Complete Data Dictionary

### `User` (23 columns)
Stores all system accounts across the 5 RBAC roles (`MEMBER`, `STAFF`, `TRAINER`, `ADMIN`, `OWNER`).

| Column | PostgreSQL Type | Nullable | Default / Constraint | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `text` | NO | PK, `cuid()` | Unique user identifier |
| `name` | `text` | NO | — | Full display name |
| `email` | `text` | NO | UK (`User_email_key`) | Login email address |
| `passwordHash` | `text` | NO | — | `bcryptjs` hashed password |
| `role` | `Role` | NO | `'MEMBER'::"Role"` | RBAC role (`MEMBER`, `STAFF`, `TRAINER`, `ADMIN`, `OWNER`) |
| `status` | `AccountStatus` | NO | `'PENDING'::"AccountStatus"` | Membership/account status |
| `avatar` | `text` | YES | `NULL` | Avatar initials or image reference |
| `phone` | `text` | YES | `NULL` | Contact mobile number |
| `address` | `text` | YES | `NULL` | Home address |
| `emergencyContactName` | `text` | YES | `NULL` | Member emergency contact person |
| `emergencyContactPhone` | `text` | YES | `NULL` | Member emergency contact number |
| `specialty` | `text` | YES | `NULL` | Coaching specialization (Trainers) |
| `contactLink` | `text` | YES | `NULL` | Messenger/Telegram/contact URL (Trainers) |
| `plan` | `text` | YES | `'Monthly'::text` | Selected membership plan (`Monthly` / `Quarterly` / `Yearly`) |
| `membershipEnd` | `timestamp` | YES | `NULL` | Membership expiration timestamp |
| `isDeleted` | `bool` | NO | `false` | Soft-delete flag to preserve historical records |
| `deletedAt` | `timestamp` | YES | `NULL` | Timestamp when the account was archived |
| `googleId` | `text` | YES | UK (`User_googleId_key`) | Verified Google OAuth `sub` identifier |
| `authProvider` | `text` | NO | `'LOCAL'::text` | Authentication origin (`LOCAL` or `GOOGLE`) |
| `resetTokenHash` | `text` | YES | `NULL` | SHA-256 hash of 6-digit password reset code |
| `resetTokenExpiresAt` | `timestamp` | YES | `NULL` | 15-minute expiration timestamp for password reset code |
| `createdAt` | `timestamp` | NO | `CURRENT_TIMESTAMP` | Account creation timestamp |
| `updatedAt` | `timestamp` | NO | Prisma `@updatedAt` | Last profile/status update timestamp |

### `Payment` (14 columns)
Tracks membership and renewal payment submissions, receipt uploads, and staff verification.

| Column | PostgreSQL Type | Nullable | Default / Constraint | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `text` | NO | PK, `cuid()` | Unique payment identifier |
| `userId` | `text` | NO | FK → `User.id` (`CASCADE`) | Paying member ID |
| `memberName` | `text` | NO | — | Member name snapshot at submission |
| `plan` | `text` | NO | — | Membership plan paid (`Monthly` / `Quarterly` / `Yearly`) |
| `amount` | `int4` | NO | — | Amount paid (PHP) |
| `method` | `text` | NO | — | Payment channel (`GCash`, `Maya`, `Cash`, etc.) |
| `referenceNumber` | `text` | NO | — | Transaction reference number |
| `receiptUrl` | `text` | YES | `NULL` | Uploaded receipt URL in Supabase Storage (`receipts` bucket) |
| `status` | `PaymentStatus` | NO | `'PENDING'::"PaymentStatus"` | Verification state (`PENDING`, `VERIFIED`, `REJECTED`) |
| `verifiedBy` | `text` | YES | `NULL` | Staff/Admin verifier snapshot (name + role) |
| `verifiedAt` | `timestamp` | YES | `NULL` | Timestamp of verification or rejection |
| `rejectionReason` | `text` | YES | `NULL` | Required explanation when payment proof is rejected |
| `dateSubmitted` | `timestamp` | NO | `CURRENT_TIMESTAMP` | Date submitted by member |
| `createdAt` | `timestamp` | NO | `CURRENT_TIMESTAMP` | Record creation timestamp |

### `Attendance` (8 columns)
Records member self check-ins, staff-assisted check-ins, and paid walk-in guest passes.

| Column | PostgreSQL Type | Nullable | Default / Constraint | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `text` | NO | PK, `cuid()` | Unique attendance log identifier |
| `userId` | `text` | YES | FK → `User.id` (`SET NULL`) | Member ID (`NULL` for walk-in guests) |
| `name` | `text` | NO | — | Member or walk-in guest name snapshot |
| `type` | `AttendanceType` | NO | — | `SELF_CHECKIN`, `WALK_IN`, or `STAFF_MANUAL` |
| `plan` | `text` | YES | `NULL` | Active plan or `Day Pass` |
| `amount` | `int4` | YES | `NULL` | Walk-in fee collected (PHP), if applicable |
| `status` | `text` | NO | — | Human-readable check-in label |
| `timestamp` | `timestamp` | NO | `CURRENT_TIMESTAMP` | Check-in date and time |

### `TrainerSchedule` (4 columns)
Stores each trainer's weekly available coaching time slots.

| Column | PostgreSQL Type | Nullable | Default / Constraint | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `text` | NO | PK, `cuid()` | Unique schedule identifier |
| `trainerId` | `text` | NO | FK → `User.id` (`CASCADE`), UK | Trainer user ID (1-to-1 with trainer) |
| `scheduleJson` | `jsonb` | NO | `'{}'::jsonb` | Day-to-time-slot map (e.g., Monday → `["6AM", "7AM"]`) |
| `updatedAt` | `timestamp` | NO | Prisma `@updatedAt` | Last schedule update timestamp |

### `CoachingEnrollment` (16 columns)
Tracks member-requested coaching enrollments and admin-assigned trainer pairings.

| Column | PostgreSQL Type | Nullable | Default / Constraint | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `text` | NO | PK, `cuid()` | Unique enrollment identifier |
| `memberId` | `text` | NO | FK → `User.id` (`CASCADE`) | Enrolled member ID |
| `trainerId` | `text` | NO | FK → `User.id` (`CASCADE`) | Assigned trainer ID |
| `memberName` | `text` | NO | — | Member name snapshot |
| `trainerName` | `text` | NO | — | Trainer name snapshot |
| `specialty` | `text` | YES | `NULL` | Trainer specialty snapshot |
| `schedule` | `text` | NO | — | Requested or assigned coaching time slot |
| `status` | `EnrollmentStatus` | NO | `'PENDING'::"EnrollmentStatus"` | `PENDING`, `ACCEPTED`, or `REJECTED` |
| `assignedBy` | `AssignmentSource` | NO | `'MEMBER_REQUEST'::"AssignmentSource"` | Whether initiated by `MEMBER_REQUEST` or `ADMIN` |
| `notes` | `text` | YES | `NULL` | Fitness goals or session notes |
| `contactLink` | `text` | YES | `NULL` | Trainer contact link shared on acceptance |
| `rejectionReason` | `text` | YES | `NULL` | Required reason when a coaching request is declined |
| `isDeleted` | `bool` | NO | `false` | Soft-delete flag when coaching relationship is ended/reassigned |
| `endedAt` | `timestamp` | YES | `NULL` | Timestamp when coaching enrollment was archived |
| `dateSubmitted` | `timestamp` | NO | `CURRENT_TIMESTAMP` | Request/assignment creation date |
| `updatedAt` | `timestamp` | NO | Prisma `@updatedAt` | Last update timestamp |

### `Equipment` (12 columns)
Standalone facility inventory and maintenance condition tracker.

| Column | PostgreSQL Type | Nullable | Default / Constraint | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `text` | NO | PK, `cuid()` | Unique equipment record ID |
| `code` | `text` | NO | UK (`Equipment_code_key`) | Asset code (e.g., `EQ-001`) |
| `name` | `text` | NO | — | Equipment name |
| `category` | `text` | NO | — | Category (`Cardio`, `Strength`, `Free Weights`, `Functional`) |
| `quantity` | `int4` | NO | `1` | Unit count |
| `status` | `text` | NO | `'Operational'::text` | Condition (`Operational`, `Maintenance Required`, `Out of Order`) |
| `lastInspected` | `timestamp` | NO | `CURRENT_TIMESTAMP` | Last inspection timestamp |
| `notes` | `text` | YES | `NULL` | Inspection/repair notes |
| `isDeleted` | `bool` | NO | `false` | Soft-delete flag for retired/archived equipment |
| `deletedAt` | `timestamp` | YES | `NULL` | Timestamp when equipment was archived |
| `createdAt` | `timestamp` | NO | `CURRENT_TIMESTAMP` | Record creation timestamp |
| `updatedAt` | `timestamp` | NO | Prisma `@updatedAt` | Last update timestamp |

### `SystemSetting` (14 columns)
Singleton configuration table (`id = 1`) controlling pricing, payment accounts, and active promos.

| Column | PostgreSQL Type | Nullable | Default / Constraint | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `int4` | NO | PK, `1` | Singleton primary key (`1`) |
| `monthlyFee` | `int4` | NO | `1500` | Monthly membership price (PHP) |
| `quarterlyFee` | `int4` | NO | `4000` | Quarterly (90-day) membership price (PHP) |
| `yearlyFee` | `int4` | NO | `15000` | Yearly membership price (PHP) |
| `dayPassFee` | `int4` | NO | `200` | Walk-in day pass price (PHP) |
| `gcashName` | `text` | NO | `'FITNESS BRIGADE GYM CORP'::text` | Official GCash account name |
| `gcashNumber` | `text` | NO | `'0917-882-9412'::text` | Official GCash mobile number |
| `mayaNumber` | `text` | NO | `'0917-882-9412'::text` | Official Maya mobile number |
| `qrCodeUrl` | `text` | NO | — | Payment QR code image URL |
| `promoTitle` | `text` | NO | — | Active promotional headline |
| `promoDescription` | `text` | NO | — | Promo banner description |
| `promoDiscountPercent` | `int4` | NO | `20` | Promotional discount percentage |
| `promoBannerUrl` | `text` | YES | `NULL` | Promotional banner image URL |
| `updatedAt` | `timestamp` | NO | Prisma `@updatedAt` | Last settings update timestamp |

### `Notification` (6 columns)
Stores per-user alerts and optional system-wide broadcast notifications.

| Column | PostgreSQL Type | Nullable | Default / Constraint | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `text` | NO | PK, `cuid()` | Unique notification ID |
| `userId` | `text` | YES | FK → `User.id` (`CASCADE`) | Target user ID (`NULL` for broadcast alerts) |
| `title` | `text` | NO | — | Notification headline |
| `message` | `text` | NO | — | Notification body text |
| `read` | `bool` | NO | `false` | Read/unread flag |
| `createdAt` | `timestamp` | NO | `CURRENT_TIMESTAMP` | Creation timestamp |

### `WorkoutProgram` (9 columns)
Persists generated multi-day workout splits and member body metrics per generation.

| Column | PostgreSQL Type | Nullable | Default / Constraint | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `text` | NO | PK, `cuid()` | Unique workout program ID |
| `userId` | `text` | NO | FK → `User.id` (`CASCADE`) | Owning member ID |
| `heightCm` | `float8` | NO | — | Member height in centimeters |
| `weightKg` | `float8` | NO | — | Member weight in kilograms |
| `bmi` | `float8` | NO | — | Computed Body Mass Index |
| `goal` | `text` | NO | — | Training goal (e.g., Hypertrophy, Fat Loss) |
| `daysPerWeek` | `int4` | NO | — | Requested split frequency (days/week) |
| `planJson` | `jsonb` | NO | — | Structured multi-day exercise split array |
| `createdAt` | `timestamp` | NO | `CURRENT_TIMESTAMP` | Generation timestamp |

---

## 5. Mock Defense Design Notes (Architecture & Normalization Justification)

1. **Single `User` Table with `Role` Enum + Google OAuth & Password Reset Columns:**
   - All five roles (`MEMBER`, `STAFF`, `TRAINER`, `ADMIN`, `OWNER`) share a single `User` entity for unified authentication (`email` + `passwordHash` or Google OAuth `googleId` / `authProvider`) and RBAC middleware.
   - `resetTokenHash` stores a SHA-256 hash of 6-digit password reset codes (15-minute TTL via `resetTokenExpiresAt`) so raw reset tokens are never stored in the database.
   - `CoachingEnrollment` acts as a many-to-many associative table between members and trainers via two separate foreign keys (`memberId` and `trainerId`) referencing `User.id`.
2. **Why `Equipment` and `SystemSetting` Have No Foreign Keys:**
   - `Equipment` is a shared facility asset register not owned by an individual user; Admin/Staff roles operate on it via RBAC API guards, and the Gemini RAG service reads operational machines (`isDeleted = false` and `status = 'Operational'`) when generating workouts.
   - `SystemSetting` is a singleton configuration table (`id = 1`) holding gym-wide fees, GCash/Maya credentials, and promo metadata read globally by all portals.
3. **3-Tier Delete Architecture (`isDeleted` + Immutable Ledgers + Safe Hard Delete):**
   - `User` (`Members` & `Personnel`), `Equipment`, and `CoachingEnrollment` use soft delete (`isDeleted = true` + `deletedAt`/`endedAt`) with Admin Archive/Restore support so financial ledgers (`Payment`), check-in logs (`Attendance`), and coaching history remain intact.
   - `Payment` and `Attendance` are append-only immutable ledgers (`Attendance.userId` is nullable with `ON DELETE SET NULL` to support unregistered `WALK_IN` guests).
   - `WorkoutProgram` supports safe hard delete (`DELETE /api/workouts/:id`) so members can remove old generated splits without impacting financial or facility records.
4. **Intentional Snapshot Fields (`memberName`, `trainerName`, `verifiedBy`, `Attendance.name`):**
   - Transactional tables intentionally snapshot display names and verifier strings at the time of payment, check-in, or enrollment so receipts and Owner financial ledgers remain historically accurate even if a user later changes their profile name.
5. **Why `jsonb` Is Used for `TrainerSchedule` and `WorkoutProgram`:**
   - `TrainerSchedule.scheduleJson` stores a variable weekly day-to-hour grid without needing dozens of sparse join rows per hour slot.
   - `WorkoutProgram.planJson` stores variable-length multi-day exercise splits (3–5+ days, differing exercises/sets/reps per day) efficiently in PostgreSQL `jsonb`.

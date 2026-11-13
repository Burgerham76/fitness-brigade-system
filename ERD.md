# Entity-Relationship Diagram (ERD) — Fitness Brigade Gym Management System

Generated directly from the production PostgreSQL schema defined in `server/prisma/schema.prisma`.

---

## 1. Mermaid ER Diagram

```mermaid
erDiagram
    User {
        string id PK "cuid()"
        string name
        string email UK
        string passwordHash
        Role role "MEMBER | STAFF | TRAINER | ADMIN | OWNER"
        AccountStatus status "ACTIVE | PENDING | EXPIRED | INACTIVE"
        string avatar "nullable"
        string phone "nullable"
        string address "nullable"
        string emergencyContactName "nullable"
        string emergencyContactPhone "nullable"
        string specialty "nullable (Trainers)"
        string contactLink "nullable (Trainers)"
        string plan "nullable, default Monthly"
        datetime membershipEnd "nullable"
        boolean isDeleted "default false"
        datetime createdAt
        datetime updatedAt
    }

    Payment {
        string id PK "cuid()"
        string userId FK
        string memberName
        string plan
        int amount
        string method
        string referenceNumber
        string receiptUrl "nullable (Supabase Storage)"
        PaymentStatus status "PENDING | VERIFIED | REJECTED"
        string verifiedBy "nullable"
        datetime verifiedAt "nullable"
        datetime dateSubmitted
        datetime createdAt
    }

    Attendance {
        string id PK "cuid()"
        string userId FK "nullable (Walk-in guests)"
        string name
        AttendanceType type "SELF_CHECKIN | WALK_IN | STAFF_MANUAL"
        string plan "nullable"
        int amount "nullable"
        string status
        datetime timestamp
    }

    TrainerSchedule {
        string id PK "cuid()"
        string trainerId FK, UK
        json scheduleJson "default {}"
        datetime updatedAt
    }

    CoachingEnrollment {
        string id PK "cuid()"
        string memberId FK
        string trainerId FK
        string memberName
        string trainerName
        string specialty "nullable"
        string schedule
        EnrollmentStatus status "PENDING | ACCEPTED | REJECTED"
        AssignmentSource assignedBy "MEMBER_REQUEST | ADMIN"
        string notes "nullable"
        string contactLink "nullable"
        datetime dateSubmitted
        datetime updatedAt
    }

    Equipment {
        string id PK "cuid()"
        string code UK
        string name
        string category
        int quantity "default 1"
        string status "default Operational"
        datetime lastInspected
        string notes "nullable"
        datetime createdAt
        datetime updatedAt
    }

    SystemSetting {
        int id PK "singleton, default 1"
        int monthlyFee "default 1500"
        int yearlyFee "default 15000"
        int dayPassFee "default 200"
        string gcashName
        string gcashNumber
        string mayaNumber
        string qrCodeUrl
        string promoTitle
        string promoDescription
        int promoDiscountPercent "default 20"
        string promoBannerUrl "nullable"
        datetime updatedAt
    }

    Notification {
        string id PK "cuid()"
        string userId FK "nullable"
        string title
        string message
        boolean read "default false"
        datetime createdAt
    }

    WorkoutProgram {
        string id PK "cuid()"
        string userId FK
        float heightCm
        float weightKg
        float bmi
        string goal
        int daysPerWeek
        json planJson
        datetime createdAt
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

## 2. Database Enums

| Enum | Allowed Values |
| :--- | :--- |
| **Role** | `MEMBER`, `STAFF`, `TRAINER`, `ADMIN`, `OWNER` |
| **AccountStatus** | `ACTIVE`, `PENDING`, `EXPIRED`, `INACTIVE` |
| **PaymentStatus** | `PENDING`, `VERIFIED`, `REJECTED` |
| **AttendanceType** | `SELF_CHECKIN`, `WALK_IN`, `STAFF_MANUAL` |
| **EnrollmentStatus** | `PENDING`, `ACCEPTED`, `REJECTED` |
| **AssignmentSource** | `MEMBER_REQUEST`, `ADMIN` |

---

## 3. Relationships & Referential Integrity

| Relationship | Cardinality | Foreign Key | `onDelete` Behavior | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `User` → `Payment` | `1 : N` | `Payment.userId` → `User.id` | `Cascade` | Stores membership/renewal submissions and Supabase Storage `receiptUrl`. |
| `User` → `Attendance` | `0..1 : N` | `Attendance.userId` → `User.id` | `SetNull` | `userId` is nullable to support unregistered walk-in guest check-ins (`WALK_IN`). |
| `User` → `TrainerSchedule` | `1 : 0..1` | `TrainerSchedule.trainerId` → `User.id` | `Cascade` | `trainerId` is unique; stores weekly trainer availability as `scheduleJson`. |
| `User` (Member) → `CoachingEnrollment` | `1 : N` | `CoachingEnrollment.memberId` → `User.id` | `Cascade` | Tracks member coaching requests and admin-assigned trainer pairings. |
| `User` (Trainer) → `CoachingEnrollment` | `1 : N` | `CoachingEnrollment.trainerId` → `User.id` | `Cascade` | Links each enrollment to the assigned trainer (`assignedBy` tracks `MEMBER_REQUEST` vs `ADMIN`). |
| `User` → `Notification` | `0..1 : N` | `Notification.userId` → `User.id` | `Cascade` | Stores user-specific or system-wide (`userId = null`) alerts. |
| `User` → `WorkoutProgram` | `1 : N` | `WorkoutProgram.userId` → `User.id` | `Cascade` | Persists BMI calculations and generated multi-day workout splits (`planJson`). |
| `Equipment` | Standalone | — | — | Gym inventory tracking with unique asset `code`. |
| `SystemSetting` | Singleton | — | — | Single-row configuration (`id = 1`) for plan fees, GCash/Maya details, QR URL, and active promo banner. |

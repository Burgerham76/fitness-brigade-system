# Fitness Brigade Gym Management System - Entity Relationship Diagram (ERD)

This document contains the Entity Relationship Diagram (ERD) for the Fitness Brigade Gym Management System. The entities directly align 1-to-1 with the **8 Data Stores** identified in the DFD Level 1 diagram.

---

## 1. Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    %% ==========================================
    %% RELATIONSHIPS BETWEEN THE 8 DFD DATA STORES
    %% ==========================================
    USER_ACCOUNT_DATA ||--o{ PAYMENT_DATA : "submits_or_verifies"
    USER_ACCOUNT_DATA ||--o{ ATTENDANCE : "logs_or_assists"
    USER_ACCOUNT_DATA ||--o{ WORKOUT_PROGRAM : "generates"
    USER_ACCOUNT_DATA ||--o{ COACHING_ENROLLMENTS : "requests_or_coaches"
    USER_ACCOUNT_DATA ||--o{ TRAINER_SCHEDULES : "sets_availability"
    USER_ACCOUNT_DATA ||--o{ GYM_EQUIPMENT_DATA : "manages"
    USER_ACCOUNT_DATA ||--o{ SYSTEM_SETTINGS_DATA : "configures"

    %% ==========================================
    %% ENTITY DEFINITIONS & ATTRIBUTES
    %% ==========================================

    USER_ACCOUNT_DATA {
        int user_id PK
        varchar full_name
        varchar email
        varchar password_hash
        varchar role
        varchar phone
        varchar address
        varchar emergency_contact_name
        varchar emergency_contact_phone
        varchar specialty
        varchar contact_link
        varchar membership_plan
        varchar membership_status
        date membership_start
        date membership_end
        date date_registered
        boolean is_deleted
    }

    PAYMENT_DATA {
        int payment_id PK
        int member_id FK
        int verified_by FK
        varchar plan_type
        decimal amount
        varchar payment_method
        varchar reference_number
        varchar proof_of_transfer
        date payment_date
        varchar verification_status
        date verified_at
    }

    SYSTEM_SETTINGS_DATA {
        int setting_id PK
        int updated_by FK
        decimal monthly_fee
        decimal yearly_fee
        decimal day_pass_fee
        varchar gcash_name
        varchar gcash_number
        varchar maya_number
        varchar qr_code_url
        varchar promo_title
        text promo_description
        int promo_discount_percent
        varchar promo_banner_url
        date last_updated
    }

    ATTENDANCE {
        int attendance_id PK
        int member_id FK
        int logged_by FK
        varchar guest_name
        varchar entry_type
        decimal amount_paid
        date attendance_date
        time time_in
        varchar status
    }

    WORKOUT_PROGRAM {
        int program_id PK
        int member_id FK
        int age
        varchar sex
        float height
        float weight
        float bmi
        varchar fitness_goal
        varchar experience_level
        int days_per_week
        int session_duration
        varchar health_considerations
        text program_details
        date date_generated
    }

    COACHING_ENROLLMENTS {
        int enrollment_id PK
        int member_id FK
        int trainer_id FK
        varchar coaching_type
        varchar preferred_schedule
        varchar notes
        varchar status
        date request_date
        date response_date
    }

    TRAINER_SCHEDULES {
        int schedule_id PK
        int trainer_id FK
        varchar day_of_week
        time start_time
        time end_time
        boolean is_available
    }

    GYM_EQUIPMENT_DATA {
        int equipment_id PK
        int managed_by FK
        varchar equipment_name
        varchar category
        int quantity
        varchar status
        date last_inspected
        varchar notes
    }
```

---

## 2. DFD Level 1 Data Store Mapping

| DFD Level 1 Data Store | ERD Entity | Description |
| :--- | :--- | :--- |
| **D1: User Account Data** | `USER_ACCOUNT_DATA` | Master user records across 5 roles (`ADMIN`, `OWNER`, `STAFF`, `TRAINER`, `MEMBER`), including membership status, emergency contacts, coach contact links, and soft-delete flags. |
| **D2: Payment Data** | `PAYMENT_DATA` | Records member subscription payment submissions (GCash, Maya, Cash), reference numbers, receipt URLs, approval status, and staff verifiers. |
| **D3: System Settings Data** | `SYSTEM_SETTINGS_DATA` | Global gym configuration managed by Admins: pricing tiers (Monthly, Yearly, Walk-in), payment receiver credentials, QR code URL, and promotional banner settings. |
| **D4: Attendance** | `ATTENDANCE` | Facility check-in records: digital member pass entries (`SELF_CHECKIN`), counter-assisted entries (`STAFF_MANUAL`), and non-member day passes (`WALK_IN`). |
| **D5: Workout Program** | `WORKOUT_PROGRAM` | Member physical assessment inputs (Age, Sex, Height, Weight, BMI), fitness goals, and AI-generated weekly workout routines. |
| **D6: Coaching Enrollments** | `COACHING_ENROLLMENTS` | Member requests for personal training/coaching, preferred time slots, notes, and approval status (`PENDING`, `ACCEPTED`, `REJECTED`). |
| **D7: Trainer Schedules** | `TRAINER_SCHEDULES` | Weekly recurring availability time blocks set by trainers and front-desk staff. |
| **D8: Gym Equipment Data** | `GYM_EQUIPMENT_DATA` | Facility asset inventory, categories (Cardio, Strength, Free Weights, Functional), operational health, and maintenance logs. |

---

## 3. Data Dictionary & Relationships

### `USER_ACCOUNT_DATA`
* **`user_id`** (`int`, PK): Unique identifier for each account.
* **`role`** (`varchar`): Role-based access control (`ADMIN`, `OWNER`, `STAFF`, `TRAINER`, `MEMBER`).
* **`membership_plan`** (`varchar`): Subscription tier (`Monthly`, `Yearly`).
* **`membership_status`** (`varchar`): Current status (`ACTIVE`, `PENDING`, `EXPIRED`).
* **`contact_link`** (`varchar`): Direct messaging URL for coaches (e.g., Telegram / WhatsApp).
* **`is_deleted`** (`boolean`): Soft deletion flag to preserve historical payment and attendance audit trails.

### `PAYMENT_DATA`
* **`payment_id`** (`int`, PK): Unique transaction identifier.
* **`member_id`** (`int`, FK $\rightarrow$ `USER_ACCOUNT_DATA.user_id`): Member who submitted payment.
* **`verified_by`** (`int`, FK $\rightarrow$ `USER_ACCOUNT_DATA.user_id`): Staff member who reviewed and approved/rejected the payment.
* **`verification_status`** (`varchar`): Status (`PENDING`, `VERIFIED`, `REJECTED`).

### `SYSTEM_SETTINGS_DATA`
* **`setting_id`** (`int`, PK): Master settings record identifier.
* **`updated_by`** (`int`, FK $\rightarrow$ `USER_ACCOUNT_DATA.user_id`): Admin who performed the latest configuration update.

### `ATTENDANCE`
* **`attendance_id`** (`int`, PK): Unique check-in record identifier.
* **`member_id`** (`int`, FK $\rightarrow$ `USER_ACCOUNT_DATA.user_id`, Nullable): Member ID for registered users; `NULL` for walk-in day pass guests.
* **`logged_by`** (`int`, FK $\rightarrow$ `USER_ACCOUNT_DATA.user_id`, Nullable): Front-desk staff ID for assisted or walk-in entries.
* **`guest_name`** (`varchar`, Nullable): Stored name of the walk-in day pass guest.
* **`entry_type`** (`varchar`): Entry category (`SELF_CHECKIN`, `STAFF_MANUAL`, `WALK_IN`).

### `WORKOUT_PROGRAM`
* **`program_id`** (`int`, PK): Unique workout plan record identifier.
* **`member_id`** (`int`, FK $\rightarrow$ `USER_ACCOUNT_DATA.user_id`): Member who generated the routine.
* **`program_details`** (`text`): Structured daily workout split and exercises.

### `COACHING_ENROLLMENTS`
* **`enrollment_id`** (`int`, PK): Unique coaching enrollment request identifier.
* **`member_id`** (`int`, FK $\rightarrow$ `USER_ACCOUNT_DATA.user_id`): Member requesting personal training.
* **`trainer_id`** (`int`, FK $\rightarrow$ `USER_ACCOUNT_DATA.user_id`): Trainer assigned to or requested for the session.
* **`status`** (`varchar`): Request lifecycle (`PENDING`, `ACCEPTED`, `REJECTED`, `COMPLETED`).

### `TRAINER_SCHEDULES`
* **`schedule_id`** (`int`, PK): Unique schedule slot identifier.
* **`trainer_id`** (`int`, FK $\rightarrow$ `USER_ACCOUNT_DATA.user_id`): Trainer whose availability is defined.
* **`is_available`** (`boolean`): Whether the trainer is available during the specified day and time slot.

### `GYM_EQUIPMENT_DATA`
* **`equipment_id`** (`int`, PK): Unique machine/equipment identifier.
* **`managed_by`** (`int`, FK $\rightarrow$ `USER_ACCOUNT_DATA.user_id`): Admin responsible for inventory updates.
* **`status`** (`varchar`): Operational status (`Operational`, `Maintenance Required`, `Out of Order`).


# Fitness Brigade — Gym Management System Prototype

A complete, high-fidelity single-page web prototype developed using **HTML5, CSS3 (Tailwind CSS), and Vanilla JavaScript (ES6+)**, based on the official Figma design system and adapted to meet all panel defense and operational requirements.

---

## Quick Start Options

1. **Option 1: Double-Click `start.bat`** (Windows)
   * Automatically launches the local server and opens `http://localhost:8080/` in your browser.

2. **Option 2: Direct File Open**
   * Double-click [index.html](file:///c:/Users/aaron/FITNESSBRIGADESYSTEM/index.html) to open the prototype directly in Google Chrome, Microsoft Edge, or any modern browser.

3. **Option 3: Command Line**
   ```bash
   node server.js
   ```

---

## Demo Test Accounts (Default Password: `password`)

You can log in manually or use the **Quick Demo Switcher** bar at the top of the screen:

| Role | Email | Password | Access / Purpose |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@gym.com` | `password` | Equipment CRUD, System Settings, Pricing, Promo Banners, Staff Accounts |
| **Gym Owner** | `owner@gym.com` | `password` | Business intelligence, revenue metrics, gross income ledger, active memberships |
| **Gym Staff** | `staff@gym.com` | `password` | Attendance, **Log Walk-in Pass**, Manual Assisted Check-in, Payment Verification |
| **Trainer / Coach** | `trainer@gym.com` | `password` | Active clients roster, review coaching enrollment requests, shift schedule |
| **Active Member** | `member@gym.com` | `password` | **Self Check-in Digital Pass**, AI Workout generator, Coach booking, Pay online |
| **Pending Member** | `pending@gym.com` | `password` | **Restricted Gated Access**: Can only view Dashboard and Pay Online until verified |

---

## Key Features & New Additions

### 1. Member Self-Registration & Restricted Gating
* **Self-Registration**: New members can register their own accounts directly from the login page, filling in personal info, emergency contacts, and selecting their preferred plan (Monthly vs Yearly).
* **Restricted Unpaid State**: Upon registration, members are set to **"Pending Verification"**.
* **Lockwall**: Unpaid members can **only access Dashboard and Pay Online**. Clicking Self Check-in, AI Workout Programs, or Coach Enrollment triggers an informative lockwall notice prompting online payment.

### 2. Self Check-in & Animated Digital Member Pass
* Active members click **"SELF CHECK-IN (SHOW PASS)"** on their phone or tablet.
* **Instant Attendance Auto-Logging**: The action immediately records their visit in the central attendance records.
* **Digital Pass Modal**: Displays an animated pulsating green badge (**"VALID ENTRY GRANTED"**), live timestamp, member ID, avatar, and expiration date to present to counter staff.

### 3. Staff Attendance & "+ Log Walk-in Day Pass"
* Replaced staff member creation with a fast **"+ Log Walk-in Pass"** action button.
* Staff enters the guest's name, collects the fee (default: **₱200**, configurable), and it automatically logs the timestamp, passes, and daily revenue.
* **Manual Assisted Check-in**: Retained for active members who have a dead battery, no phone, or no mobile data.

### 4. Admin Equipment Management (CRUD)
* Full asset tracking table with category filtering (Cardio, Strength, Free Weights, Functional).
* Real-time condition badges (**Operational**, **Maintenance Required**, **Out of Order**).
* Full CRUD capabilities: Add new machines, update condition/notes, and delete items.

### 5. Admin System Settings & Dynamic Pricing
* **E-Wallet Credentials**: Edit GCash / Maya account name, phone numbers, and QR code image URL.
* **Dynamic Pricing**: Set Monthly Fee (default: ₱1,500), Yearly Fee (default: ₱15,000), and Walk-in Day Pass Fee (default: ₱200).
* **Promotional Banner**: Upload or update promo image URLs, headlines, and descriptions, which dynamically render at the top of the Member Dashboard.

### 6. Online Payment (Monthly & Yearly Only)
* Walk-in option removed from online member payments.
* Members choose between **Monthly (₱1,500)** or **Yearly (₱15,000)** (prices pulled live from Admin Settings).
* Upload proof of payment and transaction reference number.
* Staff verifies the payment with one click, which **automatically updates the member status to ACTIVE** and extends their subscription.


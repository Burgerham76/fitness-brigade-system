# FITNESS BRIGADE — FULL BUILD DIRECTIVE

You are a senior front-end engineer. Build the complete, presentation-ready **Fitness Brigade** gym management web app as a single-page application using only vanilla HTML, CSS, and JavaScript with CDN dependencies — no build tools, no npm.

Write every file completely. No `// TODO`, no placeholder functions, no truncated code. If a section is long, keep writing — do not summarize or skip.

---

## TECH STACK & DEPENDENCIES

Load these from CDN in `index.html`:
```html
<script src="https://cdn.tailwindcss.com"></script>
<script>
  tailwind.config = {
    theme: {
      extend: {
        colors: {
          brand: '#CC0000',
          'brand-hover': '#B30000',
          dark: '#111111',
        }
      }
    }
  }
</script>
<script src="https://unpkg.com/lucide@latest"></script>
```

**Rule:** Every time you write HTML into the DOM via `innerHTML` or `insertAdjacentHTML`, immediately call `lucide.createIcons()` on the next line. Create a global helper at the top of `app.js`:
```js
function render(el, html) {
  el.innerHTML = html;
  lucide.createIcons();
}
```
Use `render()` everywhere instead of direct `innerHTML` assignment.

**Fonts:** `font-family: 'Inter', system-ui, -apple-system, sans-serif;` via Google Fonts CDN.

**No chart library.** All charts are drawn with inline SVG (hand-coded `<polyline>`, `<rect>`, `<path>` elements with calculated coordinates).

---

## FILE STRUCTURE

Create all files at these exact paths:

```
fitness-brigade/
├── index.html
├── assets/
│   ├── css/style.css
│   └── js/
│       ├── store.js
│       ├── auth.js
│       ├── components.js
│       ├── app.js
│       └── views/
│           ├── login.js
│           ├── staff.js
│           ├── owner.js
│           ├── member.js
│           ├── trainer.js
│           └── admin.js
└── README.md
```

Use `<script type="module">` in `index.html`. All JS files use ES6 `import`/`export`.

**Write files in this order if context is limited:** `index.html` → `store.js` → `auth.js` → `components.js` → `app.js` → `login.js` → `staff.js` → `member.js` → `trainer.js` → `owner.js` → `admin.js` → `style.css` → `README.md`

---

## DATA LAYER — `store.js`

On first load, if `localStorage.getItem('fb_bootstrapped')` is falsy, seed all data and set that flag to `"1"`.

### `fb_settings`
```json
{
  "monthlyPrice": 1500,
  "dayPassPrice": 150,
  "gcashNumber": "0917-882-9412",
  "gcashQrUrl": "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=FitnessBrigadeGCash",
  "promoTitle": "Summer Power Surge Promo",
  "promoDescription": "Enroll for 3 months upfront and get 1 free personal training session!",
  "promoBannerUrl": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80"
}
```

### `fb_users` — array of user objects
```json
[
  { "id": "USR-001", "role": "admin",   "name": "Alex Mercado",      "email": "admin@fitnessbrigade.com",   "password": "admin123",   "status": "Active" },
  { "id": "USR-002", "role": "staff",   "name": "Rowena Santos",     "email": "staff@fitnessbrigade.com",   "password": "staff123",   "status": "Active" },
  { "id": "USR-003", "role": "owner",   "name": "Vicente Reyes",     "email": "owner@fitnessbrigade.com",   "password": "owner123",   "status": "Active" },
  { "id": "USR-004", "role": "trainer", "name": "Coach Marcus Cruz", "email": "trainer@fitnessbrigade.com", "password": "trainer123", "status": "Active", "specialty": "Taekwondo & Strength", "contactLink": "https://t.me/coach_marcus" },
  { "id": "USR-005", "role": "member",  "name": "Juan Dela Cruz",    "email": "member@fitnessbrigade.com",  "password": "member123",  "status": "Active",  "daysLeft": 22, "checkedInToday": false, "phone": "0917-555-0001", "address": "Quezon City", "emergencyName": "Rosa Dela Cruz", "emergencyPhone": "0917-555-0002", "membershipType": "Monthly", "enrolledProgram": null, "savedWorkout": null },
  { "id": "USR-006", "role": "member",  "name": "Bea Alonzo",        "email": "newuser@fitnessbrigade.com", "password": "user123",    "status": "Pending", "daysLeft": 0,  "checkedInToday": false, "phone": "0917-555-0003", "address": "Makati City",  "emergencyName": "Tony Alonzo",   "emergencyPhone": "0917-555-0004", "membershipType": "Monthly", "enrolledProgram": null, "savedWorkout": null }
]
```

### `fb_attendance`
Pre-seed 3 records using today's date string. Each record:
```json
{ "id": "ATT-101", "name": "Juan Dela Cruz", "memberId": "USR-005", "type": "Self-Service (App)", "timestamp": "08:15 AM", "date": "<TODAY_ISO>" }
{ "id": "ATT-102", "name": "Carlos Dizon",   "memberId": "MBR-042", "type": "Staff Fallback",     "timestamp": "09:02 AM", "date": "<TODAY_ISO>" }
{ "id": "ATT-103", "name": "Ramon Valdes",   "memberId": "N/A",     "type": "Walk-in Day Pass",   "timestamp": "10:14 AM", "date": "<TODAY_ISO>" }
```
Use `new Date().toISOString().split('T')[0]` for the date value when seeding.

### `fb_payments`
```json
[
  { "id": "PAY-501", "memberId": "USR-006", "memberName": "Bea Alonzo",     "amount": 1500, "date": "<TODAY>", "method": "GCash", "refNumber": "902188412", "receiptB64": null, "status": "Pending",  "type": "Monthly Membership" },
  { "id": "PAY-502", "memberId": "USR-005", "memberName": "Juan Dela Cruz", "amount": 1500, "date": "3 days ago", "method": "GCash", "refNumber": "881290311", "receiptB64": null, "status": "Verified", "type": "Monthly Membership" },
  { "id": "PAY-503", "memberId": "N/A",     "memberName": "Ramon Valdes",   "amount": 150,  "date": "<TODAY>", "method": "Cash",  "refNumber": "CASH-REC",  "receiptB64": null, "status": "Verified", "type": "Walk-in Day Pass" }
]
```

### `fb_equipment`
4 pre-seeded records, each with structure:
```json
{
  "id": "EQP-001", "name": "Life Fitness T5 Treadmill", "category": "Cardio",
  "location": "Cardio Floor A", "status": "Operational",
  "maintenanceLogs": [
    { "date": "2026-08-15", "type": "Routine Service", "performedBy": "TechCare PH", "cost": 2500, "notes": "Belt lubrication and calibration", "statusChange": "Operational" }
  ]
}
```
Other equipment: "Hammer Strength Chest Press" (Strength, Weights Area, Operational), "Concept2 Rower" (Cardio, Functional Area, Maintenance Required), "Olympic Barbell Station" (Strength, Free Weights, Operational).

### `fb_trainers`
```json
[
  { "id": "TRN-001", "name": "Coach Marcus Cruz", "programs": ["Taekwondo Program", "Strength Coaching"], "availability": {}, "userId": "USR-004" },
  { "id": "TRN-002", "name": "Coach Sarah Lim",   "programs": ["Zumba Group Fitness"],                   "availability": {} },
  { "id": "TRN-003", "name": "Coach Dennis Tan",  "programs": ["1-on-1 Hypertrophy Training"],           "availability": {} }
]
```

### `fb_enrollments`
```json
[
  { "id": "ENR-01", "memberId": "USR-005", "memberName": "Juan Dela Cruz", "trainerId": "TRN-001", "trainerName": "Coach Marcus Cruz", "program": "Taekwondo Program",        "scheduleNotes": "Mon/Wed 6PM", "status": "Pending" },
  { "id": "ENR-02", "memberId": "N/A",     "memberName": "Maria Clara",    "trainerId": "TRN-001", "trainerName": "Coach Marcus Cruz", "program": "1-on-1 Personal Training", "scheduleNotes": "Tue/Thu 7AM", "status": "Accepted" }
]
```

### `fb_staff` (for Admin's staff table — separate from `fb_users` for CRUD flexibility)
Pre-seed the staff/trainer accounts from `fb_users` roles `staff` and `trainer` here. Structure:
```json
{ "id": "STF-001", "name": "Rowena Santos", "email": "staff@fitnessbrigade.com", "role": "Staff", "status": "Active" }
```

### Store helper functions to export from `store.js`:
- `getAll(key)` — `JSON.parse(localStorage.getItem(key)) ?? []`
- `saveAll(key, data)` — `localStorage.setItem(key, JSON.stringify(data))`
- `getOne(key, id)` — finds by `.id`
- `upsert(key, record)` — updates if id exists, appends if not
- `remove(key, id)` — filters out by id
- `getSettings()` / `saveSettings(obj)` — for `fb_settings`

---

## AUTH — `auth.js`

```js
export function login(email, password) { ... }   // returns user object or null
export function logout() { ... }                 // clears fb_session
export function getSession() { ... }             // returns parsed fb_session or null
export function register(formData) { ... }       // creates new member, logs them in
```

`login()`: find user in `fb_users` by email+password. If found, save to `localStorage.fb_session` as JSON string. Return the user.

`register()`: assign a new `id` (`MBR-` + timestamp), role `"member"`, status `"Pending"`, `daysLeft: 0`. Save to `fb_users` via `upsert`. Auto-login by setting `fb_session`. Required fields: Full Name, Email, Password, Contact Number, Address, Emergency Contact Name, Emergency Contact Number.

---

## COMPONENTS — `components.js`

Build and export these reusable functions. Each returns an HTML string (not a DOM node):

### `Toast(message, type)` — `type`: `'success'|'error'|'warning'`
Injects a fixed-position toast at bottom-right. Auto-removes after 3.5 seconds. Uses Tailwind. Animates in from bottom.

### `Modal({ id, title, bodyHtml, footerHtml, size })` — `size`: `'sm'|'md'|'lg'|'xl'`
Returns a full-screen dimmed backdrop + centered card modal. Include a close button (×) that calls `closeModal(id)`. Export `openModal(id)` and `closeModal(id)` functions that add/remove a `hidden` class.

### `StatCard({ title, value, icon, sub, color })` 
Returns a white card with icon, large value, title, and optional subtitle/trend text.

### `Badge(text, color)` — `color`: `'green'|'red'|'yellow'|'gray'|'blue'`
Returns a small pill `<span>` with appropriate Tailwind bg/text classes.

### `Avatar(name, size)` — `size`: `'sm'|'md'|'lg'`
Returns a red circle with white initials (first letter of first + last word of name). Sizes: sm=8, md=10, lg=16 (Tailwind w/h units).

### `EmptyState(message)`
Centered gray placeholder with a lucide `inbox` icon and message text.

### `ConfirmDialog({ id, title, body, confirmLabel, confirmClass, onConfirm })`
A modal pre-wired with Cancel and a confirm button. `onConfirm` is a JS function stored on `window.__confirmCallbacks[id]`.

---

## APP ROUTER — `app.js`

```js
import { getSession } from './auth.js';
import { renderLogin } from './views/login.js';
import { renderStaff } from './views/staff.js';
// ... etc

const app = document.getElementById('app');

export function navigate(role, tab = null) {
  // clear any lingering setInterval timers stored in window.__intervals
  (window.__intervals || []).forEach(clearInterval);
  window.__intervals = [];

  switch(role) {
    case 'staff':   renderStaff(app, tab); break;
    case 'owner':   renderOwner(app, tab); break;
    case 'member':  renderMember(app, tab); break;
    case 'trainer': renderTrainer(app, tab); break;
    case 'admin':   renderAdmin(app, tab); break;
    default:        renderLogin(app); break;
  }
}

// On page load:
const session = getSession();
if (session) navigate(session.role);
else renderLogin(app);
```

**Top Bar** (rendered inside each role view, not globally): 
- Fixed `h-14` white bar, `FITNESS BRIGADE` wordmark in `#CC0000` on the left.
- Right side: formatted live date (updates every 60 seconds via `setInterval` — push interval ID to `window.__intervals`), "Welcome back, [Name]" text, and Avatar circle.
- Clicking Avatar shows inline dropdown with "My Profile" and "Log Out".
- "Log Out" calls `logout()` then `navigate(null)`.
- "My Profile" opens the Profile modal.

**Profile Modal** (same for all roles):
- Read-only Email field.
- Editable Full Name field.
- Change Password: Current Password, New Password, Confirm Password. Validate match client-side — if mismatch, show inline red error text under Confirm field without submitting.
- Trainer-only section: "Contact Link" input with helper text "Members see this after enrollment is accepted."
- Save: update the user record in `fb_users` and `fb_session`. Show success Toast.

---

## VIEW: LOGIN — `views/login.js`

**Layout:** Full-screen split. Left 55% dark `#111111` panel. Right 45% white panel.

**Left panel:**
- Two CSS `clip-path` red (`#CC0000`) geometric triangle accents (one top-right corner, one bottom-left), opacity 12–15%.
- Vertical 2px red accent stripe, right side, mid-height.
- "FITNESS" in tiny red spaced caps above "BRIGADE" in large white bold.
- Tagline: "Manage your fitness journey, digitally." in gray-400.
- 3 feature callouts (icon circle + text), hidden on mobile:
  - credit-card icon → "Track your membership and payments in one place"
  - calendar icon → "Book sessions with your trainer instantly"
  - dumbbell icon → "Get AI-generated workout plans built for you"

**Right panel:** Toggle between Log In form and Create Account form via tab buttons.

**Log In form:** Email, Password, red "Log In" button, "Forgot password?" link (non-functional, UI only). Muted text: "Having trouble? Contact your gym administrator."

**Create Account form:** Full Name, Email, Password, Confirm Password, Contact Number, Address, Emergency Contact Name, Emergency Contact Number. Red "Create Account" button. On submit: call `register()`, then `navigate(member)`.

**Validation:** Show inline red error text for mismatched passwords. Show "Invalid credentials" under the login button on failed login.

**Mobile:** Left panel collapses to a short top band showing only the wordmark. Form fills full width below.

---

## VIEW: STAFF — `views/staff.js`

Sidebar navigation (left, `#111111`) + content area (right). Active tab highlighted in red.

**Tabs:** Dashboard · Members · Attendance · Trainer Schedules · Payments · Enrollments

### Dashboard
4 stat cards: Total Active Members (count `fb_users` where role=member and status=Active), Today's Check-ins (count `fb_attendance` where date=today), Pending Payments (count `fb_payments` where status=Pending), Pending Enrollments (count `fb_enrollments` where status=Pending).

Recent activity list: last 5 attendance records, newest first.

### Member Records
Searchable table: Member ID, Name, Contact, Membership Type, Status badge, Days Left, Actions.
Filters: All / Active / Pending / Expired status.
"View Profile" button opens a slide-over drawer (right side panel, overlaid) showing all intake fields.

### Attendance Logging
**Search bar** at top: type member name or ID → shows matching result card with Avatar, Name, Status badge, "Check In" button. Clicking Check In appends to `fb_attendance` as `"Staff Fallback"` type.

**"+ Log Walk-in Day Pass"** prominent red button below search. Opens modal:
- Guest Full Name (text input)
- Contact Number (text input)  
- Day Pass Fee display: "₱{settings.dayPassPrice}" (read from `fb_settings`, not hardcoded)
- Payment Method: Cash / GCash toggle
- Submit: append to `fb_attendance` as `"Walk-in Day Pass"` AND append a Verified payment to `fb_payments` (amount = dayPassPrice, status = "Verified", method = selected). Show success Toast.

**Today's Attendance table:** Timestamp, Name, Member ID, Check-in Type, Status badge. Newest first.

### Trainer Schedules
Filter bar: trainer name dropdown, class type dropdown.
7-day grid (Mon–Sun columns, 6AM–9PM time rows). Color-coded blocks per trainer:
- Coach Marcus Cruz → red
- Coach Sarah Lim → blue  
- Coach Dennis Tan → green

Pre-populate with realistic schedule slots. Legend below grid.

### Payment Verification
Table: Member Name, Amount, Date, Payment Method, Ref Number, Receipt (thumbnail), Status badge, Actions.

Receipt thumbnail: if `receiptB64` is set, show `<img src="data:image/jpeg;base64,{receiptB64}">` small thumbnail. If null, show a gray placeholder box with an image icon.

Clicking the thumbnail or a "View Receipt" button opens a Modal (lg size) showing the full receipt image or placeholder.

"Verify" button (green): only shown on Pending rows.
- Update `fb_payments` record status to "Verified".
- Find the matching user in `fb_users` by `payment.memberId`, set `status = "Active"`, `daysLeft = 30`.
- Save both. Show success Toast. Re-render the table.

"Reject" button (red outline): only shown on Pending rows.
- Update `fb_payments` status to "Rejected". Show error Toast. Re-render.

### Enrollment Overview
Read-only table: Member Name, Trainer / Class, Schedule Notes, Date, Status badge.

---

## VIEW: OWNER — `views/owner.js`

Sidebar: Dashboard · Reports & Analytics · Revenue & Financials

Strictly read-only. No create/edit/delete buttons anywhere.

### Dashboard
3 stat cards: Revenue This Month (sum of Verified payments this month in ₱), New Registrations (count of members registered this month), Total Active Members.
Quick-access buttons: "View Analytics" (navigates to analytics tab), "View Financials" (navigates to financials tab).

### Reports & Analytics
**12-Month Registration Trend** — inline SVG line chart. Hard-code 12 monthly values (Jan–Dec 2026) as a data array: `[25,30,28,35,38,32,40,42,38,45,48,50]`. Draw as a `<polyline>` on a 600×200 SVG viewBox. Add gridlines, month labels on X axis, count labels on Y axis, red stroke line.

**7-Day Attendance Bar Chart** — inline SVG bar chart. Values: Mon 65, Tue 72, Wed 68, Thu 70, Fri 75, Sat 82, Sun 60. Draw `<rect>` elements with red fill, white value labels on top.

**Most Enrolled Trainers table:** Rank, Name, Program, Total Enrollments (count from `fb_enrollments`).

**Export CSV button:** On click, generate a real downloadable `.csv` file from `fb_attendance` data using a Blob + `URL.createObjectURL` + temporary `<a>` click.

### Revenue & Financials
Monthly / Yearly toggle (pill buttons).

3 summary cards: Total Revenue (₱), Total Confirmed Payments (count), Average Payment Value (₱).

Payments table: Member Name, Amount, Date, Payment Method (GCash/Cash badge), Type, Status badge.

Monthly: filter `fb_payments` where date is current month and status = Verified.
Yearly: all Verified payments.

"Download CSV" button — same Blob download technique as above.

---

## VIEW: MEMBER — `views/member.js`

Tab bar at top (horizontal): My Membership · Pay Now · Enroll · AI Workout Program · Notifications

**Lockwall mechanism:** For tabs "AI Workout Program" and "Enroll", if the current member's `status !== "Active"`, render the tab content as a frosted glass overlay:
```html
<div class="relative">
  <div class="filter blur-sm pointer-events-none opacity-40"><!-- blurred content placeholder --></div>
  <div class="absolute inset-0 flex flex-col items-center justify-center bg-white/70 backdrop-blur-sm rounded-xl">
    <i data-lucide="lock" class="w-10 h-10 text-gray-400 mb-3"></i>
    <p class="font-semibold text-gray-600">Complete your membership payment to unlock.</p>
    <button onclick="..." class="mt-4 bg-brand text-white px-5 py-2 rounded-lg">Pay Now</button>
  </div>
</div>
```

### My Membership tab
**If status = "Active":**
- Days remaining progress bar (red fill, percentage = daysLeft/30 * 100).
- Large "Self Check-In Today" red button.
  - If `checkedInToday = true`: button is disabled, shows pulsing green **Daily Entry Pass** card instead: Avatar, Name, "Checked in at {timestamp} — Valid for Today", green checkmark badge.
  - If `checkedInToday = false`: clicking the button appends to `fb_attendance` as `"Self-Service (App)"`, sets `user.checkedInToday = true` in `fb_users` and `fb_session`, re-renders the tab.
- Active program card (if `user.enrolledProgram` is set).
- Promo banner: `<img src="{settings.promoBannerUrl}">` with title and description from `fb_settings`.

**If status = "Pending" or "Expired":**
- Check-in button disabled with message "Active membership required to check in."
- Promo banner still shows.

### Pay Now tab
Display current `fb_settings.monthlyPrice` (e.g. ₱1,500).
Display GCash number from `fb_settings.gcashNumber`.
Display QR code: `<img src="{fb_settings.gcashQrUrl}">`.

Form fields:
- GCash Reference Number (text, required)
- Upload Receipt (file input, `accept="image/*"`)

On submit:
- Read the file using `FileReader.readAsDataURL()`.
- In the `onload` callback, strip the `data:image/...;base64,` prefix and store the base64 string.
- Append a new record to `fb_payments`: status = "Pending", receiptB64 = base64 string.
- Update the member's own record in `fb_users`: add a note that payment is pending.
- Show success Toast: "Payment submitted! Staff will verify within 24 hours."

### Enroll tab (Active members only, else lockwall)
3 trainer cards (one per trainer from `fb_trainers`), each showing: Avatar, Name, Programs offered, a "Request Enrollment" button.

Clicking "Request Enrollment" opens a modal: Schedule Preference textarea, Notes textarea. Submit appends to `fb_enrollments` with status "Pending". Show success Toast.

If member already has a Pending or Accepted enrollment with this trainer, show "Already Enrolled" badge on that card.

Accepted enrollments: show the trainer's `contactLink` prominently on the card with an external link icon.

### AI Workout Program tab (Active members only, else lockwall)
**Assessment form** — all fields required:
- Age (number)
- Sex (Male / Female radio)
- Height cm (number) + Weight kg (number)
- Live BMI badge: calculate and display as user types (formula: weight / (height/100)²). Color code: Underweight (<18.5) blue, Normal (18.5–24.9) green, Overweight (25–29.9) yellow, Obese (≥30) red.
- Experience Level (Beginner / Intermediate / Advanced radio)
- Days per week (1–7 number input)
- Session duration (30 / 45 / 60 / 90 min buttons)
- Goals (multi-select toggle cards): Weight Loss, Build Muscle, Improve Endurance, Flexibility, Sport Performance
- Injuries or limitations (textarea, optional)

**"Generate My Program" button** — rule-based algorithm (no external API):

```
Logic:
- Determine split type:
  * 1-2 days/week → Full Body
  * 3 days/week → Push/Pull/Legs or Full Body
  * 4 days/week → Upper/Lower split
  * 5-6 days/week → PPL + rest days
  * 7 days/week → 6-day PPL with 1 active recovery
- For each training day, generate an exercise table based on goals + experience:
  * Beginner: 3 sets × 10-12 reps, 60s rest, compound lifts
  * Intermediate: 4 sets × 8-10 reps, 90s rest, compound + isolation
  * Advanced: 5 sets × 5-8 reps, 2min rest, periodized
- Weight Loss: higher reps (12-15), circuit-style, cardio finisher
- Build Muscle: moderate reps (8-12), progressive overload focus
- Endurance: drop sets, longer duration, cardio emphasis
- Assign realistic exercises per day:
  * Push: Bench Press, Overhead Press, Tricep Dips, Lateral Raises
  * Pull: Deadlift, Barbell Row, Pull-ups, Bicep Curls
  * Legs: Squat, Romanian Deadlift, Leg Press, Calf Raises
  * Full Body: Squat, Bench, Row, Overhead Press, Deadlift
```

**Output display:** Card per training day. Each card: Day label (e.g. "Day 1 — Push Day"), table with columns Exercise, Sets, Reps, Rest.

"Save Program" button: save the generated plan to `user.savedWorkout` in `fb_users`. Show Toast. Saved plan appears as a card on My Membership tab.

"Regenerate" button: re-runs the algorithm and replaces the output.

### Notifications tab
Static list of 4 notifications with unread indicator dots (red dot on unread). Types: success (enrollment accepted, shows trainer contact link), warning (membership expiring), success (payment verified), error (payment rejected).

---

## VIEW: TRAINER — `views/trainer.js`

Sidebar: Dashboard · Set Availability · Enrollment Requests · Active Clients

### Dashboard
3 stat cards: Active Clients (count from `fb_enrollments` for this trainer, status=Accepted), Pending Requests (status=Pending), Today's Schedule (count of availability slots for today).
Recent enrollment activity list.

### Set Weekly Availability
7-column (Mon–Sun) × 16-row (6AM–9PM) interactive grid. Each cell is a toggle button.
- Default: gray (unavailable)
- Clicked: red background, white text "Available"

"Save Availability" persists the selected slots to `fb_trainers` for this trainer's userId. Show success Toast.

On re-visiting this tab, restore previously saved availability.

### Enrollment Requests
Cards for each pending enrollment for this trainer. Show: Member Name, Program, Schedule Notes.
"Accept" button (green): update `fb_enrollments` status to "Accepted". Show Toast: "Request accepted. {memberName} can now see your contact link."
"Reject" button (red outline): update status to "Rejected". Show Toast.

### Active Clients
Table: Client Name, Enrolled Program, Schedule Notes, Enrollment Date, Actions.
"Remove" button (red outline, trash icon): opens ConfirmDialog — "Remove client?" body "Are you sure you want to remove {name}?". On confirm: set enrollment status to "Removed" in `fb_enrollments`. Row disappears from list.
Empty state when no clients.

---

## VIEW: OWNER — (already specified above)

---

## VIEW: ADMIN — `views/admin.js`

Sidebar: Dashboard · Members · Attendance · Trainer Schedules · Payments · Enrollments · [divider + "ADMIN" section label] · Staff Accounts · Equipment · Settings

Admin inherits all Staff capabilities. All Staff tabs render identically for Admin.

### Dashboard
5 stat cards: Total Active Members, Today's Check-ins, Pending Payments, Pending Enrollments, Total Staff Accounts.
Recent activity list. "Create Staff Account" button top-right.

### Staff Accounts
Table: Name, Email, Role badge, Status badge, Actions.

**"Create Staff Account" modal:** Name, Email, Role dropdown (Staff / Trainer / Owner), Password. Submit: append to `fb_users` and `fb_staff`. Show Toast.

**Edit** (pencil icon): opens pre-filled modal. Save updates record.

**Deactivate / Reactivate** (toggle icon, amber/green): simple confirm dialog ("Deactivate {name}? This suspends their access but can be reversed."). Updates `status`. Badge updates immediately.

**Delete** (trash icon, red): type-to-confirm dialog. Show a red warning box: "This is irreversible. Type the staff member's full name to confirm." Input field. Delete button disabled until input matches name exactly. On confirm: remove from `fb_users` and `fb_staff`.

### Equipment Management
Metrics row: Total Assets, In Service, Needs Attention (Equipment with status ≠ Operational), Out of Order.

Table: Equipment ID, Name, Category, Location, Status badge, Actions.

**"Add Equipment" modal:** Name, Category, Location, Status dropdown. Appends to `fb_equipment`.

**"Log Maintenance Event"** button per row (wrench icon): opens modal with:
- Event Type: Inspection / Routine Service / Repair / Emergency Repair (dropdown)
- Performed By (text)
- Cost ₱ (number)
- New Status (dropdown: Operational / Maintenance Required / Out of Order)
- Notes (textarea)
Appends to `equipment.maintenanceLogs` and updates equipment status. Show Toast.

**View History** per row: opens modal listing all past maintenance log entries in a timeline style.

**"Retire Asset"** (soft delete): sets status to "Retired". Row remains but greyed out. Confirm dialog required.

### System Settings
**Membership Fees section:** Monthly Fee (₱) and Walk-in Day Pass Fee (₱) number inputs. Save button updates `fb_settings`. Show Toast.

**Online Payment section:** GCash Number (text) and QR Code URL (text) inputs. Save updates `fb_settings`.

**Promo Banner section:** Title, Description, Image URL text inputs. Live preview below: shows the banner exactly as members will see it. Save updates `fb_settings`. Toast.

---

## STYLES — `assets/css/style.css`

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap');

* { box-sizing: border-box; }
body { font-family: 'Inter', system-ui, -apple-system, sans-serif; }

/* Custom scrollbar */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: #f1f1f1; }
::-webkit-scrollbar-thumb { background: #CC0000; border-radius: 3px; }

/* Sidebar scroll */
.sidebar-nav { scrollbar-width: thin; scrollbar-color: #CC0000 #1a1a1a; }

/* Toast animation */
@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}
.toast-enter { animation: slideUp 0.3s ease forwards; }

/* Digital pass pulse */
@keyframes passPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.4); }
  50%       { box-shadow: 0 0 0 12px rgba(34,197,94,0); }
}
.pass-active { animation: passPulse 2s infinite; }

/* Lockwall overlay */
.lockwall { backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }

/* Smooth tab transitions */
.tab-content { animation: slideUp 0.2s ease forwards; }
```

---

## README.md

```markdown
# Fitness Brigade — Gym Management System

## Quick Start
Open `index.html` in any modern browser. No build step or server required.

## Demo Accounts
| Role          | Email                          | Password   |
|---------------|-------------------------------|------------|
| System Admin  | admin@fitnessbrigade.com      | admin123   |
| Gym Staff     | staff@fitnessbrigade.com      | staff123   |
| Gym Owner     | owner@fitnessbrigade.com      | owner123   |
| Trainer       | trainer@fitnessbrigade.com    | trainer123 |
| Member (Active)  | member@fitnessbrigade.com  | member123  |
| Member (Pending) | newuser@fitnessbrigade.com | user123    |

## Notes
- All data is stored in browser localStorage. Clear site data to reset.
- Receipt upload stores images as base64 in localStorage (demo only).
- AI Workout Generator uses a client-side rule-based algorithm, no internet required.
```

---

## FINAL REQUIREMENTS CHECKLIST

Before finishing, verify:
- [ ] `lucide.createIcons()` called after every `render()` call
- [ ] No `// TODO` comments anywhere
- [ ] No empty function bodies
- [ ] All modals have working open/close logic
- [ ] All forms have client-side validation with visible error messages
- [ ] All localStorage operations go through store.js helper functions
- [ ] Logout clears `fb_session` and renders login view
- [ ] Session persists on page refresh — user lands on their dashboard, not login
- [ ] Mobile-responsive: sidebar collapses or stacks on narrow viewports
- [ ] All SVG charts render with real calculated coordinates, not placeholder boxes

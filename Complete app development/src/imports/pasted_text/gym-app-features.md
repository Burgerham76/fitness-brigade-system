SHARED: LOGIN PAGE

Fitness Brigade logo centered at top (wordmark + optional icon)
Tagline: "Manage your fitness journey, digitally."
Email + Password input fields
Red "Login" button
Forgot password link (subtle, below button)
Clean white card on a light gray or off-white background
Role is auto-detected from credentials — no role selector


ROLE 1 — GYM STAFF
Sidebar nav items: Dashboard, Members, Attendance, Trainer Schedules, Payments, Enrollments

1. Staff Dashboard (Home)

Top bar: "Good morning, [Staff Name]" greeting + date
4 stat cards in a row: Total Active Members, Today's Check-ins, Pending Payments, Pending Enrollments
Cards use white background, red accent on the icon or number
Recent activity feed below (e.g. "Juan dela Cruz checked in · 9:02 AM")


2. Member Registration Form

Clean form card, centered, with section dividers
Fields: Full Name, Contact Number, Email, Address, Emergency Contact Name, Emergency Contact Number, Membership Type (Walk-in / Monthly) as a radio or toggle
Red "Register Member" button
On submit: green success toast — "Member registered. Login credentials sent to their email."


3. Member List / Records

Search bar + filter dropdown (Status: All / Active / Expired / Pending; Type: Walk-in / Monthly)
Table columns: Member ID, Name, Membership Type, Status (colored badge — green/red/yellow), Expiry Date, Actions
Actions: View Profile (opens side drawer), Edit


4. Attendance Logging

Prominent search bar at top: "Search by name or Member ID"
Result card below search: member photo placeholder, name, status badge, membership type
Large red "Check In" button
Below: Today's Check-ins list with timestamp, name, status


5. Trainer & Instructor Schedule Viewer

Weekly grid (Mon–Sun columns, time rows from 6AM–9PM)
Each trainer's available slots shown as colored blocks (one color per trainer)
Filter bar at top: filter by trainer name or class type (Personal Training / Taekwondo / Zumba)
Legend at bottom mapping colors to trainer names


6. Payment Verification

List/table: Member Name, Amount, Date Submitted, Receipt Preview thumbnail
Status badge: Pending / Verified / Rejected
"Verify" (green) and "Reject" (red) action buttons per row
Clicking receipt thumbnail opens a modal with the full uploaded screenshot


7. Enrollment Request Overview

Table: Member Name, Trainer/Class Requested, Date Submitted, Status
View-only for staff — trainers handle accept/reject


ROLE 2 — GYM OWNER
Sidebar nav items: Dashboard, Reports & Analytics, Staff Accounts

1. Owner Dashboard

Revenue summary card (current month, in ₱)
New registrations this month
Total active members
Quick-access buttons: View Analytics, Manage Staff


2. Reports & Analytics Dashboard

Date range filter at top: Monthly / Quarterly / Yearly
Line chart: New member registrations over 12 months (red line on white chart)
Bar chart: Attendance count by day of the week (red bars)
Ranked table: Most enrolled trainers/classes — Rank, Name/Class, Total Enrollments
Export button: "Download CSV" or "Download PDF" (top right, secondary style)


3. Staff Account Management

Table: Name, Email, Role, Status (Active / Inactive badge)
"Create Staff Account" button (red, top right) → opens modal with Name, Email, Role dropdown
Edit (pencil icon) and Deactivate (toggle) per row
Confirmation dialog on deactivate: "Are you sure you want to deactivate [Name]?"


ROLE 3 — GYM MEMBER
Sidebar nav items: My Membership, Pay Now, Enroll, AI Workout Program, Notifications

1. Member Dashboard / My Membership

Welcome card: "Welcome back, [Name]"
Membership status badge: Active (green) / Expired (red) / Pending (yellow)
Days remaining shown as a progress bar (red fill)
Next due date, membership type
Active workout program card (if saved): program goal tag, start date, "View Today's Workout" button


2. Payment Submission

Step 1: Display gym's e-wallet QR code (GCash/Maya placeholder) with instructions
Step 2: Upload field for receipt screenshot (drag-and-drop or click to upload)
Fields: Amount Paid (₱), Reference Number
Red "Submit Payment" button
Post-submit: confirmation message — "Payment submitted. Staff will verify within 24 hours."


3. Enrollment Page

Grid of trainer/instructor cards: photo placeholder, name, type badge (Personal Training / Taekwondo / Zumba), weekly availability summary
"Request Enrollment" button on each card
Clicking opens a modal: preferred day/time (optional), notes field, "Submit Request" button
Confirmation toast on submit


4. 🤖 AI Workout Program Generator
Screen A — Fitness Assessment Form
Clean single-page or multi-step form. Group fields into labeled sections:
Personal Info

Age (number input)
Biological Sex (Male / Female — pill toggle)
Height in cm (number input)
Weight in kg (number input)
BMI — auto-calculated and displayed live as a read-only field with a label ("Normal / Overweight / etc.")

Fitness Background

Training Experience (3-option card selector: Beginner / Intermediate / Advanced with short description under each)
Days available to train per week (slider or segmented control: 1–7)
Session duration (4-option card selector: 30 / 45 / 60 / 90 mins)
Equipment access (pre-filled "Full Gym — Fitness Brigade Member"; shown as read-only info chip)

Fitness Goals (multi-select, max 2)

Displayed as selectable cards in a 3-column grid:

Lose Weight / Fat Loss
Build Muscle / Hypertrophy
Improve Strength
Improve Endurance / Cardio
Improve Flexibility / Mobility
General Fitness / Stay Active


Selected cards highlight in red with a checkmark

Health Considerations (optional)

Any injuries or limitations? (text area)
Exercises to avoid? (text area)

Red "Generate My Program" button at bottom — full width

Screen B — AI-Generated Program Output

Header: "Your Personalized Workout Program"
Summary badge row: Goal, Experience Level, Days/Week, Session Duration
"Regenerate" button (secondary/ghost style) + "Save Program" button (red, primary)

Day-by-day workout cards in a vertical list:

Card header: Day + muscle group focus (e.g. "Monday — Push Day")
Exercise table inside each card:

ExerciseSetsReps / DurationRestBarbell Bench Press48–10 reps90 secIncline Dumbbell Press310–12 reps60 sec

Rest days displayed as lighter, minimal cards: "Thursday — Active Rest / Stretching"
Tips section at bottom (hydration, progressive overload, sleep)
"Download as PDF" link + "Start This Program" red button


Screen C — Saved Program on Dashboard

Program card on Member Dashboard showing: program name, goal tag, start date
"Today's Workout" preview (collapsed, expandable)
"View Full Program" and "Take New Assessment" buttons


5. Notifications Panel

List of notifications with timestamps:

Enrollment accepted/rejected
Membership expiring soon (e.g. "Your membership expires in 3 days")
Payment verified/rejected


Unread dot badge on sidebar nav icon


ROLE 4 — TRAINER / INSTRUCTOR
Sidebar nav items: Dashboard, My Schedule, Enrollment Requests, Active Clients

1. Trainer Dashboard

Active client count card
Pending enrollment requests count (red badge)
Today's available slots summary


2. Set Weekly Availability

7-column grid (Mon–Sun) × time rows (6AM–9PM, 1-hour blocks)
Click a block to toggle available (fills red) / unavailable (stays white/gray)
"Save Availability" red button — recurring weekly, no need to re-enter
Small helper text: "Your availability repeats every week automatically."


3. Enrollment Requests

List/card per request: Member Name, Date Requested, Preferred Schedule Notes
"Accept" (green button) and "Reject" (outlined red button) per card
On Accept: toast — "Request accepted. [Member Name] has been notified with your messaging link."
Accepted member moves to Active Clients list


4. Active Clients

Table/card list: Client Name, Session Type, Enrollment Date
"Message" button per client (links to WhatsApp or email placeholder)


PROTOTYPE INTERACTIONS

Login → auto-routes to correct dashboard per role
Staff: Register member form → success toast → member visible in list
Staff: Search member for attendance → Check In → timestamp recorded in today's list
Member: Fill payment form → upload receipt → confirmation screen
Member: Submit enrollment request → confirmation toast
Member: Complete AI form → loading spinner (1–2 sec) → program output screen
Member: Save Program → program card appears on dashboard
Trainer: Accept enrollment → client moves to Active Clients
Owner: Toggle date range on analytics → charts update


DESIGN NOTES

Use red (#CC0000 or #E8000E) for: primary buttons, active nav indicator, status badges, chart data, progress bars, selected states
Use black (#111111) for: headings, sidebar background, icon strokes
Use white / light gray (#F5F5F5, #FFFFFF) for: page backgrounds, cards, form inputs
Avoid dark mode — keep the overall feel light and airy with red/black as sharp accents
All forms must show empty, filled, and error states
All tables must show an empty state ("No records found") with a subtle illustration or icon
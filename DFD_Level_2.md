# Fitness Brigade Gym Management System - DFD Level 2 (Simplified)

This document provides a clean, simplified **DFD Level 2** for each of the 8 processes in DFD Level 1, matching the exact format and general level of detail shown in your reference diagram:
* **Entities on the Left**
* **Simple 2-Step Sub-Processes in the Center** (`X.1 Input/Collect` $\rightarrow$ `X.2 Process/Verify/Generate`)
* **Data Stores on the Right** (`D | Store Name`)
* **Clean, high-level data flows** returning results to the entities

---

## 1. Process 1.0: Manage User Accounts

```mermaid
flowchart LR
    %% Entities
    subgraph ENTITIES [" "]
        direction TB
        GM["Gym Member"]
        GS["Gym Staff"]
        GT["Gym Trainer/Instructor"]
        GO["Gym Owner"]
        SA["System Admin"]
    end

    %% Subprocesses
    subgraph PROCESSES [" "]
        direction TB
        P11["1.1<br>Input Credentials & Account Info"]
        P12["1.2<br>Authenticate & Manage Accounts"]
    end

    %% Data Store
    subgraph STORES [" "]
        D1[("D | User Account Data")]
    end

    %% Inputs
    GM -->|"Login / Registration Info"| P11
    GS -->|"Login / Registration Info"| P11
    GT -->|"Login Credentials"| P11
    GO -->|"Login Credentials"| P11
    SA -->|"Login / Personnel Info"| P11

    %% Between Subprocesses
    P11 -->|"User Credentials & Details"| P12

    %% Store Interaction
    P12 <-->|"Validate Credentials / Update Account"| D1

    %% Outputs
    P12 -->|"Login / Registration Result"| GM
    P12 -->|"Login / Registration Result"| GS
    P12 -->|"Login Result"| GT
    P12 -->|"Login Result"| GO
    P12 -->|"Login Result"| SA
```

* **1.1 Input Credentials & Account Info:** Receives login credentials or registration details from all user roles.
* **1.2 Authenticate & Manage Accounts:** Validates credentials against `User Account Data`, saves new accounts, and returns login/registration results.

---

## 2. Process 2.0: Process Membership Payment

```mermaid
flowchart LR
    %% Entities
    subgraph ENTITIES [" "]
        direction TB
        GM["Gym Member"]
        GS["Gym Staff"]
    end

    %% Subprocesses
    subgraph PROCESSES [" "]
        direction TB
        P21["2.1<br>Submit Payment Details"]
        P22["2.2<br>Verify Payment & Update Status"]
    end

    %% Data Stores
    subgraph STORES [" "]
        direction TB
        D3[("D | System Settings Data")]
        D2[("D | Payment Data")]
        D1[("D | User Account Data")]
    end

    %% Flow 2.1
    D3 -->|"Pricing & QR Code"| P21
    GM -->|"Payment Details"| P21
    P21 -->|"Submitted Payment Details"| D2
    P21 -->|"Payment Verification Queue"| P22

    %% Flow 2.2
    GS -->|"Payment Verification Decision"| P22
    P22 -->|"Verified Payment Details"| D2
    P22 -->|"Updated Membership Status"| D1
    P22 -->|"Payment Verification Decision"| GM
```

* **2.1 Submit Payment Details:** Member views pricing and QR code, submits receipt proof, and logs pending payment into `Payment Data`.
* **2.2 Verify Payment & Update Status:** Staff reviews payment, submits decision, updates `Payment Data` and `User Account Data`, and notifies the member.

---

## 3. Process 3.0: Record Attendance

```mermaid
flowchart LR
    %% Entities
    subgraph ENTITIES [" "]
        direction TB
        GM["Gym Member"]
        GS["Gym Staff"]
    end

    %% Subprocesses
    subgraph PROCESSES [" "]
        direction TB
        P31["3.1<br>Receive Check-In Request"]
        P32["3.2<br>Verify Membership & Log Attendance"]
    end

    %% Data Stores
    subgraph STORES [" "]
        direction TB
        D1[("D | User Account Data")]
        D4[("D | Attendance")]
    end

    %% Flow 3.1
    GM -->|"Digital Pass"| P31
    GS -->|"Member Details"| P31
    P31 -->|"Check-In Request"| P32

    %% Flow 3.2
    D1 -->|"Membership Status"| P32
    P32 -->|"Member Attendance"| D4
    P32 -->|"Member Check-In Confirmation"| GM
    P32 -->|"Member Check-In Confirmation"| GS
```

* **3.1 Receive Check-In Request:** Receives self-check-in digital pass from member or manual check-in details from staff.
* **3.2 Verify Membership & Log Attendance:** Verifies active membership from `User Account Data`, records entry in `Attendance`, and sends confirmation.

---

## 4. Process 4.0: Generate Workout Program

```mermaid
flowchart LR
    %% Entities
    subgraph ENTITIES [" "]
        direction TB
        GM["Gym Member"]
    end

    %% Subprocesses
    subgraph PROCESSES [" "]
        direction TB
        P41["4.1<br>Input Biometrics & Goals"]
        P42["4.2<br>Generate & Save Workout Plan"]
    end

    %% Data Stores
    subgraph STORES [" "]
        direction TB
        D8[("D | Gym Equipment Data")]
        D5[("D | Workout Program")]
    end

    %% Flow 4.1
    GM -->|"Biometrics"| P41
    P41 -->|"Member Biometrics"| P42

    %% Flow 4.2
    D8 -->|"Available Gym Equipment"| P42
    P42 -->|"Generated Workout Program"| D5
    P42 -->|"Generated Workout Program"| GM
```

* **4.1 Input Biometrics & Goals:** Member inputs age, weight, height, and fitness goals.
* **4.2 Generate & Save Workout Plan:** Checks available equipment in `Gym Equipment Data`, builds tailored routine, saves to `Workout Program`, and displays it to the member.

---

## 5. Process 5.0: Manage Training Sessions

```mermaid
flowchart LR
    %% Entities
    subgraph ENTITIES [" "]
        direction TB
        GM["Gym Member"]
        GT["Gym Trainer/Instructor"]
    end

    %% Subprocesses
    subgraph PROCESSES [" "]
        direction TB
        P51["5.1<br>Manage Trainer Availability & Requests"]
        P52["5.2<br>Process Enrollment & Active Clients"]
    end

    %% Data Stores
    subgraph STORES [" "]
        direction TB
        D7[("D | Trainer Schedules")]
        D6[("D6 | Coaching Enrollments")]
    end

    %% Flow 5.1
    GT -->|"Schedule Availability"| P51
    P51 <-->|"Trainer Schedules / Updated Availability"| D7
    P51 -->|"Trainer/Instructor Schedules"| GM
    GM -->|"Enrollment Request"| P51
    P51 -->|"Pending Requests"| D6
    P51 -->|"Request Details"| P52

    %% Flow 5.2
    GT -->|"Enrollment Request Decision / Client Action"| P52
    P52 <-->|"Active Clients List / Updated List Action"| D6
    P52 -->|"Enrollment Request Decision"| GM
    P52 -->|"Active Clients List & Pending Requests"| GT
```

* **5.1 Manage Trainer Availability & Requests:** Trainer sets available hours; member views schedules and submits enrollment requests.
* **5.2 Process Enrollment & Active Clients:** Trainer accepts/rejects requests and manages active client roster in `Coaching Enrollments`.

---

## 6. Process 6.0: Maintain Gym Equipment

```mermaid
flowchart LR
    %% Entities
    subgraph ENTITIES [" "]
        direction TB
        SA["System Admin"]
    end

    %% Subprocesses
    subgraph PROCESSES [" "]
        direction TB
        P61["6.1<br>Input Equipment Details"]
        P62["6.2<br>Update & Retrieve Equipment Records"]
    end

    %% Data Store
    subgraph STORES [" "]
        D8[("D | Gym Equipment Data")]
    end

    %% Flows
    SA -->|"Updated Equipment Inventory & Status"| P61
    P61 -->|"Equipment Update Data"| P62
    P62 <-->|"Equipment Inventory & Status"| D8
    P62 -->|"Equipment Inventory & Status"| SA
```

* **6.1 Input Equipment Details:** System Admin inputs new machines, quantities, or maintenance conditions.
* **6.2 Update & Retrieve Equipment Records:** Updates inventory and operational status in `Gym Equipment Data` and displays current records back to Admin.

---

## 7. Process 7.0: Manage Membership Pricing & Promotions

```mermaid
flowchart LR
    %% Entities
    subgraph ENTITIES [" "]
        direction TB
        SA["System Admin"]
    end

    %% Subprocesses
    subgraph PROCESSES [" "]
        direction TB
        P71["7.1<br>Input Pricing & Promo Updates"]
        P72["7.2<br>Update & Retrieve Settings"]
    end

    %% Data Store
    subgraph STORES [" "]
        D3[("D | System Settings Data")]
    end

    %% Flows
    SA -->|"Updated Membership Pricing & Promotions"| P71
    P71 -->|"Settings Update Data"| P72
    P72 <-->|"Membership Pricing & Promotions"| D3
    P72 -->|"Membership Pricing & Promotions"| SA
```

* **7.1 Input Pricing & Promo Updates:** System Admin enters updated fees, QR code details, or promotional banner copy.
* **7.2 Update & Retrieve Settings:** Updates settings in `System Settings Data` and displays active configurations back to Admin.

---

## 8. Process 8.0: Generate Business Analytics

```mermaid
flowchart LR
    %% Entities
    subgraph ENTITIES [" "]
        direction TB
        GO["Gym Owner"]
    end

    %% Subprocesses
    subgraph PROCESSES [" "]
        direction TB
        P81["8.1<br>Compile System Records"]
        P82["8.2<br>Generate Financials & Analytics Reports"]
    end

    %% Data Stores
    subgraph STORES [" "]
        direction TB
        D2[("D | Payment Data")]
        D1[("D | User Account Data")]
        D4[("D | Attendance")]
        D6[("D | Coaching Enrollments")]
    end

    %% Data Collection (8.1)
    D2 -->|"Payment Records"| P81
    D1 -->|"Membership Records"| P81
    D4 -->|"Attendance Records"| P81
    D6 -->|"Enrollment Records"| P81

    %% Generation (8.2)
    P81 -->|"Compiled Metrics"| P82
    P82 -->|"Financials & Analytics Reports"| GO
```

* **8.1 Compile System Records:** Reads payment, membership, attendance, and coaching records from their respective data stores.
* **8.2 Generate Financials & Analytics Reports:** Aggregates metrics and generates revenue summaries, trend charts, and reports for the Gym Owner.

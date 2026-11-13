/* Fitness Brigade — Data Store & LocalStorage Layer (fb_) */
const DB = {
  // Helpers for relative dates
  getRelativeDate(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  },

  getRelativeIso(offsetDays, hours = 9, minutes = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    d.setHours(hours, minutes, 0, 0);
    return d.toISOString();
  },

  get(key) {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    } catch (e) {
      console.error('DB.get error:', e);
      return null;
    }
  },

  set(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.error('DB.set error:', e);
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error('DB.remove error:', e);
    }
  },

  init() {
    if (!localStorage.getItem('fb_settings') || !localStorage.getItem('fb_users') || !localStorage.getItem('fb_equipment') || !localStorage.getItem('fb_trainer_schedules')) {
      this.seedAll();
    }
  },

  seedAll() {
    // 1. Settings (Configurable by Admin - Promo with 20% discount on price)
    const settings = {
      monthlyFee: 1500,
      yearlyFee: 15000,
      dayPassFee: 200,
      gcashName: "FITNESS BRIGADE GYM CORP",
      gcashNumber: "0917-882-9412",
      mayaNumber: "0917-882-9412",
      qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=FitnessBrigadeGCashPaymentDemo",
      promoTitle: "SUMMER SURGE SPECIAL: 20% OFF MONTHLY MEMBERSHIP",
      promoDescription: "Limited time 20% discount! Pay only ₱1,200 (Regular: ₱1,500) for unlimited facility and weights access.",
      promoDiscountPercent: 20,
      promoBannerUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80"
    };
    this.set('fb_settings', settings);

    // 2. Users (5 Roles + Active and Pending Members)
    const users = [
      {
        id: "usr_admin",
        name: "Alex Mercado",
        email: "admin@gym.com",
        password: "password",
        role: "ADMIN",
        status: "ACTIVE",
        avatar: "AM",
        phone: "0917-111-2222",
        isDeleted: false
      },
      {
        id: "usr_owner",
        name: "Roberto Cruz",
        email: "owner@gym.com",
        password: "password",
        role: "OWNER",
        status: "ACTIVE",
        avatar: "RC",
        phone: "0917-222-3333",
        isDeleted: false
      },
      {
        id: "usr_staff",
        name: "Maria Santos",
        email: "staff@gym.com",
        password: "password",
        role: "STAFF",
        status: "ACTIVE",
        avatar: "MS",
        phone: "0917-333-4444",
        isDeleted: false
      },
      {
        id: "usr_trainer1",
        name: "Coach Ana",
        email: "trainer@gym.com",
        password: "password",
        role: "TRAINER",
        status: "ACTIVE",
        avatar: "CA",
        phone: "0917-444-5555",
        specialty: "Personal Training & Strength",
        contactLink: "https://t.me/coach_ana_fb",
        isDeleted: false
      },
      {
        id: "usr_trainer2",
        name: "Coach Mike",
        email: "mike@gym.com",
        password: "password",
        role: "TRAINER",
        status: "ACTIVE",
        avatar: "CM",
        phone: "0917-444-6666",
        specialty: "Taekwondo & Conditioning",
        contactLink: "https://t.me/coach_mike_fb",
        isDeleted: false
      },
      // Active member (has paid, full access)
      {
        id: "usr_member1",
        name: "Juan dela Cruz",
        email: "member@gym.com",
        password: "password",
        role: "MEMBER",
        status: "ACTIVE",
        plan: "Monthly",
        membershipEnd: this.getRelativeDate(25),
        avatar: "JC",
        phone: "0917-882-9412",
        address: "77 Boni Ave, Mandaluyong City",
        emergencyContactName: "Teresa dela Cruz",
        emergencyContactPhone: "0917-999-1234",
        isDeleted: false
      },
      // Pending member (registered but unpaid / pending verification)
      {
        id: "usr_member2",
        name: "Carla Gomez",
        email: "pending@gym.com",
        password: "password",
        role: "MEMBER",
        status: "PENDING",
        plan: "Monthly",
        membershipEnd: null,
        avatar: "CG",
        phone: "0918-987-6543",
        address: "124 Pioneer St, Pasig City",
        emergencyContactName: "Rodrigo Gomez",
        emergencyContactPhone: "0918-111-2233",
        isDeleted: false
      },
      {
        id: "usr_member3",
        name: "Lisa Reyes",
        email: "lisa@gym.com",
        password: "password",
        role: "MEMBER",
        status: "ACTIVE",
        plan: "Yearly",
        membershipEnd: this.getRelativeDate(280),
        avatar: "LR",
        phone: "0919-555-4321",
        address: "45 Shaw Blvd, Mandaluyong City",
        emergencyContactName: "Mark Reyes",
        emergencyContactPhone: "0919-222-3344",
        isDeleted: false
      },
      {
        id: "usr_member4",
        name: "Pedro Santos",
        email: "pedro@gym.com",
        password: "password",
        role: "MEMBER",
        status: "EXPIRED",
        plan: "Monthly",
        membershipEnd: this.getRelativeDate(-5),
        avatar: "PS",
        phone: "0920-777-8899",
        address: "88 Katipunan Ave, Quezon City",
        emergencyContactName: "Elena Santos",
        emergencyContactPhone: "0920-444-5566",
        isDeleted: false
      }
    ];
    this.set('fb_users', users);

    // 3. Equipment Inventory
    const equipment = [
      {
        id: "EQ-001",
        name: "Commercial Treadmill X9 Pro",
        category: "Cardio",
        quantity: 4,
        status: "Operational",
        lastInspected: this.getRelativeDate(-7),
        notes: "Cardio Zone 1. All belts tensioned and lubricated."
      },
      {
        id: "EQ-002",
        name: "StairMaster HIIT Climber",
        category: "Cardio",
        quantity: 2,
        status: "Maintenance Required",
        lastInspected: this.getRelativeDate(-3),
        notes: "Unit 2 resistance pedal squeaking. Service technician called."
      },
      {
        id: "EQ-003",
        name: "Olympic Flat Bench Press",
        category: "Strength",
        quantity: 3,
        status: "Operational",
        lastInspected: this.getRelativeDate(-12),
        notes: "Main Free Weights Area. Padding sanitized."
      },
      {
        id: "EQ-004",
        name: "Cable Crossover Dual Pulley Station",
        category: "Strength",
        quantity: 2,
        status: "Operational",
        lastInspected: this.getRelativeDate(-14),
        notes: "Weight stacks calibrated; pulleys smooth."
      },
      {
        id: "EQ-005",
        name: "Power Rack & Olympic Squat Cage",
        category: "Strength",
        quantity: 3,
        status: "Operational",
        lastInspected: this.getRelativeDate(-5),
        notes: "Safety pins checked and certified."
      },
      {
        id: "EQ-006",
        name: "Pro Urethane Dumbbell Set (5kg - 50kg)",
        category: "Free Weights",
        quantity: 10,
        status: "Operational",
        lastInspected: this.getRelativeDate(-2),
        notes: "Full rack organized and inventoried."
      },
      {
        id: "EQ-007",
        name: "Concept2 Ergometer Rower",
        category: "Cardio",
        quantity: 2,
        status: "Out of Order",
        lastInspected: this.getRelativeDate(-1),
        notes: "Chain link broke on Unit 1. Parts ordered from distributor."
      },
      {
        id: "EQ-008",
        name: "Competition Kettlebell Set (8kg - 32kg)",
        category: "Free Weights",
        quantity: 8,
        status: "Operational",
        lastInspected: this.getRelativeDate(-10),
        notes: "Color coded and racked in functional area."
      }
    ];
    this.set('fb_equipment', equipment);

    // 4. Attendance Records
    const attendance = [
      {
        id: "ATT-" + Date.now() + "-1",
        userId: "usr_member1",
        name: "Juan dela Cruz",
        type: "SELF_CHECKIN",
        plan: "Monthly",
        timestamp: this.getRelativeIso(0, 9, 12),
        status: "Valid Entry"
      },
      {
        id: "ATT-" + Date.now() + "-2",
        userId: null,
        name: "Arnel Navarro",
        type: "WALK_IN",
        plan: "Day Pass",
        amount: 200,
        timestamp: this.getRelativeIso(0, 8, 45),
        status: "Day Pass Paid"
      },
      {
        id: "ATT-" + Date.now() + "-3",
        userId: "usr_member3",
        name: "Lisa Reyes",
        type: "STAFF_MANUAL",
        plan: "Yearly",
        timestamp: this.getRelativeIso(0, 7, 30),
        status: "Staff Verified (No Phone)"
      },
      {
        id: "ATT-" + Date.now() + "-4",
        userId: null,
        name: "Jessica Lim",
        type: "WALK_IN",
        plan: "Day Pass",
        amount: 200,
        timestamp: this.getRelativeIso(-1, 16, 20),
        status: "Day Pass Paid"
      },
      {
        id: "ATT-" + Date.now() + "-5",
        userId: "usr_member1",
        name: "Juan dela Cruz",
        type: "SELF_CHECKIN",
        plan: "Monthly",
        timestamp: this.getRelativeIso(-1, 8, 55),
        status: "Valid Entry"
      }
    ];
    this.set('fb_attendance', attendance);

    // 5. Payment Submissions & History
    const payments = [
      {
        id: "PAY-1001",
        userId: "usr_member1",
        memberName: "Juan dela Cruz",
        plan: "Monthly",
        amount: 1500,
        referenceNumber: "GC-98210492817",
        method: "GCash",
        dateSubmitted: this.getRelativeDate(-5),
        status: "VERIFIED",
        receiptUrl: "https://images.unsplash.com/photo-1554415707-9e4466b404c0?auto=format&fit=crop&w=400&q=80",
        verifiedAt: this.getRelativeDate(-5),
        verifiedBy: "Maria Santos (Staff)"
      },
      {
        id: "PAY-1002",
        userId: "usr_member3",
        memberName: "Lisa Reyes",
        plan: "Yearly",
        amount: 15000,
        referenceNumber: "GC-88192301948",
        method: "GCash",
        dateSubmitted: this.getRelativeDate(-10),
        status: "VERIFIED",
        receiptUrl: "https://images.unsplash.com/photo-1554415707-9e4466b404c0?auto=format&fit=crop&w=400&q=80",
        verifiedAt: this.getRelativeDate(-10),
        verifiedBy: "Maria Santos (Staff)"
      },
      {
        id: "PAY-1003",
        userId: "usr_member2",
        memberName: "Carla Gomez",
        plan: "Monthly",
        amount: 1500,
        referenceNumber: "GC-77123901429",
        method: "GCash",
        dateSubmitted: this.getRelativeDate(0),
        status: "PENDING",
        receiptUrl: "https://images.unsplash.com/photo-1554415707-9e4466b404c0?auto=format&fit=crop&w=400&q=80"
      }
    ];
    this.set('fb_payments', payments);

    // 6. Trainers & Availability
    const trainers = [
      { id: "usr_trainer1", name: "Coach Ana", type: "Personal Training", specialty: "Hypertrophy & Fat Loss", availability: "Mon, Wed, Fri: 6AM-12PM", initials: "CA", contactLink: "https://t.me/coach_ana_fb" },
      { id: "usr_trainer2", name: "Coach Mike", type: "Taekwondo", specialty: "Martial Arts & Agility", availability: "Tue, Thu, Sat: 9AM-5PM", initials: "CM", contactLink: "https://t.me/coach_mike_fb" },
      { id: "usr_trainer3", name: "Coach Sarah", type: "Zumba & Cardio", specialty: "Aerobics & Dance", availability: "Mon-Fri: 5PM-8PM", initials: "CS", contactLink: "https://t.me/coach_sarah_fb" },
      { id: "usr_trainer4", name: "Coach John", type: "Strength & Powerlifting", specialty: "Squat, Bench, Deadlift", availability: "Mon, Wed, Fri: 2PM-8PM", initials: "CJ", contactLink: "https://t.me/coach_john_fb" },
    ];
    this.set('fb_trainers', trainers);

    // 7. Interactive Trainer Weekly Schedule Grids (Persisted per Trainer ID)
    const trainerSchedules = {
      "usr_trainer1": {
        "Monday": ["6AM", "7AM", "8AM", "9AM", "10AM", "11AM"],
        "Wednesday": ["6AM", "7AM", "8AM", "9AM", "10AM", "11AM"],
        "Friday": ["6AM", "7AM", "8AM", "9AM", "10AM", "11AM"]
      },
      "usr_trainer2": {
        "Tuesday": ["9AM", "10AM", "11AM", "1PM", "2PM", "3PM", "4PM", "5PM"],
        "Thursday": ["9AM", "10AM", "11AM", "1PM", "2PM", "3PM", "4PM", "5PM"],
        "Saturday": ["9AM", "10AM", "11AM", "1PM", "2PM", "3PM", "4PM", "5PM"]
      },
      "usr_trainer3": {
        "Monday": ["5PM", "6PM", "7PM", "8PM"],
        "Tuesday": ["5PM", "6PM", "7PM", "8PM"],
        "Wednesday": ["5PM", "6PM", "7PM", "8PM"],
        "Thursday": ["5PM", "6PM", "7PM", "8PM"],
        "Friday": ["5PM", "6PM", "7PM", "8PM"]
      },
      "usr_trainer4": {
        "Monday": ["2PM", "3PM", "4PM", "5PM", "6PM", "7PM", "8PM"],
        "Wednesday": ["2PM", "3PM", "4PM", "5PM", "6PM", "7PM", "8PM"],
        "Friday": ["2PM", "3PM", "4PM", "5PM", "6PM", "7PM", "8PM"]
      }
    };
    this.set('fb_trainer_schedules', trainerSchedules);

    // 8. Enrollment Requests & Active Clients
    const enrollments = [
      {
        id: "ENR-01",
        memberId: "usr_member1",
        memberName: "Juan dela Cruz",
        trainerId: "usr_trainer1",
        trainerName: "Coach Ana",
        type: "Personal Training",
        schedule: "Monday mornings, 9-10 AM",
        status: "ACCEPTED",
        dateSubmitted: this.getRelativeDate(-15),
        notes: "Looking to build muscle and improve strength",
        contactLink: "https://t.me/coach_ana_fb"
      },
      {
        id: "ENR-02",
        memberId: "usr_member3",
        memberName: "Lisa Reyes",
        trainerId: "usr_trainer1",
        trainerName: "Coach Ana",
        type: "Personal Training",
        schedule: "Friday mornings, 7-8 AM",
        status: "ACCEPTED",
        dateSubmitted: this.getRelativeDate(-8),
        notes: "Endurance conditioning",
        contactLink: "https://t.me/coach_ana_fb"
      },
      {
        id: "ENR-03",
        memberId: "usr_member2",
        memberName: "Carla Gomez",
        trainerId: "usr_trainer1",
        trainerName: "Coach Ana",
        type: "Personal Training",
        schedule: "Wednesday, 10-11 AM",
        status: "PENDING",
        dateSubmitted: this.getRelativeDate(0),
        notes: "First time gym trainee, goal is weight loss"
      }
    ];
    this.set('fb_enrollments', enrollments);

    // 9. Notifications
    const notifications = [
      {
        id: "notif_1",
        userId: "usr_member1",
        title: "Welcome to Fitness Brigade",
        message: "Your Monthly Membership is active. Use your Digital Pass for instant gym entry!",
        timestamp: this.getRelativeIso(-2, 10, 0),
        read: false
      },
      {
        id: "notif_2",
        userId: "usr_member2",
        title: "Registration Received",
        message: "Please complete your payment online via GCash to activate your membership pass.",
        timestamp: this.getRelativeIso(0, 8, 30),
        read: false
      }
    ];
    this.set('fb_notifications', notifications);
  }
};

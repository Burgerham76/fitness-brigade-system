import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function daysFromNow(offsetDays, hours = 9, minutes = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

async function main() {
  console.log('Seeding Fitness Brigade database...');
  const passwordHash = await bcrypt.hash('password', 10);

  // 1. System Settings (Singleton id = 1)
  await prisma.systemSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      monthlyFee: 1500,
      yearlyFee: 15000,
      dayPassFee: 200,
      gcashName: 'FITNESS BRIGADE GYM CORP',
      gcashNumber: '0917-882-9412',
      mayaNumber: '0917-882-9412',
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=FitnessBrigadeGCashPaymentDemo',
      promoTitle: 'SUMMER SURGE: 20% OFF MONTHLY MEMBERSHIP',
      promoDescription: 'Limited-time 20% discount on monthly plans for full weights and cardio floor access.',
      promoDiscountPercent: 20,
      promoBannerUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
    },
  });

  // 2. Demo Users
  const demoUsers = [
    {
      email: 'admin@gym.com',
      name: 'Alex Mercado',
      role: 'ADMIN',
      status: 'ACTIVE',
      avatar: 'AM',
      phone: '0917-111-2222',
    },
    {
      email: 'owner@gym.com',
      name: 'Roberto Cruz',
      role: 'OWNER',
      status: 'ACTIVE',
      avatar: 'RC',
      phone: '0917-222-3333',
    },
    {
      email: 'staff@gym.com',
      name: 'Maria Santos',
      role: 'STAFF',
      status: 'ACTIVE',
      avatar: 'MS',
      phone: '0917-333-4444',
    },
    {
      email: 'trainer@gym.com',
      name: 'Coach Ana',
      role: 'TRAINER',
      status: 'ACTIVE',
      avatar: 'CA',
      phone: '0917-444-5555',
      specialty: 'Hypertrophy & Fat Loss',
      contactLink: 'https://t.me/coach_ana_fb',
    },
    {
      email: 'mike@gym.com',
      name: 'Coach Mike',
      role: 'TRAINER',
      status: 'ACTIVE',
      avatar: 'CM',
      phone: '0917-444-6666',
      specialty: 'Taekwondo & Conditioning',
      contactLink: 'https://t.me/coach_mike_fb',
    },
    {
      email: 'sarah@gym.com',
      name: 'Coach Sarah',
      role: 'TRAINER',
      status: 'ACTIVE',
      avatar: 'CS',
      phone: '0917-444-7777',
      specialty: 'Zumba & Cardio',
      contactLink: 'https://t.me/coach_sarah_fb',
    },
    {
      email: 'john@gym.com',
      name: 'Coach John',
      role: 'TRAINER',
      status: 'ACTIVE',
      avatar: 'CJ',
      phone: '0917-444-8888',
      specialty: 'Strength & Powerlifting',
      contactLink: 'https://t.me/coach_john_fb',
    },
    {
      email: 'member@gym.com',
      name: 'Juan dela Cruz',
      role: 'MEMBER',
      status: 'ACTIVE',
      plan: 'Monthly',
      membershipEnd: daysFromNow(25, 23, 59),
      avatar: 'JC',
      phone: '0917-882-9412',
      address: '77 Boni Ave, Mandaluyong City',
      emergencyContactName: 'Teresa dela Cruz',
      emergencyContactPhone: '0917-999-1234',
    },
    {
      email: 'pending@gym.com',
      name: 'Carla Gomez',
      role: 'MEMBER',
      status: 'PENDING',
      plan: 'Monthly',
      membershipEnd: null,
      avatar: 'CG',
      phone: '0918-987-6543',
      address: '124 Pioneer St, Pasig City',
      emergencyContactName: 'Rodrigo Gomez',
      emergencyContactPhone: '0918-111-2233',
    },
    {
      email: 'lisa@gym.com',
      name: 'Lisa Reyes',
      role: 'MEMBER',
      status: 'ACTIVE',
      plan: 'Yearly',
      membershipEnd: daysFromNow(280, 23, 59),
      avatar: 'LR',
      phone: '0919-555-4321',
      address: '45 Shaw Blvd, Mandaluyong City',
      emergencyContactName: 'Mark Reyes',
      emergencyContactPhone: '0919-222-3344',
    },
    {
      email: 'pedro@gym.com',
      name: 'Pedro Santos',
      role: 'MEMBER',
      status: 'EXPIRED',
      plan: 'Monthly',
      membershipEnd: daysFromNow(-5, 23, 59),
      avatar: 'PS',
      phone: '0920-777-8899',
      address: '88 Katipunan Ave, Quezon City',
      emergencyContactName: 'Elena Santos',
      emergencyContactPhone: '0920-444-5566',
    },
  ];

  const userMap = {};
  for (const u of demoUsers) {
    const record = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, passwordHash },
    });
    userMap[u.email] = record;
  }

  // 3. Trainer Schedules
  const schedules = {
    'trainer@gym.com': {
      Monday: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM'],
      Wednesday: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM'],
      Friday: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM'],
    },
    'mike@gym.com': {
      Tuesday: ['9AM', '10AM', '11AM', '1PM', '2PM', '3PM', '4PM', '5PM'],
      Thursday: ['9AM', '10AM', '11AM', '1PM', '2PM', '3PM', '4PM', '5PM'],
      Saturday: ['9AM', '10AM', '11AM', '1PM', '2PM', '3PM', '4PM', '5PM'],
    },
    'sarah@gym.com': {
      Monday: ['5PM', '6PM', '7PM', '8PM'],
      Tuesday: ['5PM', '6PM', '7PM', '8PM'],
      Wednesday: ['5PM', '6PM', '7PM', '8PM'],
      Thursday: ['5PM', '6PM', '7PM', '8PM'],
      Friday: ['5PM', '6PM', '7PM', '8PM'],
    },
    'john@gym.com': {
      Monday: ['2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM'],
      Wednesday: ['2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM'],
      Friday: ['2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM'],
    },
  };

  for (const [email, scheduleJson] of Object.entries(schedules)) {
    const trainer = userMap[email];
    if (trainer) {
      await prisma.trainerSchedule.upsert({
        where: { trainerId: trainer.id },
        update: {},
        create: { trainerId: trainer.id, scheduleJson },
      });
    }
  }

  // 4. Equipment
  const equipmentList = [
    { code: 'EQ-001', name: 'Commercial Treadmill X9 Pro', category: 'Cardio', quantity: 4, status: 'Operational', notes: 'Cardio Zone 1. All belts tensioned and lubricated.' },
    { code: 'EQ-002', name: 'StairMaster HIIT Climber', category: 'Cardio', quantity: 2, status: 'Maintenance Required', notes: 'Unit 2 resistance pedal squeaking. Technician scheduled.' },
    { code: 'EQ-003', name: 'Olympic Flat Bench Press', category: 'Strength', quantity: 3, status: 'Operational', notes: 'Main Free Weights Area. Padding sanitized.' },
    { code: 'EQ-004', name: 'Cable Crossover Dual Pulley', category: 'Strength', quantity: 2, status: 'Operational', notes: 'Weight stacks calibrated; pulleys smooth.' },
    { code: 'EQ-005', name: 'Power Rack & Squat Cage', category: 'Strength', quantity: 3, status: 'Operational', notes: 'Safety pins checked and certified.' },
    { code: 'EQ-006', name: 'Urethane Dumbbell Set (5-50kg)', category: 'Free Weights', quantity: 10, status: 'Operational', notes: 'Full rack organized and inventoried.' },
    { code: 'EQ-007', name: 'Concept2 Ergometer Rower', category: 'Cardio', quantity: 2, status: 'Out of Order', notes: 'Chain link broke on Unit 1. Parts ordered.' },
    { code: 'EQ-008', name: 'Competition Kettlebell Set', category: 'Functional', quantity: 8, status: 'Operational', notes: 'Color coded and racked in functional zone.' },
  ];

  for (const eq of equipmentList) {
    await prisma.equipment.upsert({
      where: { code: eq.code },
      update: {},
      create: eq,
    });
  }

  // 5. Seed initial Payments, Attendance, Enrollments, Notifications only if empty
  const existingPayments = await prisma.payment.count();
  if (existingPayments === 0) {
    await prisma.payment.createMany({
      data: [
        {
          userId: userMap['member@gym.com'].id,
          memberName: 'Juan dela Cruz',
          plan: 'Monthly',
          amount: 1500,
          method: 'GCash',
          referenceNumber: 'GC-98210492817',
          status: 'VERIFIED',
          receiptUrl: 'https://images.unsplash.com/photo-1554415707-9e4466b404c0?auto=format&fit=crop&w=400&q=80',
          verifiedBy: 'Maria Santos (STAFF)',
          verifiedAt: daysFromNow(-5),
          dateSubmitted: daysFromNow(-5),
        },
        {
          userId: userMap['lisa@gym.com'].id,
          memberName: 'Lisa Reyes',
          plan: 'Yearly',
          amount: 15000,
          method: 'GCash',
          referenceNumber: 'GC-88192301948',
          status: 'VERIFIED',
          receiptUrl: 'https://images.unsplash.com/photo-1554415707-9e4466b404c0?auto=format&fit=crop&w=400&q=80',
          verifiedBy: 'Maria Santos (STAFF)',
          verifiedAt: daysFromNow(-10),
          dateSubmitted: daysFromNow(-10),
        },
        {
          userId: userMap['pending@gym.com'].id,
          memberName: 'Carla Gomez',
          plan: 'Monthly',
          amount: 1500,
          method: 'GCash',
          referenceNumber: 'GC-77123901429',
          status: 'PENDING',
          receiptUrl: 'https://images.unsplash.com/photo-1554415707-9e4466b404c0?auto=format&fit=crop&w=400&q=80',
          dateSubmitted: daysFromNow(0),
        },
      ],
    });
  }

  const existingAttendance = await prisma.attendance.count();
  if (existingAttendance === 0) {
    await prisma.attendance.createMany({
      data: [
        { userId: userMap['member@gym.com'].id, name: 'Juan dela Cruz', type: 'SELF_CHECKIN', plan: 'Monthly', status: 'Self Check-in', timestamp: daysFromNow(0, 9, 12) },
        { userId: null, name: 'Arnel Navarro', type: 'WALK_IN', plan: 'Day Pass', amount: 200, status: 'Walk-in Pass', timestamp: daysFromNow(0, 8, 45) },
        { userId: userMap['lisa@gym.com'].id, name: 'Lisa Reyes', type: 'STAFF_MANUAL', plan: 'Yearly', status: 'Staff Assisted', timestamp: daysFromNow(0, 7, 30) },
        { userId: null, name: 'Jessica Lim', type: 'WALK_IN', plan: 'Day Pass', amount: 200, status: 'Walk-in Pass', timestamp: daysFromNow(-1, 16, 20) },
        { userId: userMap['member@gym.com'].id, name: 'Juan dela Cruz', type: 'SELF_CHECKIN', plan: 'Monthly', status: 'Self Check-in', timestamp: daysFromNow(-1, 8, 55) },
      ],
    });
  }

  const existingEnrollments = await prisma.coachingEnrollment.count();
  if (existingEnrollments === 0) {
    await prisma.coachingEnrollment.createMany({
      data: [
        {
          memberId: userMap['member@gym.com'].id,
          trainerId: userMap['trainer@gym.com'].id,
          memberName: 'Juan dela Cruz',
          trainerName: 'Coach Ana',
          specialty: 'Hypertrophy & Fat Loss',
          schedule: 'Monday mornings, 9–10 AM',
          status: 'ACCEPTED',
          assignedBy: 'MEMBER_REQUEST',
          notes: 'Looking to build muscle and improve strength',
          contactLink: 'https://t.me/coach_ana_fb',
        },
        {
          memberId: userMap['lisa@gym.com'].id,
          trainerId: userMap['trainer@gym.com'].id,
          memberName: 'Lisa Reyes',
          trainerName: 'Coach Ana',
          specialty: 'Hypertrophy & Fat Loss',
          schedule: 'Assigned by Admin',
          status: 'ACCEPTED',
          assignedBy: 'ADMIN',
          notes: 'Assigned for endurance conditioning',
          contactLink: 'https://t.me/coach_ana_fb',
        },
        {
          memberId: userMap['pending@gym.com'].id,
          trainerId: userMap['trainer@gym.com'].id,
          memberName: 'Carla Gomez',
          trainerName: 'Coach Ana',
          specialty: 'Hypertrophy & Fat Loss',
          schedule: 'Wednesday, 10–11 AM',
          status: 'PENDING',
          assignedBy: 'MEMBER_REQUEST',
          notes: 'First time gym trainee, goal is weight loss',
        },
      ],
    });
  }

  const existingNotifs = await prisma.notification.count();
  if (existingNotifs === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: userMap['member@gym.com'].id,
          title: 'Welcome to Fitness Brigade',
          message: 'Your Monthly Membership is active. Use your Digital Pass for instant gym entry.',
        },
        {
          userId: userMap['pending@gym.com'].id,
          title: 'Registration Received',
          message: 'Complete your payment online via GCash or Maya to activate your membership pass.',
        },
      ],
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { createContext, useContext, useEffect, useState } from 'react';
import { createSeedData, getRelativeDate } from '../data/seed';

const STORAGE_KEY = 'fb_v2_state';
const StoreContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.users && parsed.settings) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load state:', e);
  }
  const seed = createSeedData();
  return {
    ...seed,
    notifications: [
      {
        id: 'notif_1',
        userId: 'usr_member1',
        title: 'Welcome to Fitness Brigade',
        message: 'Your Monthly Membership is active. Use your Digital Pass for instant gym entry.',
        timestamp: new Date().toISOString(),
        read: false,
      },
      {
        id: 'notif_2',
        userId: 'usr_member2',
        title: 'Registration Received',
        message: 'Complete your payment online via GCash or Maya to activate your membership pass.',
        timestamp: new Date().toISOString(),
        read: false,
      },
    ],
    currentUserId: null,
  };
}

export function getDaysRemaining(dateStr) {
  if (!dateStr) return 0;
  const end = new Date(dateStr + 'T23:59:59');
  const now = new Date();
  const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'FB';
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to persist state:', e);
    }
  }, [state]);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  const currentUser = state.users.find((u) => u.id === state.currentUserId && !u.isDeleted) || null;

  // --- AUTH ---
  const login = (email, password) => {
    const user = state.users.find(
      (u) => !u.isDeleted && u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!user) return { ok: false, error: 'Invalid email or password.' };
    setState((s) => ({ ...s, currentUserId: user.id }));
    showToast(`Signed in as ${user.name}`);
    return { ok: true, user };
  };

  const switchDemoUser = (email) => {
    const user = state.users.find((u) => !u.isDeleted && u.email === email);
    if (!user) return;
    setState((s) => ({ ...s, currentUserId: user.id }));
    showToast(`Switched to ${user.name} (${user.role})`);
  };

  const registerMember = ({ name, email, password, phone, address, emergencyContactName, emergencyContactPhone, plan }) => {
    const exists = state.users.some((u) => !u.isDeleted && u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) return { ok: false, error: 'An account with this email already exists.' };

    const newUser = {
      id: 'usr_' + Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: 'MEMBER',
      status: 'PENDING',
      plan: plan || 'Monthly',
      membershipEnd: null,
      avatar: getInitials(name),
      phone: phone.trim(),
      address: address.trim(),
      emergencyContactName: emergencyContactName.trim(),
      emergencyContactPhone: emergencyContactPhone.trim(),
      isDeleted: false,
    };

    setState((s) => ({
      ...s,
      users: [newUser, ...s.users],
      currentUserId: newUser.id,
    }));
    showToast('Account created! Submit payment to activate your pass.');
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setState((s) => ({ ...s, currentUserId: null }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setState((s) => ({
      ...s,
      notifications: (s.notifications || []).map((n) =>
        !n.userId || n.userId === currentUser.id ? { ...n, read: true } : n
      ),
    }));
  };

  const updateProfile = (updates) => {
    if (!currentUser) return;
    setState((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              ...updates,
              avatar: updates.name ? getInitials(updates.name) : u.avatar,
            }
          : u
      ),
    }));
    showToast('Profile settings updated.');
  };

  const changePassword = ({ currentPassword, newPassword, confirmPassword }) => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    if (currentPassword !== currentUser.password) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    if (newPassword !== confirmPassword) {
      return { ok: false, error: 'New password and confirmation do not match.' };
    }
    if (newPassword === currentPassword) {
      return { ok: false, error: 'New password must be different from your current password.' };
    }

    setState((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === currentUser.id ? { ...u, password: newPassword } : u)),
    }));
    showToast('Password updated successfully.');
    return { ok: true };
  };

  const createMember = ({ name, email, phone, address, emergencyContactName, emergencyContactPhone, plan }) => {
    const exists = state.users.some((u) => !u.isDeleted && u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) {
      showToast('Email is already registered.', 'error');
      return { ok: false };
    }
    const tempPassword = Math.random().toString(36).slice(-8);
    const newMember = {
      id: 'usr_' + Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: tempPassword,
      role: 'MEMBER',
      status: 'PENDING',
      plan: plan || 'Monthly',
      membershipEnd: null,
      avatar: getInitials(name),
      phone: phone?.trim() || '',
      address: address?.trim() || '',
      emergencyContactName: emergencyContactName?.trim() || '',
      emergencyContactPhone: emergencyContactPhone?.trim() || '',
      isDeleted: false,
    };
    setState((s) => ({ ...s, users: [newMember, ...s.users] }));
    showToast('Account created! Login credentials have been sent to their email.');
    return { ok: true };
  };

  const updateMember = (memberId, updates) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id === memberId
          ? { ...u, ...updates, avatar: updates.name ? getInitials(updates.name) : u.avatar }
          : u
      ),
    }));
    showToast('Member record updated.');
  };

  const deleteMember = (memberId) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === memberId ? { ...u, isDeleted: true } : u)),
    }));
    showToast('Member removed from active roster.');
  };

  const resetDemoData = () => {
    const seed = createSeedData();
    setState({ ...seed, currentUserId: null });
    showToast('Demo data reset to defaults.');
  };

  // --- MEMBER ACTIONS ---
  const selfCheckin = () => {
    if (!currentUser || currentUser.status !== 'ACTIVE') return null;
    const record = {
      id: 'ATT-' + Date.now(),
      userId: currentUser.id,
      name: currentUser.name,
      type: 'SELF_CHECKIN',
      plan: currentUser.plan || 'Monthly',
      timestamp: new Date().toISOString(),
      status: 'Self Check-in',
    };
    setState((s) => ({ ...s, attendance: [record, ...s.attendance] }));
    showToast('Check-in logged. Show pass at the front desk.');
    return record;
  };

  const submitPayment = ({ plan, amount, method, referenceNumber, receiptUrl }) => {
    if (!currentUser) return;
    const newPayment = {
      id: 'PAY-' + Math.floor(1000 + Math.random() * 9000),
      userId: currentUser.id,
      memberName: currentUser.name,
      plan,
      amount: Number(amount),
      method,
      referenceNumber: referenceNumber.trim(),
      dateSubmitted: getRelativeDate(0),
      status: 'PENDING',
      receiptUrl: receiptUrl || 'https://images.unsplash.com/photo-1554415707-9e4466b404c0?auto=format&fit=crop&w=400&q=80',
    };
    setState((s) => ({ ...s, payments: [newPayment, ...s.payments] }));
    showToast('Payment proof submitted for staff verification.');
    return newPayment;
  };

  const requestEnrollment = ({ trainerId, schedule, notes }) => {
    if (!currentUser) return;
    const trainer = state.users.find((u) => u.id === trainerId);
    if (!trainer) return;

    const existing = state.enrollments.find(
      (e) => e.memberId === currentUser.id && e.trainerId === trainerId && (e.status === 'PENDING' || e.status === 'ACCEPTED')
    );
    if (existing) {
      showToast('You already have an active or pending request with this coach.', 'error');
      return;
    }

    const req = {
      id: 'ENR-' + Date.now().toString().slice(-4),
      memberId: currentUser.id,
      memberName: currentUser.name,
      trainerId: trainer.id,
      trainerName: trainer.name,
      specialty: trainer.specialty || 'Personal Training',
      schedule,
      status: 'PENDING',
      assignedBy: 'MEMBER_REQUEST',
      dateSubmitted: getRelativeDate(0),
      notes: notes.trim(),
    };
    setState((s) => ({ ...s, enrollments: [req, ...s.enrollments] }));
    showToast(`Coaching request sent to ${trainer.name}.`);
  };

  // --- STAFF ACTIONS ---
  const logWalkinPass = (guestName) => {
    const fee = state.settings.dayPassFee || 200;
    const entry = {
      id: 'ATT-' + Date.now(),
      userId: null,
      name: guestName.trim(),
      type: 'WALK_IN',
      plan: 'Day Pass',
      amount: fee,
      timestamp: new Date().toISOString(),
      status: 'Walk-in Pass',
    };
    setState((s) => ({ ...s, attendance: [entry, ...s.attendance] }));
    showToast(`Walk-in pass logged for ${guestName} (₱${fee}).`);
  };

  const manualCheckin = (member) => {
    const entry = {
      id: 'ATT-' + Date.now(),
      userId: member.id,
      name: member.name,
      type: 'STAFF_MANUAL',
      plan: member.plan || 'Monthly',
      timestamp: new Date().toISOString(),
      status: 'Staff Assisted',
    };
    setState((s) => ({ ...s, attendance: [entry, ...s.attendance] }));
    showToast(`Manual check-in recorded for ${member.name}.`);
  };

  const verifyPayment = (paymentId, decision) => {
    const payment = state.payments.find((p) => p.id === paymentId);
    if (!payment || payment.status !== 'PENDING') return;

    const todayStr = getRelativeDate(0);
    setState((s) => {
      const updatedPayments = s.payments.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: decision,
              verifiedAt: todayStr,
              verifiedBy: `${currentUser?.name || 'Staff'} (${currentUser?.role || 'STAFF'})`,
            }
          : p
      );

      let updatedUsers = s.users;
      if (decision === 'VERIFIED') {
        const daysToAdd = payment.plan === 'Yearly' ? 365 : 30;
        updatedUsers = s.users.map((u) => {
          if (u.id !== payment.userId) return u;
          // Stack days if active and expiry is in the future
          const baseDate =
            u.status === 'ACTIVE' && u.membershipEnd && getDaysRemaining(u.membershipEnd) > 0
              ? new Date(u.membershipEnd + 'T00:00:00')
              : new Date();
          baseDate.setDate(baseDate.getDate() + daysToAdd);
          return {
            ...u,
            status: 'ACTIVE',
            plan: payment.plan,
            membershipEnd: baseDate.toISOString().split('T')[0],
          };
        });
      }

      return { ...s, payments: updatedPayments, users: updatedUsers };
    });

    showToast(
      decision === 'VERIFIED'
        ? `Payment verified! ${payment.memberName}'s membership is now ACTIVE.`
        : `Payment from ${payment.memberName} was rejected.`,
      decision === 'VERIFIED' ? 'success' : 'error'
    );
  };

  // --- TRAINER ACTIONS ---
  const saveTrainerSchedule = (trainerId, scheduleObj) => {
    setState((s) => ({
      ...s,
      trainerSchedules: { ...s.trainerSchedules, [trainerId]: scheduleObj },
    }));
    showToast('Weekly availability updated.');
  };

  const respondEnrollment = (enrollmentId, decision) => {
    const trainer = currentUser;
    setState((s) => ({
      ...s,
      enrollments: s.enrollments.map((e) =>
        e.id === enrollmentId
          ? {
              ...e,
              status: decision,
              contactLink: decision === 'ACCEPTED' ? trainer?.contactLink || 'https://t.me/fitnessbrigade' : undefined,
            }
          : e
      ),
    }));
    showToast(decision === 'ACCEPTED' ? 'Client accepted to your roster.' : 'Request declined.');
  };

  // --- ADMIN ACTIONS ---
  const assignTrainerToMember = (memberId, trainerId, notes = 'Assigned by System Admin') => {
    const member = state.users.find((u) => u.id === memberId);
    const trainer = state.users.find((u) => u.id === trainerId);
    if (!member || !trainer) return;

    setState((s) => {
      // Remove/replace any existing ACCEPTED or PENDING enrollment for this member so there's 1 clean active pairing
      const filtered = s.enrollments.filter((e) => !(e.memberId === memberId && (e.status === 'ACCEPTED' || e.status === 'PENDING')));
      const assignment = {
        id: 'ENR-' + Date.now().toString().slice(-4),
        memberId: member.id,
        memberName: member.name,
        trainerId: trainer.id,
        trainerName: trainer.name,
        specialty: trainer.specialty || 'Personal Training',
        schedule: 'Assigned by Admin',
        status: 'ACCEPTED',
        assignedBy: 'ADMIN',
        dateSubmitted: getRelativeDate(0),
        notes,
        contactLink: trainer.contactLink || 'https://t.me/fitnessbrigade',
      };
      return { ...s, enrollments: [assignment, ...filtered] };
    });

    showToast(`${trainer.name} assigned to ${member.name}.`);
  };

  const unassignTrainer = (memberId) => {
    setState((s) => ({
      ...s,
      enrollments: s.enrollments.filter((e) => !(e.memberId === memberId && e.status === 'ACCEPTED')),
    }));
    showToast('Trainer assignment removed.');
  };

  const createPersonnel = (payload) => {
    const exists = state.users.some((u) => !u.isDeleted && u.email.toLowerCase() === payload.email.trim().toLowerCase());
    if (exists) return { ok: false, error: 'Email already in use.' };

    const newUser = {
      id: 'usr_' + Date.now(),
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password || 'password',
      role: payload.role,
      status: 'ACTIVE',
      avatar: getInitials(payload.name),
      phone: payload.phone || '',
      specialty: payload.specialty || '',
      contactLink: payload.contactLink || '',
      isDeleted: false,
    };
    setState((s) => ({ ...s, users: [newUser, ...s.users] }));
    showToast(`${payload.role} account created for ${newUser.name}.`);
    return { ok: true };
  };

  const toggleUserStatus = (userId) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' } : u
      ),
    }));
    showToast('Account status updated.');
  };

  const updatePersonnel = (userId, updates) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id === userId
          ? { ...u, ...updates, avatar: updates.name ? getInitials(updates.name) : u.avatar }
          : u
      ),
    }));
    showToast('Personnel account updated.');
  };

  const deletePersonnel = (userId) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === userId ? { ...u, isDeleted: true } : u)),
    }));
    showToast('Personnel account removed.');
  };

  const updateEnrollmentSession = (enrollmentId, { schedule, notes }) => {
    setState((s) => ({
      ...s,
      enrollments: s.enrollments.map((e) =>
        e.id === enrollmentId ? { ...e, schedule, notes } : e
      ),
    }));
    showToast('Client session details updated.');
  };

  const addEquipment = (item) => {
    const newItem = {
      id: 'EQ-' + Math.floor(100 + Math.random() * 900),
      ...item,
      quantity: Number(item.quantity) || 1,
      lastInspected: getRelativeDate(0),
    };
    setState((s) => ({ ...s, equipment: [newItem, ...s.equipment] }));
    showToast(`${item.name} added to inventory.`);
  };

  const updateEquipment = (id, updates) => {
    setState((s) => ({
      ...s,
      equipment: s.equipment.map((eq) =>
        eq.id === id ? { ...eq, ...updates, lastInspected: getRelativeDate(0) } : eq
      ),
    }));
    showToast('Equipment updated.');
  };

  const deleteEquipment = (id) => {
    setState((s) => ({ ...s, equipment: s.equipment.filter((eq) => eq.id !== id) }));
    showToast('Equipment removed.');
  };

  const updateSettings = (updates) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...updates } }));
    showToast('System settings saved.');
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        currentUser,
        toast,
        showToast,
        login,
        switchDemoUser,
        registerMember,
        logout,
        markAllNotificationsRead,
        updateProfile,
        changePassword,
        createMember,
        updateMember,
        deleteMember,
        resetDemoData,
        selfCheckin,
        submitPayment,
        requestEnrollment,
        logWalkinPass,
        manualCheckin,
        verifyPayment,
        saveTrainerSchedule,
        respondEnrollment,
        assignTrainerToMember,
        unassignTrainer,
        createPersonnel,
        updatePersonnel,
        deletePersonnel,
        updateEnrollmentSession,
        toggleUserStatus,
        addEquipment,
        updateEquipment,
        deleteEquipment,
        updateSettings,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

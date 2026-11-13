import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, getToken, setToken } from './api';

const StoreContext = createContext(null);

const DEFAULT_SETTINGS = {
  monthlyFee: 1500,
  yearlyFee: 15000,
  dayPassFee: 200,
  gcashName: 'FITNESS BRIGADE GYM CORP',
  gcashNumber: '0917-882-9412',
  mayaNumber: '0917-882-9412',
  qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=FitnessBrigadeGCashPaymentDemo',
  promoTitle: '',
  promoDescription: '',
  promoDiscountPercent: 20,
  promoBannerUrl: '',
};

export function getDaysRemaining(dateStr) {
  if (!dateStr) return 0;
  const end = new Date(dateStr + 'T23:59:59');
  const now = new Date();
  const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function StoreProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [toast, setToast] = useState(null);
  const [state, setState] = useState({
    settings: DEFAULT_SETTINGS,
    users: [],
    equipment: [],
    attendance: [],
    payments: [],
    trainerSchedules: {},
    enrollments: [],
    notifications: [],
  });

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  const refreshData = useCallback(async (userOverride = null) => {
    const user = userOverride || currentUser;
    if (!user) return;

    const requests = [
      apiFetch('/settings'),
      apiFetch('/notifications'),
      apiFetch('/coaching/schedules'),
      apiFetch('/coaching/enrollments'),
      apiFetch('/equipment'),
      apiFetch('/attendance'),
      apiFetch('/payments'),
      apiFetch('/users/trainers'),
    ];

    const canSeeMembers = ['STAFF', 'ADMIN', 'OWNER'].includes(user.role);
    const isAdmin = user.role === 'ADMIN';
    const isMember = user.role === 'MEMBER';

    if (canSeeMembers) requests.push(apiFetch('/users/members'));
    if (isAdmin) requests.push(apiFetch('/users/personnel'));
    if (isMember) requests.push(apiFetch('/workouts'));

    const results = await Promise.all(requests);
    let idx = 8;
    const [
      settingsRes,
      notifRes,
      schedRes,
      enrRes,
      eqRes,
      attRes,
      payRes,
      trainersRes,
    ] = results;
    const membersRes = canSeeMembers ? results[idx++] : null;
    const personnelRes = isAdmin ? results[idx++] : null;
    const workoutsRes = isMember ? results[idx++] : null;

    // Merge unique users by id so every view's state.users.filter(...) works seamlessly
    const userMap = new Map();
    userMap.set(user.id, user);
    (trainersRes?.trainers || []).forEach((u) => userMap.set(u.id, u));
    (membersRes?.members || []).forEach((u) => userMap.set(u.id, u));
    (personnelRes?.personnel || []).forEach((u) => userMap.set(u.id, u));

    setState({
      settings: settingsRes?.settings || DEFAULT_SETTINGS,
      notifications: notifRes?.notifications || [],
      trainerSchedules: schedRes?.schedules || {},
      enrollments: enrRes?.enrollments || [],
      equipment: eqRes?.equipment || [],
      attendance: attRes?.attendance || [],
      payments: payRes?.payments || [],
      workouts: workoutsRes?.programs || [],
      users: Array.from(userMap.values()),
    });
  }, [currentUser]);

  // Boot: load public settings + restore JWT session if present
  useEffect(() => {
    (async () => {
      try {
        const pub = await apiFetch('/settings/public').catch(() => null);
        if (pub?.settings) {
          setState((s) => ({ ...s, settings: pub.settings }));
        }
        if (getToken()) {
          const me = await apiFetch('/auth/me');
          setCurrentUser(me.user);
          await refreshData(me.user);
        }
      } catch {
        setToken(null);
        setCurrentUser(null);
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  // --- AUTH ---
  const login = async (email, password) => {
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setToken(data.token);
      setCurrentUser(data.user);
      await refreshData(data.user);
      showToast(`Signed in as ${data.user.name}`);
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const switchDemoUser = async (email) => {
    const res = await login(email, 'password');
    if (!res.ok) showToast(res.error, 'error');
  };

  const registerMember = async (payload) => {
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: payload,
      });
      setToken(data.token);
      setCurrentUser(data.user);
      await refreshData(data.user);
      showToast('Account created! Submit payment to activate your pass.');
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const logout = () => {
    setToken(null);
    setCurrentUser(null);
  };

  const markAllNotificationsRead = async () => {
    try {
      await apiFetch('/notifications/read-all', { method: 'PATCH' });
      setState((s) => ({
        ...s,
        notifications: s.notifications.map((n) => ({ ...n, read: true })),
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const updateProfile = async (updates) => {
    try {
      const data = await apiFetch('/auth/profile', {
        method: 'PATCH',
        body: updates,
      });
      setCurrentUser(data.user);
      await refreshData(data.user);
      showToast('Profile settings updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const changePassword = async ({ currentPassword, newPassword, confirmPassword }) => {
    try {
      await apiFetch('/auth/change-password', {
        method: 'PATCH',
        body: { currentPassword, newPassword, confirmPassword },
      });
      showToast('Password updated successfully.');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  // --- MEMBER ACTIONS ---
  const selfCheckin = async () => {
    try {
      const data = await apiFetch('/attendance/self-checkin', { method: 'POST' });
      await refreshData();
      showToast('Check-in logged. Show pass at the front desk.');
      return data.record;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const submitPayment = async ({ plan, method, referenceNumber, receiptFile, receiptUrl }) => {
    try {
      const formData = new FormData();
      formData.append('plan', plan);
      formData.append('method', method);
      formData.append('referenceNumber', referenceNumber);
      if (receiptFile) {
        formData.append('receipt', receiptFile);
      } else if (receiptUrl) {
        formData.append('receiptUrl', receiptUrl);
      }

      const data = await apiFetch('/payments', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });
      await refreshData();
      showToast('Payment proof submitted for staff verification.');
      return data.payment;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const requestEnrollment = async ({ trainerId, schedule, notes }) => {
    try {
      await apiFetch('/coaching/enrollments', {
        method: 'POST',
        body: { trainerId, schedule, notes },
      });
      await refreshData();
      showToast('Coaching request submitted.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const generateWorkout = async ({ heightCm, weightKg, goal, daysPerWeek }) => {
    try {
      const data = await apiFetch('/workouts/generate', {
        method: 'POST',
        body: { heightCm, weightKg, goal, daysPerWeek },
      });
      if (data.program) {
        setState((s) => ({ ...s, workouts: [data.program, ...(s.workouts || [])] }));
      }
      showToast('Workout program generated.');
      return data.program?.planJson || [];
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  // --- STAFF ACTIONS ---
  const logWalkinPass = async (guestName) => {
    try {
      await apiFetch('/attendance/walkin', {
        method: 'POST',
        body: { guestName },
      });
      await refreshData();
      showToast(`Walk-in pass logged for ${guestName}.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const manualCheckin = async (member) => {
    try {
      await apiFetch('/attendance/manual', {
        method: 'POST',
        body: { memberId: member.id },
      });
      await refreshData();
      showToast(`Manual check-in recorded for ${member.name}.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const verifyPayment = async (paymentId, decision) => {
    try {
      await apiFetch(`/payments/${paymentId}/verify`, {
        method: 'PATCH',
        body: { decision },
      });
      await refreshData();
      showToast(
        decision === 'VERIFIED' ? 'Payment verified & membership activated.' : 'Payment rejected.',
        decision === 'VERIFIED' ? 'success' : 'error'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const createMember = async (payload) => {
    try {
      await apiFetch('/users/members', { method: 'POST', body: payload });
      await refreshData();
      showToast('Account created! Member can now log in.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false };
    }
  };

  const updateMember = async (memberId, updates) => {
    try {
      await apiFetch(`/users/members/${memberId}`, { method: 'PATCH', body: updates });
      await refreshData();
      showToast('Member record updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteMember = async (memberId) => {
    try {
      await apiFetch(`/users/members/${memberId}`, { method: 'DELETE' });
      await refreshData();
      showToast('Member removed from active roster.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // --- TRAINER ACTIONS ---
  const saveTrainerSchedule = async (trainerId, scheduleJson) => {
    try {
      await apiFetch(`/coaching/schedules/${trainerId}`, {
        method: 'PUT',
        body: { scheduleJson },
      });
      await refreshData();
      showToast('Weekly availability updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const respondEnrollment = async (enrollmentId, decision) => {
    try {
      await apiFetch(`/coaching/enrollments/${enrollmentId}/respond`, {
        method: 'PATCH',
        body: { decision },
      });
      await refreshData();
      showToast(decision === 'ACCEPTED' ? 'Client accepted to your roster.' : 'Request declined.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const updateEnrollmentSession = async (enrollmentId, { schedule, notes }) => {
    try {
      await apiFetch(`/coaching/enrollments/${enrollmentId}/session`, {
        method: 'PATCH',
        body: { schedule, notes },
      });
      await refreshData();
      showToast('Client session details updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // --- ADMIN ACTIONS ---
  const assignTrainerToMember = async (memberId, trainerId, notes) => {
    try {
      await apiFetch('/coaching/assign', {
        method: 'POST',
        body: { memberId, trainerId, notes },
      });
      await refreshData();
      showToast('Trainer assigned to member.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const unassignTrainer = async (memberId) => {
    try {
      await apiFetch(`/coaching/assign/${memberId}`, { method: 'DELETE' });
      await refreshData();
      showToast('Trainer assignment removed.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const createPersonnel = async (payload) => {
    try {
      await apiFetch('/users/personnel', { method: 'POST', body: payload });
      await refreshData();
      showToast(`${payload.role} account created.`);
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false };
    }
  };

  const updatePersonnel = async (userId, updates) => {
    try {
      await apiFetch(`/users/personnel/${userId}`, { method: 'PATCH', body: updates });
      await refreshData();
      showToast('Personnel account updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deletePersonnel = async (userId) => {
    try {
      await apiFetch(`/users/personnel/${userId}`, { method: 'DELETE' });
      await refreshData();
      showToast('Personnel account removed.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleUserStatus = async (userId) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await updatePersonnel(userId, { status: nextStatus });
  };

  const addEquipment = async (item) => {
    try {
      await apiFetch('/equipment', { method: 'POST', body: item });
      await refreshData();
      showToast(`${item.name} added to inventory.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const updateEquipment = async (id, updates) => {
    try {
      await apiFetch(`/equipment/${id}`, { method: 'PATCH', body: updates });
      await refreshData();
      showToast('Equipment updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteEquipment = async (id) => {
    try {
      await apiFetch(`/equipment/${id}`, { method: 'DELETE' });
      await refreshData();
      showToast('Equipment removed.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const updateSettings = async (updates) => {
    try {
      await apiFetch('/settings', { method: 'PUT', body: updates });
      await refreshData();
      showToast('System settings saved.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const resetDemoData = async () => {
    await refreshData();
    showToast('Synced latest data from Supabase.');
  };

  if (booting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F6F7] text-sm font-medium text-zinc-500">
        Connecting to Fitness Brigade...
      </div>
    );
  }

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
        generateWorkout,
        logWalkinPass,
        manualCheckin,
        verifyPayment,
        saveTrainerSchedule,
        respondEnrollment,
        updateEnrollmentSession,
        assignTrainerToMember,
        unassignTrainer,
        createPersonnel,
        updatePersonnel,
        deletePersonnel,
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

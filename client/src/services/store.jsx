import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch, getToken, setToken } from './api';
import { StoreContext } from './useStore';

const DEFAULT_SETTINGS = {
  monthlyFee: 1500,
  quarterlyFee: 4000,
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
    bookedSlots: {},
    enrollments: [],
    notifications: [],
    workouts: [],
  });

  const currentUserRef = useRef(null);
  const sessionIdRef = useRef(0);
  const latestSyncIdRef = useRef(0);
  const backgroundInFlightRef = useRef(false);
  const lastSyncAtRef = useRef(0);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  const refreshData = useCallback(
    async (userOverride = null, { syncUser = false, silent = false, minIntervalMs = 0 } = {}) => {
      const activeUser = userOverride || currentUserRef.current;
      if (!activeUser || !getToken()) return;

      if (silent) {
        if (backgroundInFlightRef.current) return;
        if (minIntervalMs > 0 && Date.now() - lastSyncAtRef.current < minIntervalMs) return;
        backgroundInFlightRef.current = true;
      }

      const capturedSession = sessionIdRef.current;
      const capturedSyncId = ++latestSyncIdRef.current;

      try {
        const canSeeLogs = activeUser.role !== 'TRAINER';
        const includeArchivedUsers = activeUser.role === 'ADMIN';
        const includeArchivedEq = ['ADMIN', 'OWNER'].includes(activeUser.role);

        const requests = [
          apiFetch('/settings'),
          apiFetch('/notifications'),
          apiFetch('/coaching/schedules'),
          apiFetch('/coaching/enrollments'),
          apiFetch(includeArchivedEq ? '/equipment?includeArchived=true' : '/equipment'),
          canSeeLogs ? apiFetch('/attendance') : Promise.resolve({ attendance: [] }),
          canSeeLogs ? apiFetch('/payments') : Promise.resolve({ payments: [] }),
          apiFetch('/users/trainers'),
        ];

        const canSeeMembers = ['STAFF', 'ADMIN', 'OWNER'].includes(activeUser.role);
        const isAdmin = activeUser.role === 'ADMIN';
        const isMember = activeUser.role === 'MEMBER';
        const shouldSyncUser = Boolean(syncUser && !userOverride);

        if (canSeeMembers) {
          requests.push(apiFetch(includeArchivedUsers ? '/users/members?includeArchived=true' : '/users/members'));
        }
        if (isAdmin) requests.push(apiFetch('/users/personnel?includeArchived=true'));
        if (isMember) requests.push(apiFetch('/workouts'));
        if (shouldSyncUser) requests.push(apiFetch('/auth/me'));

        const results = await Promise.all(requests);
        if (sessionIdRef.current !== capturedSession || latestSyncIdRef.current !== capturedSyncId) {
          return;
        }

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
        const meRes = shouldSyncUser ? results[idx++] : null;

        const effectiveUser = meRes?.user || activeUser;
        if (meRes?.user) {
          currentUserRef.current = meRes.user;
          setCurrentUser((prev) =>
            JSON.stringify(prev) === JSON.stringify(meRes.user) ? prev : meRes.user
          );
        }

        // Merge unique users by id so every view's state.users.filter(...) works seamlessly
        const userMap = new Map();
        userMap.set(effectiveUser.id, effectiveUser);
        (trainersRes?.trainers || []).forEach((u) => userMap.set(u.id, u));
        (membersRes?.members || []).forEach((u) => userMap.set(u.id, u));
        (personnelRes?.personnel || []).forEach((u) => userMap.set(u.id, u));

        setState({
          settings: settingsRes?.settings || DEFAULT_SETTINGS,
          notifications: notifRes?.notifications || [],
          trainerSchedules: schedRes?.schedules || {},
          bookedSlots: schedRes?.bookedSlots || {},
          enrollments: enrRes?.enrollments || [],
          equipment: eqRes?.equipment || [],
          attendance: attRes?.attendance || [],
          payments: payRes?.payments || [],
          workouts: workoutsRes?.programs || [],
          users: Array.from(userMap.values()),
        });
        lastSyncAtRef.current = Date.now();
      } catch (err) {
        if (silent) {
          if ((err?.status === 401 || err?.status === 403) && sessionIdRef.current === capturedSession) {
            setToken(null);
            currentUserRef.current = null;
            setCurrentUser(null);
          }
          return;
        }
        throw err;
      } finally {
        if (silent) {
          backgroundInFlightRef.current = false;
        }
      }
    },
    []
  );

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
          currentUserRef.current = me.user;
          setCurrentUser(me.user);
          await refreshData(me.user);
        }
      } catch {
        setToken(null);
        currentUserRef.current = null;
        setCurrentUser(null);
      } finally {
        setBooting(false);
      }
    })();
  }, [refreshData]);

  // Automatic live-sync: poll every 12s while visible and refresh on tab focus/visibility
  useEffect(() => {
    if (!currentUser?.id) return;

    const POLL_INTERVAL_MS = 12000;
    const syncNow = (minIntervalMs = 0) => {
      if (document.visibilityState === 'visible') {
        refreshData(null, { syncUser: true, silent: true, minIntervalMs });
      }
    };

    const intervalId = setInterval(() => {
      syncNow(0);
    }, POLL_INTERVAL_MS);

    const handleFocus = () => syncNow(2000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncNow(2000);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentUser?.id, refreshData]);

  // --- AUTH ---
  const login = async (email, password) => {
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      sessionIdRef.current += 1;
      setToken(data.token);
      currentUserRef.current = data.user;
      setCurrentUser(data.user);
      await refreshData(data.user);
      showToast(`Signed in as ${data.user.name}`);
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const loginWithGoogle = async (credential) => {
    try {
      const data = await apiFetch('/auth/google', {
        method: 'POST',
        body: { credential },
      });
      sessionIdRef.current += 1;
      setToken(data.token);
      currentUserRef.current = data.user;
      setCurrentUser(data.user);
      await refreshData(data.user);
      showToast(
        data.isNewUser
          ? `Welcome ${data.user.name}! Submit payment to activate your pass.`
          : `Signed in as ${data.user.name}`
      );
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const requestPasswordReset = async (email) => {
    try {
      const data = await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
      return { ok: true, message: data.message };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const confirmPasswordReset = async (payload) => {
    try {
      const data = await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: payload,
      });
      showToast('Password reset successful.');
      return { ok: true, message: data.message };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const registerMember = async (payload) => {
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: payload,
      });
      sessionIdRef.current += 1;
      setToken(data.token);
      currentUserRef.current = data.user;
      setCurrentUser(data.user);
      await refreshData(data.user);
      showToast('Account created! Submit payment to activate your pass.');
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const logout = () => {
    sessionIdRef.current += 1;
    setToken(null);
    currentUserRef.current = null;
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
      currentUserRef.current = data.user;
      setCurrentUser(data.user);
      await refreshData(data.user);
      showToast('Profile settings updated.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const changePassword = async ({ currentPassword, newPassword, confirmPassword }) => {
    try {
      const data = await apiFetch('/auth/change-password', {
        method: 'PATCH',
        body: { currentPassword, newPassword, confirmPassword },
      });
      if (data.user) {
        currentUserRef.current = data.user;
        setCurrentUser(data.user);
      }
      showToast(data.message || 'Password updated successfully.');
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
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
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
      showToast(
        data.source === 'gemini-rag'
          ? 'Workout program generated with Gemini AI & gym equipment RAG.'
          : 'Workout program generated from operational gym equipment.'
      );
      return data.program?.planJson || null;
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
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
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
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const verifyPayment = async (paymentId, decision, rejectionReason = '') => {
    try {
      await apiFetch(`/payments/${paymentId}/verify`, {
        method: 'PATCH',
        body: {
          decision,
          ...(decision === 'REJECTED' ? { rejectionReason } : {}),
        },
      });
      await refreshData();
      showToast(
        decision === 'VERIFIED' ? 'Payment verified & membership activated.' : 'Payment rejected.',
        decision === 'VERIFIED' ? 'success' : 'error'
      );
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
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
      return { ok: false, error: err.message };
    }
  };

  const updateMember = async (memberId, updates) => {
    try {
      await apiFetch(`/users/members/${memberId}`, { method: 'PATCH', body: updates });
      await refreshData();
      showToast('Member record updated.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const deleteMember = async (memberId) => {
    try {
      await apiFetch(`/users/members/${memberId}`, { method: 'DELETE' });
      await refreshData();
      showToast('Member archived.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const restoreMember = async (memberId) => {
    try {
      await apiFetch(`/users/members/${memberId}/restore`, { method: 'PATCH' });
      await refreshData();
      showToast('Member restored.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const deleteWorkout = async (workoutId) => {
    try {
      await apiFetch(`/workouts/${workoutId}`, { method: 'DELETE' });
      setState((s) => ({
        ...s,
        workouts: (s.workouts || []).filter((w) => w.id !== workoutId),
      }));
      showToast('Saved workout deleted.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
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

  const respondEnrollment = async (enrollmentId, decision, rejectionReason = '') => {
    try {
      await apiFetch(`/coaching/enrollments/${enrollmentId}/respond`, {
        method: 'PATCH',
        body: {
          decision,
          ...(decision === 'REJECTED' ? { rejectionReason } : {}),
        },
      });
      await refreshData();
      showToast(decision === 'ACCEPTED' ? 'Client accepted to your roster.' : 'Request declined.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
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
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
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
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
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
      return { ok: false, error: err.message };
    }
  };

  const updatePersonnel = async (userId, updates) => {
    try {
      await apiFetch(`/users/personnel/${userId}`, { method: 'PATCH', body: updates });
      await refreshData();
      showToast('Personnel account updated.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const deletePersonnel = async (userId) => {
    try {
      await apiFetch(`/users/personnel/${userId}`, { method: 'DELETE' });
      await refreshData();
      showToast('Personnel account archived.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const restorePersonnel = async (userId) => {
    try {
      await apiFetch(`/users/personnel/${userId}/restore`, { method: 'PATCH' });
      await refreshData();
      showToast('Personnel account restored.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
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
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const updateEquipment = async (id, updates) => {
    try {
      await apiFetch(`/equipment/${id}`, { method: 'PATCH', body: updates });
      await refreshData();
      showToast('Equipment updated.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const deleteEquipment = async (id) => {
    try {
      await apiFetch(`/equipment/${id}`, { method: 'DELETE' });
      await refreshData();
      showToast('Equipment archived.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const restoreEquipment = async (id) => {
    try {
      await apiFetch(`/equipment/${id}/restore`, { method: 'PATCH' });
      await refreshData();
      showToast('Equipment restored.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const updateSettings = async (updates) => {
    try {
      await apiFetch('/settings', { method: 'PUT', body: updates });
      await refreshData();
      showToast('System settings saved.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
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
        loginWithGoogle,
        requestPasswordReset,
        confirmPasswordReset,
        registerMember,
        logout,
        markAllNotificationsRead,
        updateProfile,
        changePassword,
        createMember,
        updateMember,
        deleteMember,
        restoreMember,
        refreshData,
        selfCheckin,
        submitPayment,
        requestEnrollment,
        generateWorkout,
        deleteWorkout,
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
        restorePersonnel,
        toggleUserStatus,
        addEquipment,
        updateEquipment,
        deleteEquipment,
        restoreEquipment,
        updateSettings,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

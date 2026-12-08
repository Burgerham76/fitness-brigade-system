import { useRef, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Dumbbell,
  ExternalLink,
  Lock,
  QrCode,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useStore } from '../../services/useStore';
import { addDaysToIsoDate, getDaysRemaining } from '../../utils/dates';
import {
  Button,
  Card,
  ConfirmModal,
  InputField,
  Modal,
  PageHeader,
  SelectField,
  StatTile,
  StatusBadge,
} from '../../components/ui/Primitives';
import { firstError, validateNumberRange, validateReferenceNumber } from '../../utils/validators';

function normalizeWorkoutPayload(planJson) {
  if (!planJson) return null;
  if (Array.isArray(planJson)) {
    return {
      source: 'legacy',
      days: planJson.map((d) => ({
        day: d.day,
        focus: d.focus,
        exercises: (d.exercises || []).map((ex) =>
          typeof ex === 'string' ? { name: ex, setsReps: '', equipmentUsed: '', cue: '' } : ex
        ),
      })),
      operationalEquipmentUsed: [],
      excludedEquipment: [],
      citations: [],
    };
  }
  return planJson;
}

export default function MemberViews({ activeTab, setActiveTab }) {
  const { state, currentUser, selfCheckin, submitPayment, requestEnrollment, generateWorkout, deleteWorkout } = useStore();
  const [passModal, setPassModal] = useState(null);
  const [checkingIn, setCheckingIn] = useState(false);
  const [paying, setPaying] = useState(false);

  // Payment form state
  const [payPlan, setPayPlan] = useState(currentUser?.plan || 'Monthly');
  const [payMethod, setPayMethod] = useState('GCash');
  const [refNumber, setRefNumber] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [payError, setPayError] = useState('');

  // Coaching request modal
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [coachSlot, setCoachSlot] = useState('');
  const [coachNotes, setCoachNotes] = useState('');
  const [requestingCoach, setRequestingCoach] = useState(false);
  const checkinLockRef = useRef(false);
  const payLockRef = useRef(false);
  const coachLockRef = useRef(false);

  const latestWorkout = state.workouts?.[0];

  const isActive = currentUser?.status === 'ACTIVE';
  const daysLeft = getDaysRemaining(currentUser?.membershipEnd);
  const { settings } = state;

  const myPayments = state.payments.filter((p) => p.userId === currentUser?.id);
  const myAttendance = state.attendance.filter((a) => a.userId === currentUser?.id);
  const trainers = state.users.filter((u) => !u.isDeleted && u.role === 'TRAINER');
  const myEnrollments = state.enrollments.filter((e) => e.memberId === currentUser?.id);
  const activeCoach = myEnrollments.find((e) => e.status === 'ACCEPTED');

  // Lockwall for pending/expired members
  if (!isActive && (activeTab === 'coaches' || activeTab === 'workout')) {
    return (
      <div className="max-w-xl mx-auto mt-8">
        <Card className="p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#0A0A0A]">Membership Activation Required</h2>
          <p className="mt-2 text-sm text-zinc-500 leading-relaxed">
            Your account is currently <span className="font-semibold text-[#0A0A0A]">{currentUser?.status}</span>.
            Submit your online payment proof and wait for staff verification to unlock Coaches and AI Workout Plans.
          </p>
          <div className="mt-6 flex justify-center">
            <Button onClick={() => setActiveTab('payments')}>
              <CreditCard className="w-4 h-4" />
              <span>Go to Pay Online</span>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 1. DASHBOARD & SELF CHECK-IN
  if (activeTab === 'dashboard') {
    const handleCheckin = async () => {
      if (checkinLockRef.current) return;
      checkinLockRef.current = true;
      setCheckingIn(true);
      try {
        const rec = await selfCheckin();
        if (rec) setPassModal(rec);
      } finally {
        checkinLockRef.current = false;
        setCheckingIn(false);
      }
    };

    return (
      <div className="space-y-6">
        <PageHeader
          title={`Welcome, ${currentUser?.name}`}
          subtitle="Manage your active membership, check in at the front desk, and track your visits."
          action={
            isActive ? (
              <Button size="lg" onClick={handleCheckin} disabled={checkingIn}>
                <QrCode className="w-4 h-4" />
                <span>{checkingIn ? 'Checking In...' : 'Self Check-in (Show Pass)'}</span>
              </Button>
            ) : (
              <Button size="lg" onClick={() => setActiveTab('payments')}>
                <CreditCard className="w-4 h-4" />
                <span>Activate Membership</span>
              </Button>
            )
          }
        />

        {/* Promo Banner */}
        {settings.promoTitle && (
          <Card className="overflow-hidden grid grid-cols-1 md:grid-cols-3">
            <div className="p-6 md:col-span-2 flex flex-col justify-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#CC0000]">
                Active Gym Promotion
              </span>
              <h3 className="mt-1.5 text-lg font-bold text-[#0A0A0A]">{settings.promoTitle}</h3>
              <p className="mt-1.5 text-sm text-zinc-500">{settings.promoDescription}</p>
            </div>
            {settings.promoBannerUrl && (
              <div className="h-40 md:h-auto bg-zinc-100">
                <img
                  src={settings.promoBannerUrl}
                  alt="Gym promotion"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </Card>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatTile
            label="Membership Status"
            value={currentUser?.status}
            hint={isActive ? 'Full facility & pass access' : 'Pay online to unlock access'}
            accent={!isActive}
          />
          <StatTile
            label="Current Plan"
            value={currentUser?.plan || 'Monthly'}
            hint={currentUser?.membershipEnd ? `Valid until ${currentUser.membershipEnd}` : 'Not activated yet'}
          />
          <StatTile
            label="Days Remaining"
            value={isActive ? `${daysLeft} days` : '0 days'}
            hint="Renewals stack onto remaining days"
          />
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#0A0A0A]">Recent Gym Visits</h3>
              <span className="text-xs text-zinc-500 font-mono-num">{myAttendance.length} total</span>
            </div>
            {myAttendance.length === 0 ? (
              <p className="text-sm text-zinc-500 py-6 text-center">No check-ins recorded yet.</p>
            ) : (
              <div className="divide-y divide-zinc-100">
                {myAttendance.slice(0, 5).map((a) => (
                  <div key={a.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[#0A0A0A]">{a.status}</p>
                      <p className="text-xs text-zinc-500 font-mono-num">
                        {new Date(a.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <StatusBadge status="ACTIVE" />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0A0A0A]">Assigned Coach</h3>
              {activeCoach ? (
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#0A0A0A] text-white flex items-center justify-center font-bold text-xs">
                      {activeCoach.trainerName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0A0A0A]">{activeCoach.trainerName}</p>
                      <p className="text-xs text-zinc-500">{activeCoach.specialty}</p>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Schedule: <span className="font-medium text-[#0A0A0A]">{activeCoach.schedule}</span>
                  </p>
                  {activeCoach.contactLink && (
                    <a
                      href={activeCoach.contactLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#CC0000] hover:underline"
                    >
                      <span>Message Coach</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="mt-3 text-sm text-zinc-500">
                  No active coach yet. Browse available trainers or wait for admin assignment.
                </p>
              )}
            </div>
            {isActive && (
              <Button variant="secondary" size="sm" className="mt-5 w-full" onClick={() => setActiveTab('coaches')}>
                View Coaches
              </Button>
            )}
          </Card>
        </div>

        {/* Digital Pass Modal */}
        <Modal
          open={!!passModal}
          onClose={() => setPassModal(null)}
          title="Digital Member Entry Pass"
          subtitle="Show this screen to front desk staff on entry."
          maxWidth="max-w-sm"
        >
          {passModal && (
            <div className="text-center space-y-5">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold tracking-wide fb-pass-pulse">
                <CheckCircle2 className="w-4 h-4" />
                <span>VALID ENTRY GRANTED</span>
              </div>

              <div className="p-5 rounded-xl bg-[#0A0A0A] text-white text-left space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-zinc-400">Member Pass</span>
                  <span className="text-xs font-mono-num text-emerald-400">{currentUser?.plan}</span>
                </div>
                <div>
                  <p className="text-lg font-bold">{currentUser?.name}</p>
                  <p className="text-xs text-zinc-400 font-mono-num">{currentUser?.id}</p>
                </div>
                <div className="pt-3 border-t border-zinc-800 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-zinc-500">Checked In</p>
                    <p className="font-mono-num font-medium mt-0.5">
                      {new Date(passModal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-500">Valid Until</p>
                    <p className="font-mono-num font-medium mt-0.5">{currentUser?.membershipEnd}</p>
                  </div>
                </div>
              </div>

              <Button className="w-full" variant="dark" onClick={() => setPassModal(null)}>
                Done
              </Button>
            </div>
          )}
        </Modal>
      </div>
    );
  }

  // 2. PAY ONLINE / RENEW & EXTEND MEMBERSHIP
  if (activeTab === 'payments') {
    const selectedAmount =
      payPlan === 'Yearly'
        ? settings.yearlyFee
        : payPlan === 'Quarterly'
          ? (settings.quarterlyFee ?? 4000)
          : settings.monthlyFee;
    const extensionDays = payPlan === 'Yearly' ? 365 : payPlan === 'Quarterly' ? 90 : 30;
    const projectedExpiry = addDaysToIsoDate(isActive ? currentUser?.membershipEnd : null, extensionDays);

    const handlePaySubmit = async (e) => {
      e.preventDefault();
      if (payLockRef.current) return;
      setPayError('');
      const err = validateReferenceNumber(refNumber);
      if (err) {
        setPayError(err);
        return;
      }
      payLockRef.current = true;
      setPaying(true);
      try {
        const created = await submitPayment({
          plan: payPlan,
          amount: selectedAmount,
          method: payMethod,
          referenceNumber: refNumber.trim(),
          receiptFile,
          receiptUrl: receiptUrl.trim(),
        });
        if (!created) return;
        setRefNumber('');
        setReceiptUrl('');
        setReceiptFile(null);
      } finally {
        payLockRef.current = false;
        setPaying(false);
      }
    };

    return (
      <div className="space-y-6">
        <PageHeader
          title={isActive ? 'Renew / Extend Membership' : 'Pay Online'}
          subtitle={
            isActive
              ? 'Submit an online GCash or Maya renewal to stack extra days directly onto your active membership.'
              : 'Transfer via GCash or Maya and submit your reference number for staff verification.'
          }
        />

        {isActive && currentUser?.membershipEnd && (
          <Card className="p-4 border-emerald-200 bg-emerald-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Active Membership Extension Preview
              </p>
              <p className="text-xs text-zinc-600 mt-1">
                Paying for <strong className="text-[#0A0A0A]">{payPlan} (+{extensionDays} days)</strong> extends your membership from{' '}
                <span className="font-mono-num font-semibold text-[#0A0A0A]">{currentUser.membershipEnd}</span> to{' '}
                <span className="font-mono-num font-semibold text-emerald-700">{projectedExpiry}</span> once verified.
              </p>
            </div>
            <StatusBadge status="ACTIVE" />
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* QR & Instructions */}
          <Card className="lg:col-span-2 p-6 space-y-5">
            <div>
              <h3 className="text-sm font-bold text-[#0A0A0A]">1. Scan E-Wallet QR</h3>
              <p className="text-xs text-zinc-500 mt-1">Send the exact plan amount to our official account.</p>
            </div>

            <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl flex justify-center">
              <img
                src={settings.qrCodeUrl}
                alt="Payment QR Code"
                className="w-44 h-44 object-contain rounded-lg bg-white p-2 border border-zinc-200"
              />
            </div>

            <div className="space-y-2 text-xs border-t border-zinc-200 pt-4">
              <div className="flex justify-between">
                <span className="text-zinc-500">Account Name</span>
                <span className="font-semibold text-[#0A0A0A]">{settings.gcashName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">GCash Number</span>
                <span className="font-mono-num font-semibold text-[#0A0A0A]">{settings.gcashNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Maya Number</span>
                <span className="font-mono-num font-semibold text-[#0A0A0A]">{settings.mayaNumber}</span>
              </div>
            </div>
          </Card>

          {/* Submission Form */}
          <Card className="lg:col-span-3 p-6">
            <h3 className="text-sm font-bold text-[#0A0A0A]">2. Submit Payment Proof</h3>
            <p className="text-xs text-zinc-500 mt-1">
              Renewals automatically stack onto your remaining active days once verified.
            </p>

            <form onSubmit={handlePaySubmit} className="mt-5 space-y-4">
              {payError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
                  {payError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SelectField label="Select Plan" id="pay-plan" value={payPlan} onChange={(e) => setPayPlan(e.target.value)}>
                  <option value="Monthly">Monthly — ₱{settings.monthlyFee.toLocaleString()}</option>
                  <option value="Quarterly">Quarterly — ₱{(settings.quarterlyFee ?? 4000).toLocaleString()}</option>
                  <option value="Yearly">Yearly — ₱{settings.yearlyFee.toLocaleString()}</option>
                </SelectField>
                <SelectField label="Payment Channel" id="pay-method" value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                  <option value="GCash">GCash</option>
                  <option value="Maya">Maya</option>
                </SelectField>
              </div>

              <div className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200 flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-600">Amount Due</span>
                <span className="text-lg font-bold font-mono-num text-[#0A0A0A]">
                  ₱{selectedAmount.toLocaleString()}
                </span>
              </div>

              <InputField
                label="Transaction Reference Number"
                id="pay-ref"
                required
                value={refNumber}
                onChange={(e) => setRefNumber(e.target.value)}
                placeholder="e.g. GC-902831234"
              />

              <div>
                <label htmlFor="pay-receipt-file" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Upload Payment Receipt Image
                </label>
                <input
                  id="pay-receipt-file"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setReceiptFile(file);
                    const reader = new FileReader();
                    reader.onload = () => setReceiptUrl(String(reader.result || ''));
                    reader.readAsDataURL(file);
                  }}
                  className="block w-full text-xs text-zinc-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-zinc-200 file:text-xs file:font-semibold file:bg-zinc-50 file:text-[#0A0A0A] hover:file:bg-zinc-100 cursor-pointer"
                />
                {receiptUrl && (
                  <img
                    src={receiptUrl}
                    alt="Receipt preview"
                    className="mt-2 h-24 w-auto rounded-lg border border-zinc-200 object-contain"
                  />
                )}
              </div>

              <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={paying}>
                {paying ? 'Submitting...' : isActive ? 'Submit Renewal / Extension' : 'Submit for Verification'}
              </Button>
            </form>
          </Card>
        </div>

        {/* History Table */}
        <Card className="overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200">
            <h3 className="text-sm font-bold text-[#0A0A0A]">Your Payment History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Plan</th>
                  <th className="px-6 py-3">Method / Ref</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {myPayments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                      No payment submissions yet.
                    </td>
                  </tr>
                ) : (
                  myPayments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-6 py-3.5 font-mono-num text-xs text-zinc-600">{p.dateSubmitted}</td>
                      <td className="px-6 py-3.5 font-semibold text-[#0A0A0A]">{p.plan}</td>
                      <td className="px-6 py-3.5 text-zinc-600">
                        {p.method} · <span className="font-mono-num text-xs">{p.referenceNumber}</span>
                      </td>
                      <td className="px-6 py-3.5 font-mono-num font-semibold">₱{Number(p.amount).toLocaleString()}</td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={p.status} />
                        {p.status === 'REJECTED' && p.rejectionReason && (
                          <p className="mt-1 text-xs text-[#CC0000] max-w-xs">{p.rejectionReason}</p>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  // 3. COACHES
  if (activeTab === 'coaches') {
    const buildTrainerSlots = (trainerId, sched) => {
      const bookedList = state.bookedSlots?.[trainerId] || [];
      const findBooking = (slotLabel) =>
        bookedList.find((b) => String(b.schedule || '').trim().toLowerCase() === slotLabel.toLowerCase())?.status || null;

      const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const hourOrder = ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM'];
      const manualBooked = sched.__booked && typeof sched.__booked === 'object' ? sched.__booked : {};
      const slots = [];
      for (const d of dayOrder) {
        const mergedHours = Array.from(new Set([...(sched[d] || []), ...(manualBooked[d] || [])])).sort(
          (a, b) => hourOrder.indexOf(a) - hourOrder.indexOf(b)
        );
        for (const hr of mergedHours) {
          const label = `${d} ${hr}`;
          const isManualBooked = (manualBooked[d] || []).includes(hr);
          const bookingStatus = isManualBooked ? 'Booked' : findBooking(label);
          slots.push({ label, day: d, hour: hr, bookingStatus });
        }
      }
      if (slots.length === 0) {
        for (const label of ['Morning (8:00 AM)', 'Afternoon (2:00 PM)', 'Evening (6:00 PM)']) {
          slots.push({ label, day: null, hour: null, bookingStatus: findBooking(label) });
        }
      }
      return slots;
    };

    const handleRequest = async (e) => {
      e.preventDefault();
      if (!selectedTrainer || !coachSlot || coachLockRef.current) return;
      coachLockRef.current = true;
      setRequestingCoach(true);
      try {
        const res = await requestEnrollment({
          trainerId: selectedTrainer.id,
          schedule: coachSlot,
          notes: coachNotes || 'General coaching',
        });
        if (res?.ok) {
          setSelectedTrainer(null);
          setCoachSlot('');
          setCoachNotes('');
        }
      } finally {
        coachLockRef.current = false;
        setRequestingCoach(false);
      }
    };

    const modalTrainerSlots = selectedTrainer
      ? buildTrainerSlots(selectedTrainer.id, state.trainerSchedules[selectedTrainer.id] || {})
      : [];
    const hasOpenModalSlot = modalTrainerSlots.some((s) => !s.bookingStatus);

    return (
      <div className="space-y-6">
        <PageHeader
          title="Coaches & Instructors"
          subtitle="Browse trainer availability, Reserved/Booked slots, and submit a coaching request."
        />

        {activeCoach && (
          <Card className="p-5 border-emerald-200 bg-emerald-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0A0A0A]">
                  Active Coach: {activeCoach.trainerName}
                </p>
                <p className="text-xs text-zinc-600">
                  {activeCoach.assignedBy === 'ADMIN' ? 'Assigned by System Admin' : `Booked slot: ${activeCoach.schedule}`}
                </p>
              </div>
            </div>
            {activeCoach.contactLink && (
              <a
                href={activeCoach.contactLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0A0A0A] text-white text-xs font-semibold hover:bg-zinc-800 transition"
              >
                <span>Open Direct Contact</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {trainers.map((t) => {
            const sched = state.trainerSchedules[t.id] || {};
            const slots = buildTrainerSlots(t.id, sched);
            const openSlots = slots.filter((s) => !s.bookingStatus);
            const enrollment = myEnrollments.find((e) => e.trainerId === t.id && (e.status === 'PENDING' || e.status === 'ACCEPTED'));
            const lastDeclined = myEnrollments.find((e) => e.trainerId === t.id && e.status === 'REJECTED');

            return (
              <Card key={t.id} interactive className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg bg-[#0A0A0A] text-white flex items-center justify-center font-bold text-sm">
                        {t.avatar}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#0A0A0A]">{t.name}</h3>
                        <p className="text-xs text-zinc-500">{t.specialty || 'Personal Training'}</p>
                      </div>
                    </div>
                    {enrollment && <StatusBadge status={enrollment.status === 'PENDING' ? 'RESERVED' : 'BOOKED'} />}
                  </div>

                  <div className="mt-4 pt-4 border-t border-zinc-100">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                      Weekly Slots ({openSlots.length} available)
                    </p>
                    <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                      {slots.map((s) => (
                        <span
                          key={s.label}
                          className={`px-2 py-1 rounded-md text-[11px] font-medium border ${
                            s.bookingStatus === 'Booked'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : s.bookingStatus === 'Reserved'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-zinc-50 text-zinc-700 border-zinc-200'
                          }`}
                        >
                          {s.day ? `${s.day.slice(0, 3)} ${s.hour}` : s.label}
                          {s.bookingStatus ? ` · ${s.bookingStatus}` : ''}
                        </span>
                      ))}
                    </div>
                  </div>

                  {!enrollment && lastDeclined?.rejectionReason && (
                    <div className="mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-[#CC0000]">
                      <span className="font-semibold">Previous request declined ({lastDeclined.schedule}):</span>{' '}
                      {lastDeclined.rejectionReason}
                    </div>
                  )}
                </div>

                <div className="mt-5">
                  <Button
                    variant={enrollment ? 'secondary' : 'primary'}
                    className="w-full"
                    disabled={!!enrollment || openSlots.length === 0}
                    onClick={() => {
                      setSelectedTrainer(t);
                      setCoachSlot(openSlots[0]?.label || '');
                    }}
                  >
                    {enrollment
                      ? enrollment.status === 'ACCEPTED'
                        ? 'Booked (Active Coach)'
                        : `Reserved (${enrollment.schedule})`
                      : openSlots.length === 0
                        ? 'Fully Booked'
                        : 'Request Coaching'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        <Modal
          open={!!selectedTrainer}
          onClose={() => setSelectedTrainer(null)}
          title={`Request Coaching with ${selectedTrainer?.name}`}
          subtitle={selectedTrainer?.specialty}
        >
          <form onSubmit={handleRequest} className="space-y-4">
            <SelectField
              label="Preferred Schedule"
              id="coach-slot"
              required
              value={coachSlot}
              onChange={(e) => setCoachSlot(e.target.value)}
            >
              {!hasOpenModalSlot && <option value="">No open slots available</option>}
              {modalTrainerSlots.map((s) => (
                <option key={s.label} value={s.label} disabled={!!s.bookingStatus}>
                  {s.label}
                  {s.bookingStatus ? ` (${s.bookingStatus})` : ' (Available)'}
                </option>
              ))}
            </SelectField>
            <div>
              <label htmlFor="coach-notes" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Fitness Goals / Notes
              </label>
              <textarea
                id="coach-notes"
                rows={3}
                value={coachNotes}
                onChange={(e) => setCoachNotes(e.target.value)}
                placeholder="Weight loss, strength building, beginner guidance..."
                className="w-full p-3 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelectedTrainer(null)} disabled={requestingCoach}>
                Cancel
              </Button>
              <Button type="submit" disabled={requestingCoach || !coachSlot}>
                {requestingCoach ? 'Sending...' : 'Send Request'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // 4. AI WORKOUT GENERATOR
  return (
    <MemberWorkoutPlanner
      key={latestWorkout?.id || 'empty'}
      latestWorkout={latestWorkout}
      workouts={state.workouts || []}
      generateWorkout={generateWorkout}
      deleteWorkout={deleteWorkout}
    />
  );
}

function MemberWorkoutPlanner({ latestWorkout, workouts, generateWorkout, deleteWorkout }) {
  const [heightCm, setHeightCm] = useState(() => (latestWorkout ? String(latestWorkout.heightCm) : '170'));
  const [weightKg, setWeightKg] = useState(() => (latestWorkout ? String(latestWorkout.weightKg) : '70'));
  const [goal, setGoal] = useState(() => latestWorkout?.goal || 'Muscle Gain');
  const [daysPerWeek, setDaysPerWeek] = useState(() => (latestWorkout ? String(latestWorkout.daysPerWeek) : '3'));
  const [generatedPlan, setGeneratedPlan] = useState(() => normalizeWorkoutPayload(latestWorkout?.planJson));
  const [isGenerating, setIsGenerating] = useState(false);
  const [workoutError, setWorkoutError] = useState('');
  const [confirmWorkoutId, setConfirmWorkoutId] = useState(null);
  const [deletingWorkout, setDeletingWorkout] = useState(false);
  const genLockRef = useRef(false);
  const delLockRef = useRef(false);

  const h = Number(heightCm) / 100;
  const bmi = h > 0 ? (Number(weightKg) / (h * h)).toFixed(1) : '—';

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (genLockRef.current) return;
    setWorkoutError('');
    const err = firstError(
      validateNumberRange(heightCm, 'Height (cm)', { min: 100, max: 250 }),
      validateNumberRange(weightKg, 'Weight (kg)', { min: 25, max: 300 }),
      validateNumberRange(daysPerWeek, 'Days per week', { min: 2, max: 5, integer: true })
    );
    if (err) {
      setWorkoutError(err);
      return;
    }
    genLockRef.current = true;
    setIsGenerating(true);
    try {
      const plan = await generateWorkout({ heightCm, weightKg, goal, daysPerWeek });
      if (plan) setGeneratedPlan(normalizeWorkoutPayload(plan));
    } finally {
      genLockRef.current = false;
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Workout Planner"
        subtitle="Gemini AI training split grounded in exercise science literature and live operational gym equipment."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 h-fit">
          <form onSubmit={handleGenerate} className="space-y-4">
            {workoutError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
                {workoutError}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Height (cm)"
                id="ai-h"
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
              />
              <InputField
                label="Weight (kg)"
                id="ai-w"
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>

            <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
              <span className="text-zinc-500 font-medium">Calculated BMI</span>
              <span className="font-mono-num font-bold text-[#0A0A0A] text-sm">{bmi}</span>
            </div>

            <SelectField label="Primary Goal" id="ai-goal" value={goal} onChange={(e) => setGoal(e.target.value)}>
              <option value="Muscle Gain">Muscle Gain / Hypertrophy</option>
              <option value="Fat Loss">Fat Loss & Conditioning</option>
              <option value="General Fitness">General Fitness</option>
            </SelectField>

            <SelectField label="Weekly Availability" id="ai-days" value={daysPerWeek} onChange={(e) => setDaysPerWeek(e.target.value)}>
              <option value="2">2 Days / Week</option>
              <option value="3">3 Days / Week</option>
              <option value="4">4 Days / Week</option>
              <option value="5">5 Days / Week</option>
            </SelectField>

            <Button type="submit" className="w-full" size="lg" disabled={isGenerating}>
              <Sparkles className="w-4 h-4" />
              <span>{isGenerating ? 'Generating AI Split...' : 'Generate Program'}</span>
            </Button>
          </form>

          {workouts.length > 0 && (
            <div className="mt-6 pt-5 border-t border-zinc-100 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Saved Program History
              </p>
              <div className="space-y-1.5 max-h-52 overflow-y-auto">
                {workouts.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-zinc-50 border border-zinc-200 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setHeightCm(String(w.heightCm));
                        setWeightKg(String(w.weightKg));
                        setGoal(w.goal);
                        setDaysPerWeek(String(w.daysPerWeek));
                        setGeneratedPlan(normalizeWorkoutPayload(w.planJson));
                      }}
                      className="text-left min-w-0 flex-1 cursor-pointer hover:text-[#CC0000]"
                    >
                      <p className="font-semibold text-[#0A0A0A] truncate">
                        {w.goal} · {w.daysPerWeek}d/wk
                      </p>
                      <p className="text-[11px] text-zinc-500 font-mono-num">
                        BMI {w.bmi} · {new Date(w.createdAt).toLocaleDateString()}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmWorkoutId(w.id)}
                      className="text-[11px] font-semibold text-zinc-400 hover:text-[#CC0000] cursor-pointer px-1.5 py-1"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        <div className="lg:col-span-2 space-y-4">
          {!generatedPlan?.days?.length ? (
            <Card className="p-10 text-center">
              <Dumbbell className="w-8 h-8 text-zinc-300 mx-auto" />
              <h3 className="mt-3 text-sm font-bold text-[#0A0A0A]">No program generated yet</h3>
              <p className="mt-1 text-xs text-zinc-500">
                Enter your metrics and goal on the left to generate a split matched to operational gym equipment.
              </p>
            </Card>
          ) : (
            <>
              {(generatedPlan.rationale ||
                generatedPlan.operationalEquipmentUsed?.length > 0 ||
                generatedPlan.excludedEquipment?.length > 0) && (
                <Card className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#0A0A0A] text-white">
                      <Sparkles className="w-3 h-3 text-[#CC0000]" />
                      {generatedPlan.source === 'gemini-rag'
                        ? `Gemini AI · Literature & Equipment RAG (${generatedPlan.modelUsed || 'gemini-3.5-flash-lite'})`
                        : 'Equipment-Grounded RAG Plan'}
                    </span>
                    {generatedPlan.bmiCategory && (
                      <span className="text-xs font-medium text-zinc-500">
                        BMI Category: <strong className="text-[#0A0A0A]">{generatedPlan.bmiCategory}</strong>
                      </span>
                    )}
                  </div>

                  {generatedPlan.rationale && (
                    <p className="text-xs text-zinc-600 leading-relaxed">{generatedPlan.rationale}</p>
                  )}

                  {generatedPlan.operationalEquipmentUsed?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] font-semibold text-zinc-500 mr-1">Available Equipment Used:</span>
                      {generatedPlan.operationalEquipmentUsed.map((eq) => (
                        <span
                          key={eq}
                          className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium"
                        >
                          {eq}
                        </span>
                      ))}
                    </div>
                  )}

                  {generatedPlan.excludedEquipment?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-zinc-500 mr-1">Excluded (Unavailable):</span>
                      {generatedPlan.excludedEquipment.map((eq) => (
                        <span
                          key={eq}
                          className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#CC0000] text-[11px] font-medium"
                        >
                          {eq}
                        </span>
                      ))}
                    </div>
                  )}
                </Card>
              )}

              {generatedPlan.days.map((block) => (
                <Card key={block.day} className="p-5">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                    <h4 className="text-sm font-bold text-[#0A0A0A]">{block.day}</h4>
                    <span className="text-xs font-medium text-zinc-500">{block.focus}</span>
                  </div>
                  <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(block.exercises || []).map((ex, idx) => (
                      <li
                        key={`${ex.name}-${idx}`}
                        className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 space-y-1"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold text-[#0A0A0A]">{ex.name}</span>
                          {ex.setsReps && (
                            <span className="text-[11px] font-mono-num font-semibold text-[#CC0000] shrink-0">
                              {ex.setsReps}
                            </span>
                          )}
                        </div>
                        {ex.equipmentUsed && (
                          <p className="text-[11px] font-medium text-zinc-500">Equipment: {ex.equipmentUsed}</p>
                        )}
                        {ex.cue && <p className="text-[11px] text-zinc-500 leading-snug">{ex.cue}</p>}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}

              {generatedPlan.citations?.length > 0 && (
                <Card className="p-4 bg-zinc-50">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
                    Evidence-Based Literature Citations (RAG)
                  </p>
                  <ul className="space-y-1 text-xs text-zinc-600">
                    {generatedPlan.citations.map((c) => (
                      <li key={c.id}>
                        <span className="font-semibold text-[#0A0A0A]">[{c.id}]</span> {c.title} —{' '}
                        <span className="text-zinc-500">{c.source}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmModal
        open={!!confirmWorkoutId}
        onClose={() => setConfirmWorkoutId(null)}
        loading={deletingWorkout}
        onConfirm={async () => {
          if (!confirmWorkoutId || delLockRef.current) return;
          delLockRef.current = true;
          setDeletingWorkout(true);
          try {
            await deleteWorkout(confirmWorkoutId);
            setConfirmWorkoutId(null);
          } finally {
            delLockRef.current = false;
            setDeletingWorkout(false);
          }
        }}
        title="Delete Saved Workout"
        message="Permanently delete this saved workout program from your history?"
        confirmLabel="Delete Program"
      />
    </div>
  );
}

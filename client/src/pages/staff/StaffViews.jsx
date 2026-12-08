import { useRef, useState } from 'react';
import { Check, Eye, Plus, Search, Trash2, UserCheck, X } from 'lucide-react';
import { useStore } from '../../services/useStore';
import { getDaysRemaining, getTodayIsoDate } from '../../utils/dates';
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
import TrainerSchedulesMatrix from '../shared/TrainerSchedulesMatrix';
import { firstError, validateEmail, validatePersonName, validatePhone } from '../../utils/validators';

export default function StaffViews({ activeTab, setActiveTab }) {
  const { state, logWalkinPass, manualCheckin, verifyPayment, createMember, deleteMember } = useStore();

  const [attFilter, setAttFilter] = useState('ALL');
  const [walkinOpen, setWalkinOpen] = useState(false);
  const [walkinName, setWalkinName] = useState('');
  const [manualQuery, setManualQuery] = useState('');
  const [rosterQuery, setRosterQuery] = useState('');
  const [receiptPreview, setReceiptPreview] = useState(null);

  // Create Member modal state (Staff cannot edit personal info of existing members)
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberError, setMemberError] = useState('');
  const [walkinError, setWalkinError] = useState('');
  const [savingMember, setSavingMember] = useState(false);
  const [savingWalkin, setSavingWalkin] = useState(false);
  const [checkingInId, setCheckingInId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmReason, setConfirmReason] = useState('');
  const [confirmReasonErr, setConfirmReasonErr] = useState('');
  const walkinLockRef = useRef(false);
  const memberLockRef = useRef(false);
  const confirmLockRef = useRef(false);
  const checkinLockRef = useRef(false);

  const openConfirmAction = (action) => {
    setConfirmReason('');
    setConfirmReasonErr('');
    setConfirmAction(action);
  };

  const runConfirmAction = async () => {
    if (!confirmAction || confirmLockRef.current) return;
    if (confirmAction.type === 'verifyPayment' && confirmAction.decision === 'REJECTED') {
      const reason = confirmReason.trim();
      if (reason.length < 3) {
        setConfirmReasonErr('Please provide a reason for rejecting this payment (min. 3 characters).');
        return;
      }
    }
    confirmLockRef.current = true;
    setConfirming(true);
    try {
      if (confirmAction.type === 'verifyPayment') {
        const res = await verifyPayment(
          confirmAction.paymentId,
          confirmAction.decision,
          confirmAction.decision === 'REJECTED' ? confirmReason.trim() : ''
        );
        if (!res?.ok) {
          setConfirmReasonErr(res?.error || 'Action failed.');
          return;
        }
        if (receiptPreview?.id === confirmAction.paymentId) setReceiptPreview(null);
      } else if (confirmAction.type === 'archiveMember') {
        await deleteMember(confirmAction.memberId);
      }
      setConfirmAction(null);
      setConfirmReason('');
      setConfirmReasonErr('');
    } finally {
      confirmLockRef.current = false;
      setConfirming(false);
    }
  };

  const confirmModalEl = (
    <ConfirmModal
      open={!!confirmAction}
      onClose={() => {
        setConfirmAction(null);
        setConfirmReason('');
        setConfirmReasonErr('');
      }}
      onConfirm={runConfirmAction}
      loading={confirming}
      variant={confirmAction?.variant || 'danger'}
      title={confirmAction?.title}
      message={confirmAction?.message}
      confirmLabel={confirmAction?.confirmLabel}
      requireReason={confirmAction?.decision === 'REJECTED'}
      reasonLabel="Reason for Rejection"
      reasonPlaceholder="e.g. Receipt image is unreadable or reference number does not match..."
      reasonValue={confirmReason}
      onReasonChange={(v) => {
        setConfirmReason(v);
        if (confirmReasonErr) setConfirmReasonErr('');
      }}
      reasonError={confirmReasonErr}
    />
  );
  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    plan: 'Monthly',
    activateImmediately: false,
    paymentMethod: 'Cash',
  });

  const members = state.users.filter((u) => !u.isDeleted && u.role === 'MEMBER');
  const activeMembers = members.filter((m) => m.status === 'ACTIVE');
  const pendingPayments = state.payments.filter((p) => p.status === 'PENDING');
  const [todayStr] = useState(getTodayIsoDate);
  const todayCheckins = state.attendance.filter((a) => a.timestamp.startsWith(todayStr));

  // 1. FRONT DESK OVERVIEW
  if (activeTab === 'dashboard') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Front Desk Operations"
          subtitle="Monitor live facility check-ins, walk-in day passes, and pending payment receipts."
          action={
            <Button onClick={() => setWalkinOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Log Walk-in Pass</span>
            </Button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatTile label="Today's Check-ins" value={todayCheckins.length} hint="Self check-ins + walk-ins" />
          <StatTile label="Active Members" value={activeMembers.length} hint={`${members.length} total registered`} />
          <StatTile
            label="Pending Receipts"
            value={pendingPayments.length}
            hint="Awaiting staff verification"
            accent={pendingPayments.length > 0}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#0A0A0A]">Recent Facility Check-ins</h3>
              <button
                onClick={() => setActiveTab('attendance')}
                className="text-xs font-semibold text-[#CC0000] hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>
            <div className="divide-y divide-zinc-100">
              {state.attendance.slice(0, 6).map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-[#0A0A0A]">{a.name}</p>
                    <p className="text-xs text-zinc-500 font-mono-num">
                      {a.plan || 'Day Pass'} · {new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-zinc-600">{a.status}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#0A0A0A]">Pending Approvals</h3>
              <button
                onClick={() => setActiveTab('payments')}
                className="text-xs font-semibold text-[#CC0000] hover:underline cursor-pointer"
              >
                Queue
              </button>
            </div>
            {pendingPayments.length === 0 ? (
              <p className="text-sm text-zinc-500 py-6 text-center">All caught up.</p>
            ) : (
              <div className="space-y-3">
                {pendingPayments.slice(0, 4).map((p) => (
                  <div key={p.id} className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200 space-y-2">
                    <div className="flex items-center justify-between text-sm font-semibold">
                      <span className="text-[#0A0A0A]">{p.memberName}</span>
                      <span className="font-mono-num text-[#CC0000]">₱{Number(p.amount).toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-zinc-500 font-mono-num">{p.referenceNumber}</p>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() =>
                        openConfirmAction({
                          type: 'verifyPayment',
                          paymentId: p.id,
                          decision: 'VERIFIED',
                          variant: 'primary',
                          title: 'Verify & Activate Payment',
                          message: `Approve ${p.memberName}'s ${p.plan} payment (₱${Number(p.amount).toLocaleString()}, Ref: ${p.referenceNumber}) and activate their membership?`,
                          confirmLabel: 'Approve & Activate',
                        })
                      }
                    >
                      Verify & Activate
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <WalkinModal
          open={walkinOpen}
          onClose={() => {
            setWalkinOpen(false);
            setWalkinError('');
          }}
          walkinName={walkinName}
          setWalkinName={setWalkinName}
          walkinError={walkinError}
          saving={savingWalkin}
          fee={state.settings.dayPassFee}
          onSubmit={async () => {
            if (walkinLockRef.current) return;
            const err = validatePersonName(walkinName, 'Guest name');
            if (err) {
              setWalkinError(err);
              return;
            }
            walkinLockRef.current = true;
            setSavingWalkin(true);
            try {
              const res = await logWalkinPass(walkinName.trim());
              if (!res?.ok) {
                setWalkinError(res?.error || 'Failed to log walk-in pass.');
                return;
              }
              setWalkinError('');
              setWalkinName('');
              setWalkinOpen(false);
            } finally {
              walkinLockRef.current = false;
              setSavingWalkin(false);
            }
          }}
        />
        {confirmModalEl}
      </div>
    );
  }

  // 2. ATTENDANCE & WALK-INS
  if (activeTab === 'attendance') {
    const filteredAtt = state.attendance.filter((a) => attFilter === 'ALL' || a.type === attFilter);
    const manualMatches = manualQuery.trim()
      ? activeMembers.filter(
          (m) =>
            m.name.toLowerCase().includes(manualQuery.toLowerCase()) ||
            m.email.toLowerCase().includes(manualQuery.toLowerCase())
        )
      : [];

    return (
      <div className="space-y-6">
        <PageHeader
          title="Attendance & Walk-ins"
          subtitle="Verify member entry, log walk-in day passes, or assist members manually."
          action={
            <Button onClick={() => setWalkinOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Log Walk-in Pass</span>
            </Button>
          }
        />

        {/* Manual Assisted Check-in */}
        <Card className="p-5">
          <h3 className="text-sm font-bold text-[#0A0A0A]">Manual Assisted Check-in</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Fallback for active members who cannot use self check-in at the desk.
          </p>
          <div className="mt-3 relative max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
            <input
              type="text"
              value={manualQuery}
              onChange={(e) => setManualQuery(e.target.value)}
              placeholder="Search active member by name or email..."
              className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
          {manualMatches.length > 0 && (
            <div className="mt-3 divide-y divide-zinc-100 border border-zinc-200 rounded-lg max-w-md bg-zinc-50">
              {manualMatches.slice(0, 5).map((m) => (
                <div key={m.id} className="px-3.5 py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-[#0A0A0A]">{m.name}</p>
                    <p className="text-xs text-zinc-500">{m.plan} · {getDaysRemaining(m.membershipEnd)}d left</p>
                  </div>
                  <Button
                    size="sm"
                    disabled={checkingInId === m.id}
                    onClick={async () => {
                      if (checkinLockRef.current) return;
                      checkinLockRef.current = true;
                      setCheckingInId(m.id);
                      try {
                        const res = await manualCheckin(m);
                        if (res?.ok) setManualQuery('');
                      } finally {
                        checkinLockRef.current = false;
                        setCheckingInId(null);
                      }
                    }}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>{checkingInId === m.id ? 'Checking In...' : 'Check In'}</span>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Attendance Feed */}
        <Card className="overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-[#0A0A0A]">Attendance Log</h3>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'SELF_CHECKIN', label: 'Self Check-in' },
                { id: 'WALK_IN', label: 'Walk-in Pass' },
                { id: 'STAFF_MANUAL', label: 'Staff Assisted' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setAttFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    attFilter === f.id ? 'bg-[#0A0A0A] text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Pass / Plan</th>
                  <th className="px-6 py-3">Method</th>
                  <th className="px-6 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredAtt.map((a) => (
                  <tr key={a.id}>
                    <td className="px-6 py-3.5 font-semibold text-[#0A0A0A]">{a.name}</td>
                    <td className="px-6 py-3.5 text-zinc-600">{a.plan || 'Day Pass'}</td>
                    <td className="px-6 py-3.5 text-xs font-medium text-zinc-700">{a.status}</td>
                    <td className="px-6 py-3.5 font-mono-num text-xs text-zinc-500">
                      {new Date(a.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <WalkinModal
          open={walkinOpen}
          onClose={() => {
            setWalkinOpen(false);
            setWalkinError('');
          }}
          walkinName={walkinName}
          setWalkinName={setWalkinName}
          walkinError={walkinError}
          saving={savingWalkin}
          fee={state.settings.dayPassFee}
          onSubmit={async () => {
            if (walkinLockRef.current) return;
            const err = validatePersonName(walkinName, 'Guest name');
            if (err) {
              setWalkinError(err);
              return;
            }
            walkinLockRef.current = true;
            setSavingWalkin(true);
            try {
              const res = await logWalkinPass(walkinName.trim());
              if (!res?.ok) {
                setWalkinError(res?.error || 'Failed to log walk-in pass.');
                return;
              }
              setWalkinError('');
              setWalkinName('');
              setWalkinOpen(false);
            } finally {
              walkinLockRef.current = false;
              setSavingWalkin(false);
            }
          }}
        />
      </div>
    );
  }

  // 3. VERIFY PAYMENTS
  if (activeTab === 'payments') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Verify Payments"
          subtitle="Review GCash/Maya receipts to activate member subscriptions."
        />

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3">Member</th>
                  <th className="px-6 py-3">Plan & Amount</th>
                  <th className="px-6 py-3">Reference</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {state.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-[#0A0A0A]">{p.memberName}</p>
                      <p className="text-xs text-zinc-500 font-mono-num">{p.dateSubmitted}</p>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-[#0A0A0A]">{p.plan}</p>
                      <p className="text-xs font-mono-num text-zinc-600">₱{Number(p.amount).toLocaleString()}</p>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-zinc-600">
                      <span className="font-medium">{p.method}</span> ·{' '}
                      <span className="font-mono-num">{p.referenceNumber}</span>
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={p.status} />
                      {p.status === 'REJECTED' && p.rejectionReason && (
                        <p className="mt-1 text-xs text-[#CC0000] max-w-xs">{p.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {p.receiptUrl && (
                          <Button size="sm" variant="secondary" onClick={() => setReceiptPreview(p)}>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </Button>
                        )}
                        {p.status === 'PENDING' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() =>
                                openConfirmAction({
                                  type: 'verifyPayment',
                                  paymentId: p.id,
                                  decision: 'VERIFIED',
                                  variant: 'primary',
                                  title: 'Approve Payment',
                                  message: `Approve ${p.memberName}'s ${p.plan} payment (₱${Number(p.amount).toLocaleString()}, Ref: ${p.referenceNumber}) and activate membership?`,
                                  confirmLabel: 'Approve & Activate',
                                })
                              }
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() =>
                                openConfirmAction({
                                  type: 'verifyPayment',
                                  paymentId: p.id,
                                  decision: 'REJECTED',
                                  variant: 'danger',
                                  title: 'Reject Payment',
                                  message: `Reject ${p.memberName}'s payment submission (Ref: ${p.referenceNumber})? The member will be notified with your reason.`,
                                  confirmLabel: 'Reject Payment',
                                })
                              }
                              aria-label="Reject payment"
                            >
                              <X className="w-3.5 h-3.5" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Modal
          open={!!receiptPreview}
          onClose={() => setReceiptPreview(null)}
          title={`Receipt — ${receiptPreview?.memberName}`}
          subtitle={`${receiptPreview?.method} · ${receiptPreview?.referenceNumber}`}
        >
          {receiptPreview && (
            <div className="space-y-4">
              <img
                src={receiptPreview.receiptUrl}
                alt="Payment receipt"
                className="w-full max-h-96 object-contain rounded-lg border border-zinc-200 bg-zinc-50"
              />
              {receiptPreview.status === 'PENDING' && (
                <div className="flex justify-end gap-2">
                  <Button
                    variant="danger"
                    onClick={() =>
                      openConfirmAction({
                        type: 'verifyPayment',
                        paymentId: receiptPreview.id,
                        decision: 'REJECTED',
                        variant: 'danger',
                        title: 'Reject Payment',
                        message: `Reject ${receiptPreview.memberName}'s payment submission (Ref: ${receiptPreview.referenceNumber})?`,
                        confirmLabel: 'Reject Payment',
                      })
                    }
                  >
                    Reject
                  </Button>
                  <Button
                    onClick={() =>
                      openConfirmAction({
                        type: 'verifyPayment',
                        paymentId: receiptPreview.id,
                        decision: 'VERIFIED',
                        variant: 'primary',
                        title: 'Approve Payment',
                        message: `Approve ${receiptPreview.memberName}'s ${receiptPreview.plan} payment (₱${Number(receiptPreview.amount).toLocaleString()}) and activate membership?`,
                        confirmLabel: 'Approve & Activate',
                      })
                    }
                  >
                    Approve & Activate
                  </Button>
                </div>
              )}
            </div>
          )}
        </Modal>
        {confirmModalEl}
      </div>
    );
  }

  // 3.5 TRAINER SCHEDULES
  if (activeTab === 'schedules') {
    return <TrainerSchedulesMatrix />;
  }

  // 4. MEMBER ROSTER (STAFF VIEW)
  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(rosterQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(rosterQuery.toLowerCase())
  );

  const openCreateMember = () => {
    setMemberError('');
    setMemberForm({
      name: '',
      email: '',
      phone: '',
      address: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      plan: 'Monthly',
      activateImmediately: false,
      paymentMethod: 'Cash',
    });
    setMemberModalOpen(true);
  };

  const handleMemberSave = async (e) => {
    e.preventDefault();
    if (memberLockRef.current) return;
    setMemberError('');
    const err = firstError(
      validatePersonName(memberForm.name, 'Full name'),
      validatePhone(memberForm.phone, 'Phone number', { required: false }),
      validateEmail(memberForm.email),
      validatePersonName(memberForm.emergencyContactName, 'Emergency contact name', { required: false }),
      validatePhone(memberForm.emergencyContactPhone, 'Emergency contact phone', { required: false })
    );
    if (err) {
      setMemberError(err);
      return;
    }

    memberLockRef.current = true;
    setSavingMember(true);
    try {
      const res = await createMember(memberForm);
      if (res?.ok) {
        setMemberModalOpen(false);
      } else {
        setMemberError(res?.error || 'Failed to create member.');
      }
    } finally {
      memberLockRef.current = false;
      setSavingMember(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Member Roster"
        subtitle="Create new member accounts and monitor subscription status. Only System Admin or the member can edit personal details."
        action={
          <Button onClick={openCreateMember}>
            <Plus className="w-4 h-4" />
            <span>Create Member</span>
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
            <input
              type="text"
              value={rosterQuery}
              onChange={(e) => setRosterQuery(e.target.value)}
              placeholder="Search members..."
              className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-6 py-3">Member</th>
                <th className="px-6 py-3">Phone</th>
                <th className="px-6 py-3">Plan</th>
                <th className="px-6 py-3">Expiry</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredMembers.map((m) => (
                <tr key={m.id}>
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-[#0A0A0A]">{m.name}</p>
                    <p className="text-xs text-zinc-500">{m.email}</p>
                  </td>
                  <td className="px-6 py-3.5 font-mono-num text-xs text-zinc-600">{m.phone || '—'}</td>
                  <td className="px-6 py-3.5 font-medium">{m.plan || 'Monthly'}</td>
                  <td className="px-6 py-3.5 font-mono-num text-xs text-zinc-600">{m.membershipEnd || '—'}</td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={m.status} />
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      onClick={() =>
                        openConfirmAction({
                          type: 'archiveMember',
                          memberId: m.id,
                          variant: 'danger',
                          title: 'Archive Member',
                          message: `Archive ${m.name} (${m.email})? They will be removed from the active roster and blocked from signing in, while preserving payment and attendance history.`,
                          confirmLabel: 'Archive Member',
                        })
                      }
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-[#CC0000] hover:bg-red-50 transition cursor-pointer"
                      aria-label="Archive member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        title="Create Member Account"
        subtitle="Generates a temporary password and sends login credentials via email."
      >
        <form onSubmit={handleMemberSave} noValidate className="space-y-3.5">
          {memberError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
              {memberError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Full Name"
              id="m-name"
              required
              value={memberForm.name}
              onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
            />
            <InputField
              label="Phone"
              id="m-phone"
              value={memberForm.phone}
              onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
            />
          </div>
          <InputField
            label="Email Address"
            id="m-email"
            type="email"
            required
            value={memberForm.email}
            onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
          />
          <InputField
            label="Home Address"
            id="m-addr"
            value={memberForm.address}
            onChange={(e) => setMemberForm({ ...memberForm, address: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Emergency Contact"
              id="m-ec-name"
              value={memberForm.emergencyContactName}
              onChange={(e) => setMemberForm({ ...memberForm, emergencyContactName: e.target.value })}
            />
            <InputField
              label="Emergency Phone"
              id="m-ec-phone"
              value={memberForm.emergencyContactPhone}
              onChange={(e) => setMemberForm({ ...memberForm, emergencyContactPhone: e.target.value })}
            />
          </div>
          <SelectField
            label="Plan"
            id="m-plan"
            value={memberForm.plan}
            onChange={(e) => setMemberForm({ ...memberForm, plan: e.target.value })}
          >
            <option value="Monthly">Monthly — ₱{state.settings.monthlyFee.toLocaleString()}</option>
            <option value="Quarterly">Quarterly — ₱{(state.settings.quarterlyFee ?? 4000).toLocaleString()}</option>
            <option value="Yearly">Yearly — ₱{state.settings.yearlyFee.toLocaleString()}</option>
          </SelectField>
          <div className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                id="m-activate-now"
                type="checkbox"
                checked={Boolean(memberForm.activateImmediately)}
                onChange={(e) => setMemberForm({ ...memberForm, activateImmediately: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-zinc-300 accent-[#0A0A0A]"
              />
              <span className="text-xs leading-snug">
                <span className="font-semibold text-[#0A0A0A] block">Activate membership immediately (Paid in person)</span>
                <span className="text-zinc-500">Sets status to ACTIVE and logs a verified payment in the revenue ledger.</span>
              </span>
            </label>
            {memberForm.activateImmediately && (
              <SelectField
                label="In-Person Payment Method"
                id="m-pay-method"
                value={memberForm.paymentMethod}
                onChange={(e) => setMemberForm({ ...memberForm, paymentMethod: e.target.value })}
              >
                <option value="Cash">Cash</option>
                <option value="GCash">GCash</option>
                <option value="Maya">Maya</option>
              </SelectField>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setMemberModalOpen(false)} disabled={savingMember}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingMember}>
              {savingMember ? 'Creating...' : 'Create Account'}
            </Button>
          </div>
        </form>
      </Modal>
      {confirmModalEl}
    </div>
  );
}

function WalkinModal({ open, onClose, walkinName, setWalkinName, walkinError, saving = false, fee, onSubmit }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log Walk-in Day Pass"
      subtitle={`Collect ₱${Number(fee).toLocaleString()} day-pass fee and record entry.`}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-4"
      >
        {walkinError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
            {walkinError}
          </div>
        )}
        <InputField
          label="Guest Full Name"
          id="walkin-name"
          required
          value={walkinName}
          onChange={(e) => setWalkinName(e.target.value)}
          placeholder="e.g. Marco Villanueva"
        />
        <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
          <span className="font-medium text-zinc-600">Day Pass Fee</span>
          <span className="font-mono-num font-bold text-sm text-[#0A0A0A]">₱{Number(fee).toLocaleString()}</span>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Logging...' : 'Confirm & Log Entry'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

import { useRef, useState } from 'react';
import { Pencil, Plus, RotateCcw, Search, Trash2, UserPlus } from 'lucide-react';
import { useStore } from '../../services/useStore';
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
import StaffViews from '../staff/StaffViews';
import OwnerViews from '../owner/OwnerViews';
import TrainerSchedulesMatrix from '../shared/TrainerSchedulesMatrix';
import {
  firstError,
  validateEmail,
  validateNonEmptyText,
  validateNumberRange,
  validateOptionalUrl,
  validatePassword,
  validatePersonName,
  validatePhone,
} from '../../utils/validators';

export default function AdminViews({ activeTab, setActiveTab }) {
  const {
    state,
    currentUser,
    assignTrainerToMember,
    unassignTrainer,
    createMember,
    updateMember,
    deleteMember,
    restoreMember,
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
  } = useStore();

  // Member CRUD modal
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [memberError, setMemberError] = useState('');
  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    plan: 'Monthly',
    newPassword: '',
    activateImmediately: false,
    paymentMethod: 'Cash',
  });

  // Member + Assign Trainer modal
  const [memberQuery, setMemberQuery] = useState('');
  const [assignTarget, setAssignTarget] = useState(null);
  const [selectedTrainerId, setSelectedTrainerId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Personnel modal
  const [persOpen, setPersOpen] = useState(false);
  const [editingPers, setEditingPers] = useState(null);
  const [persError, setPersError] = useState('');
  const [persForm, setPersForm] = useState({
    name: '',
    email: '',
    role: 'STAFF',
    phone: '',
    specialty: '',
    contactLink: '',
  });

  // Equipment state
  const [eqCategory, setEqCategory] = useState('All');
  const [eqOpen, setEqOpen] = useState(false);
  const [editingEq, setEditingEq] = useState(null);
  const [eqError, setEqError] = useState('');
  const [eqForm, setEqForm] = useState({
    name: '',
    category: 'Cardio',
    quantity: 1,
    status: 'Operational',
    notes: '',
  });
  const [savingMember, setSavingMember] = useState(false);
  const [savingPers, setSavingPers] = useState(false);
  const [savingEq, setSavingEq] = useState(false);
  const [showArchivedMembers, setShowArchivedMembers] = useState(false);
  const [showArchivedPersonnel, setShowArchivedPersonnel] = useState(false);
  const [showArchivedEquipment, setShowArchivedEquipment] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const actionLockRef = useRef(false);

  const members = state.users.filter((u) => !u.isDeleted && u.role === 'MEMBER');
  const archivedMembers = state.users.filter((u) => u.isDeleted && u.role === 'MEMBER');
  const trainers = state.users.filter((u) => !u.isDeleted && u.role === 'TRAINER' && u.status === 'ACTIVE');
  const personnel = state.users.filter((u) => !u.isDeleted && u.role !== 'MEMBER');
  const archivedPersonnel = state.users.filter((u) => u.isDeleted && u.role !== 'MEMBER');
  const activeEquipment = state.equipment.filter((e) => !e.isDeleted);
  const archivedEquipment = state.equipment.filter((e) => e.isDeleted);
  const eqAlerts = activeEquipment.filter((e) => e.status !== 'Operational');

  const runConfirmAction = async () => {
    if (!confirmAction || actionLockRef.current) return;
    actionLockRef.current = true;
    setConfirming(true);
    try {
      if (confirmAction.type === 'archiveMember') await deleteMember(confirmAction.id);
      else if (confirmAction.type === 'unassignTrainer') await unassignTrainer(confirmAction.id);
      else if (confirmAction.type === 'togglePersonnel') await toggleUserStatus(confirmAction.id);
      else if (confirmAction.type === 'archivePersonnel') await deletePersonnel(confirmAction.id);
      else if (confirmAction.type === 'archiveEquipment') await deleteEquipment(confirmAction.id);
      setConfirmAction(null);
    } finally {
      actionLockRef.current = false;
      setConfirming(false);
    }
  };

  const confirmModalEl = (
    <ConfirmModal
      open={!!confirmAction}
      onClose={() => setConfirmAction(null)}
      onConfirm={runConfirmAction}
      loading={confirming}
      variant={confirmAction?.variant || 'danger'}
      title={confirmAction?.title}
      message={confirmAction?.message}
      confirmLabel={confirmAction?.confirmLabel}
    />
  );

  // Helper: get current active coach for a member
  const getMemberCoach = (memberId) =>
    state.enrollments.find((e) => !e.isDeleted && e.memberId === memberId && e.status === 'ACCEPTED');

  // Helper: count active clients per trainer
  const getTrainerClientCount = (trainerId) =>
    state.enrollments.filter((e) => !e.isDeleted && e.trainerId === trainerId && e.status === 'ACCEPTED').length;

  // Operational & Analytics delegations (matching original Admin super-access)
  if (activeTab === 'attendance' || activeTab === 'payments') {
    return <StaffViews activeTab={activeTab} setActiveTab={setActiveTab} />;
  }
  if (activeTab === 'schedules') {
    return <TrainerSchedulesMatrix />;
  }
  if (activeTab === 'analytics') {
    return <OwnerViews activeTab="analytics" />;
  }

  // 1. OVERVIEW
  if (activeTab === 'dashboard') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="System Administration"
          subtitle="Manage member trainer assignments, personnel accounts, equipment inventory, and pricing."
          action={
            <Button onClick={() => setActiveTab('members')}>
              <UserPlus className="w-4 h-4" />
              <span>Assign Trainers</span>
            </Button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatTile label="Registered Members" value={members.length} hint={`${members.filter((m) => m.status === 'ACTIVE').length} active`} />
          <StatTile label="Active Coaches" value={trainers.length} hint="Available for assignment" />
          <StatTile
            label="Equipment Alerts"
            value={eqAlerts.length}
            hint="Maintenance or out of order"
            accent={eqAlerts.length > 0}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#0A0A0A]">Recent Member-Coach Pairings</h3>
              <button
                onClick={() => setActiveTab('members')}
                className="text-xs font-semibold text-[#CC0000] hover:underline cursor-pointer"
              >
                Manage All
              </button>
            </div>
            <div className="divide-y divide-zinc-100">
              {state.enrollments
                .filter((e) => e.status === 'ACCEPTED')
                .slice(0, 5)
                .map((e) => (
                  <div key={e.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[#0A0A0A]">
                        {e.memberName} → {e.trainerName}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {e.assignedBy === 'ADMIN' ? 'Assigned by Admin' : 'Member Request'}
                      </p>
                    </div>
                    <StatusBadge status="ACTIVE" />
                  </div>
                ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#0A0A0A]">Equipment Attention Needed</h3>
              <button
                onClick={() => setActiveTab('equipment')}
                className="text-xs font-semibold text-[#CC0000] hover:underline cursor-pointer"
              >
                Inventory
              </button>
            </div>
            {eqAlerts.length === 0 ? (
              <p className="text-sm text-zinc-500 py-6 text-center">All equipment operational.</p>
            ) : (
              <div className="space-y-3">
                {eqAlerts.map((eq) => (
                  <div key={eq.id} className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#0A0A0A]">{eq.name}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">{eq.notes}</p>
                    </div>
                    <StatusBadge status={eq.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  // 2. MEMBERS & ADMIN ASSIGN TRAINER (PANELIST REVISION)
  if (activeTab === 'members') {
    const memberSource = showArchivedMembers ? archivedMembers : members;
    const filtered = memberSource.filter(
      (m) =>
        m.name.toLowerCase().includes(memberQuery.toLowerCase()) ||
        m.email.toLowerCase().includes(memberQuery.toLowerCase())
    );

    const openAssignModal = (member) => {
      const existing = getMemberCoach(member.id);
      setAssignTarget(member);
      setSelectedTrainerId(existing?.trainerId || trainers[0]?.id || '');
      setAssignNotes(existing?.notes || 'Assigned by System Admin');
    };

    const handleAssignSubmit = async (e) => {
      e.preventDefault();
      if (!assignTarget || !selectedTrainerId || actionLockRef.current) return;
      actionLockRef.current = true;
      setAssigning(true);
      try {
        const res = await assignTrainerToMember(assignTarget.id, selectedTrainerId, assignNotes);
        if (res?.ok) setAssignTarget(null);
      } finally {
        actionLockRef.current = false;
        setAssigning(false);
      }
    };

    const openCreateMember = () => {
      setEditingMember(null);
      setMemberError('');
      setMemberForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        plan: 'Monthly',
        newPassword: '',
        activateImmediately: false,
        paymentMethod: 'Cash',
      });
      setMemberModalOpen(true);
    };

    const openEditMember = (m) => {
      setEditingMember(m);
      setMemberError('');
      setMemberForm({
        name: m.name || '',
        email: m.email || '',
        phone: m.phone || '',
        address: m.address || '',
        emergencyContactName: m.emergencyContactName || '',
        emergencyContactPhone: m.emergencyContactPhone || '',
        plan: m.plan || 'Monthly',
        newPassword: '',
        activateImmediately: false,
        paymentMethod: 'Cash',
      });
      setMemberModalOpen(true);
    };

    const handleMemberSave = async (e) => {
      e.preventDefault();
      if (actionLockRef.current) return;
      setMemberError('');
      const hasNewPw = Boolean(editingMember && memberForm.newPassword?.length > 0);
      const err = firstError(
        !editingMember ? validatePersonName(memberForm.name, 'Full name') : null,
        validateEmail(memberForm.email),
        validatePhone(memberForm.phone, 'Phone number', { required: false }),
        validatePersonName(memberForm.emergencyContactName, 'Emergency contact name', { required: false }),
        validatePhone(memberForm.emergencyContactPhone, 'Emergency contact phone', { required: false }),
        hasNewPw ? validatePassword(memberForm.newPassword, 'New password') : null
      );
      if (err) {
        setMemberError(err);
        return;
      }
      actionLockRef.current = true;
      setSavingMember(true);
      try {
        const { newPassword, name, activateImmediately, paymentMethod, ...rest } = memberForm;
        const payload = editingMember
          ? { ...rest, ...(hasNewPw ? { newPassword } : {}) }
          : { ...rest, name, activateImmediately, paymentMethod };
        const res = editingMember
          ? await updateMember(editingMember.id, payload)
          : await createMember(payload);
        if (res?.ok) setMemberModalOpen(false);
        else setMemberError(res?.error || 'Failed to save member.');
      } finally {
        actionLockRef.current = false;
        setSavingMember(false);
      }
    };

    return (
      <div className="space-y-6">
        <PageHeader
          title="Members & Trainer Assignments"
          subtitle="Manage member accounts and assign or reassign a trainer/instructor to any active member."
          action={
            <Button onClick={openCreateMember}>
              <Plus className="w-4 h-4" />
              <span>Create Member</span>
            </Button>
          }
        />

        <Card className="overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-3">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
              <input
                type="text"
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
                placeholder="Search members..."
                className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowArchivedMembers(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  !showArchivedMembers ? 'bg-[#0A0A0A] text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                Active ({members.length})
              </button>
              <button
                type="button"
                onClick={() => setShowArchivedMembers(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  showArchivedMembers ? 'bg-[#0A0A0A] text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                Archived ({archivedMembers.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3">Member</th>
                  <th className="px-6 py-3">Plan & Status</th>
                  <th className="px-6 py-3">Expiry</th>
                  <th className="px-6 py-3">Assigned Trainer</th>
                  <th className="px-6 py-3 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                      {showArchivedMembers ? 'No archived members.' : 'No matching members found.'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((m) => {
                    const coach = getMemberCoach(m.id);
                    return (
                      <tr key={m.id}>
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-[#0A0A0A]">{m.name}</p>
                          <p className="text-xs text-zinc-500">{m.email}</p>
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-zinc-700">{m.plan || 'Monthly'}</span>
                            <StatusBadge status={m.isDeleted ? 'ARCHIVED' : m.status} />
                          </div>
                        </td>
                        <td className="px-6 py-3.5 font-mono-num text-xs text-zinc-600">
                          {m.membershipEnd || '—'}
                        </td>
                        <td className="px-6 py-3.5">
                          {coach ? (
                            <div>
                              <p className="font-semibold text-[#0A0A0A]">{coach.trainerName}</p>
                              <p className="text-xs text-zinc-500">
                                {coach.assignedBy === 'ADMIN' ? 'Admin Assigned' : 'Member Requested'}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-zinc-400">Unassigned</span>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          {showArchivedMembers ? (
                            <Button size="sm" variant="secondary" onClick={() => restoreMember(m.id)}>
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Restore</span>
                            </Button>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              <Button
                                size="sm"
                                variant={coach ? 'secondary' : 'primary'}
                                disabled={m.status !== 'ACTIVE'}
                                onClick={() => openAssignModal(m)}
                                title={m.status !== 'ACTIVE' ? 'Member must be ACTIVE first' : ''}
                              >
                                {coach ? 'Reassign Trainer' : 'Assign Trainer'}
                              </Button>
                              {coach && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    setConfirmAction({
                                      type: 'unassignTrainer',
                                      id: m.id,
                                      variant: 'danger',
                                      title: 'Unassign Trainer',
                                      message: `Remove ${coach.trainerName} from ${m.name}? The assignment will be archived.`,
                                      confirmLabel: 'Unassign',
                                    })
                                  }
                                  title="Remove trainer assignment"
                                >
                                  Unassign
                                </Button>
                              )}
                              <button
                                onClick={() => openEditMember(m)}
                                className="p-1.5 rounded-lg text-zinc-500 hover:text-[#0A0A0A] hover:bg-zinc-100 transition cursor-pointer"
                                aria-label="Edit member"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() =>
                                  setConfirmAction({
                                    type: 'archiveMember',
                                    id: m.id,
                                    variant: 'danger',
                                    title: 'Archive Member',
                                    message: `Archive ${m.name} (${m.email})? They will be hidden from the active roster while keeping payment and attendance history intact.`,
                                    confirmLabel: 'Archive Member',
                                  })
                                }
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-[#CC0000] hover:bg-red-50 transition cursor-pointer"
                                aria-label="Archive member"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Modal
          open={memberModalOpen}
          onClose={() => setMemberModalOpen(false)}
          title={editingMember ? `Edit Member — ${editingMember.name}` : 'Create Member Account'}
        >
          <form onSubmit={handleMemberSave} noValidate className="space-y-3.5">
            {memberError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
                {memberError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField
                label={editingMember ? 'Full Name (Locked)' : 'Full Name'}
                id="am-name"
                required={!editingMember}
                disabled={!!editingMember}
                value={memberForm.name}
                onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
              />
              <InputField
                label="Phone"
                id="am-phone"
                value={memberForm.phone}
                onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
              />
            </div>
            <InputField
              label="Email Address"
              id="am-email"
              type="email"
              required
              value={memberForm.email}
              onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
            />
            <InputField
              label="Home Address"
              id="am-addr"
              value={memberForm.address}
              onChange={(e) => setMemberForm({ ...memberForm, address: e.target.value })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField
                label="Emergency Contact"
                id="am-ec-name"
                value={memberForm.emergencyContactName}
                onChange={(e) => setMemberForm({ ...memberForm, emergencyContactName: e.target.value })}
              />
              <InputField
                label="Emergency Phone"
                id="am-ec-phone"
                value={memberForm.emergencyContactPhone}
                onChange={(e) => setMemberForm({ ...memberForm, emergencyContactPhone: e.target.value })}
              />
            </div>
            <SelectField
              label="Plan"
              id="am-plan"
              value={memberForm.plan}
              onChange={(e) => setMemberForm({ ...memberForm, plan: e.target.value })}
            >
              <option value="Monthly">Monthly — ₱{state.settings.monthlyFee.toLocaleString()}</option>
              <option value="Quarterly">Quarterly — ₱{(state.settings.quarterlyFee ?? 4000).toLocaleString()}</option>
              <option value="Yearly">Yearly — ₱{state.settings.yearlyFee.toLocaleString()}</option>
            </SelectField>
            {!editingMember && (
              <div className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200 space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    id="am-activate-now"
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
                    id="am-pay-method"
                    value={memberForm.paymentMethod}
                    onChange={(e) => setMemberForm({ ...memberForm, paymentMethod: e.target.value })}
                  >
                    <option value="Cash">Cash</option>
                    <option value="GCash">GCash</option>
                    <option value="Maya">Maya</option>
                  </SelectField>
                )}
              </div>
            )}
            {editingMember && (
              <div>
                <InputField
                  label="Reset Password (optional)"
                  id="am-password"
                  type="password"
                  value={memberForm.newPassword}
                  onChange={(e) => setMemberForm({ ...memberForm, newPassword: e.target.value })}
                  placeholder="Leave blank to keep current password"
                />
                <p className="mt-1 text-[11px] text-zinc-500">
                  If setting a new password: min. 8 chars, 1 uppercase letter, and 1 special character.
                </p>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setMemberModalOpen(false)} disabled={savingMember}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingMember}>
                {savingMember ? 'Saving...' : editingMember ? 'Save Changes' : 'Create Account'}
              </Button>
            </div>
          </form>
        </Modal>

        <Modal
          open={!!assignTarget}
          onClose={() => setAssignTarget(null)}
          title={`Assign Trainer — ${assignTarget?.name}`}
          subtitle="Creates an active coaching pairing immediately for both member and trainer."
        >
          <form onSubmit={handleAssignSubmit} className="space-y-4">
            <SelectField
              label="Select Trainer / Instructor"
              id="assign-trainer"
              value={selectedTrainerId}
              onChange={(e) => setSelectedTrainerId(e.target.value)}
            >
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.specialty || 'Coaching'} ({getTrainerClientCount(t.id)} active clients)
                </option>
              ))}
            </SelectField>
            <InputField
              label="Assignment Notes"
              id="assign-notes"
              value={assignNotes}
              onChange={(e) => setAssignNotes(e.target.value)}
              placeholder="e.g. Beginner strength orientation"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setAssignTarget(null)} disabled={assigning}>
                Cancel
              </Button>
              <Button type="submit" disabled={assigning}>
                {assigning ? 'Assigning...' : 'Confirm Assignment'}
              </Button>
            </div>
          </form>
        </Modal>
        {confirmModalEl}
      </div>
    );
  }

  // 3. PERSONNEL ACCOUNTS
  if (activeTab === 'personnel') {
    const openCreatePers = () => {
      setEditingPers(null);
      setPersError('');
      setPersForm({ name: '', email: '', role: 'STAFF', phone: '', specialty: '', contactLink: '' });
      setPersOpen(true);
    };

    const openEditPers = (u) => {
      setEditingPers(u);
      setPersError('');
      setPersForm({
        name: u.name || '',
        email: u.email || '',
        role: u.role || 'STAFF',
        phone: u.phone || '',
        specialty: u.specialty || '',
        contactLink: u.contactLink || '',
      });
      setPersOpen(true);
    };

    const handleSavePers = async (e) => {
      e.preventDefault();
      setPersError('');
      const err = firstError(
        validatePersonName(persForm.name, 'Full name'),
        !editingPers ? validateEmail(persForm.email) : null,
        validatePhone(persForm.phone, 'Phone number', { required: false }),
        persForm.role === 'TRAINER' ? validateOptionalUrl(persForm.contactLink, 'Contact link') : null
      );
      if (err) {
        setPersError(err);
        return;
      }
      setSavingPers(true);
      try {
        if (editingPers) {
          const res = await updatePersonnel(editingPers.id, persForm);
          if (res?.ok) setPersOpen(false);
          else setPersError(res?.error || 'Failed to update personnel account.');
        } else {
          const res = await createPersonnel(persForm);
          if (res?.ok) {
            setPersOpen(false);
            setPersForm({ name: '', email: '', role: 'STAFF', phone: '', specialty: '', contactLink: '' });
          } else {
            setPersError(res?.error || 'Failed to create personnel account.');
          }
        }
      } finally {
        setSavingPers(false);
      }
    };

    const personnelSource = showArchivedPersonnel ? archivedPersonnel : personnel;

    return (
      <div className="space-y-6">
        <PageHeader
          title="Personnel Accounts"
          subtitle="Create, edit, activate, or archive Staff, Trainer, Owner, and Admin accounts."
          action={
            <Button onClick={openCreatePers}>
              <Plus className="w-4 h-4" />
              <span>Add Personnel</span>
            </Button>
          }
        />

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowArchivedPersonnel(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              !showArchivedPersonnel ? 'bg-[#0A0A0A] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            Active ({personnel.length})
          </button>
          <button
            type="button"
            onClick={() => setShowArchivedPersonnel(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              showArchivedPersonnel ? 'bg-[#0A0A0A] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            Archived ({archivedPersonnel.length})
          </button>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Phone / Specialty</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {personnelSource.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                      {showArchivedPersonnel ? 'No archived personnel accounts.' : 'No personnel accounts found.'}
                    </td>
                  </tr>
                ) : (
                  personnelSource.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    return (
                      <tr key={u.id}>
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-[#0A0A0A]">{u.name}</p>
                          <p className="text-xs text-zinc-500">{u.email}</p>
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-xs text-zinc-700">{u.role}</td>
                        <td className="px-6 py-3.5 text-xs text-zinc-600">
                          <span className="font-mono-num">{u.phone || '—'}</span>
                          {u.specialty && <span className="block text-zinc-400">{u.specialty}</span>}
                        </td>
                        <td className="px-6 py-3.5">
                          <StatusBadge status={u.isDeleted ? 'ARCHIVED' : u.status} />
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          {showArchivedPersonnel ? (
                            <Button size="sm" variant="secondary" onClick={() => restorePersonnel(u.id)}>
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Restore</span>
                            </Button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              {isSelf ? (
                                <span className="px-2 py-1 text-[11px] font-semibold rounded bg-zinc-100 text-zinc-500">
                                  Current Session
                                </span>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() =>
                                    setConfirmAction({
                                      type: 'togglePersonnel',
                                      id: u.id,
                                      variant: u.status === 'ACTIVE' ? 'danger' : 'primary',
                                      title: u.status === 'ACTIVE' ? 'Deactivate Account' : 'Activate Account',
                                      message:
                                        u.status === 'ACTIVE'
                                          ? `Deactivate ${u.name} (${u.role})? They will be blocked from signing in until reactivated.`
                                          : `Reactivate ${u.name} (${u.role}) so they can sign in again?`,
                                      confirmLabel: u.status === 'ACTIVE' ? 'Deactivate' : 'Activate',
                                    })
                                  }
                                >
                                  {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                                </Button>
                              )}
                              <button
                                onClick={() => openEditPers(u)}
                                className="p-1.5 rounded-lg text-zinc-500 hover:text-[#0A0A0A] hover:bg-zinc-100 transition cursor-pointer"
                                aria-label="Edit personnel"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              {!isSelf && (
                                <button
                                  onClick={() =>
                                    setConfirmAction({
                                      type: 'archivePersonnel',
                                      id: u.id,
                                      variant: 'danger',
                                      title: 'Archive Personnel Account',
                                      message: `Archive ${u.name} (${u.role})? They will lose access immediately while preserving audit history.`,
                                      confirmLabel: 'Archive Account',
                                    })
                                  }
                                  className="p-1.5 rounded-lg text-zinc-400 hover:text-[#CC0000] hover:bg-red-50 transition cursor-pointer"
                                  aria-label="Archive personnel"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Modal
          open={persOpen}
          onClose={() => setPersOpen(false)}
          title={editingPers ? `Edit Personnel — ${editingPers.name}` : 'Create Personnel Account'}
        >
          <form onSubmit={handleSavePers} className="space-y-4">
            {persError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
                {persError}
              </div>
            )}
            <InputField
              label="Full Name"
              id="p-name"
              required
              value={persForm.name}
              onChange={(e) => setPersForm({ ...persForm, name: e.target.value })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField
                label="Email"
                id="p-email"
                type="email"
                required
                value={persForm.email}
                onChange={(e) => setPersForm({ ...persForm, email: e.target.value })}
              />
              <SelectField
                label="Role"
                id="p-role"
                value={persForm.role}
                onChange={(e) => setPersForm({ ...persForm, role: e.target.value })}
              >
                <option value="STAFF">Staff</option>
                <option value="TRAINER">Trainer</option>
                <option value="ADMIN">Admin</option>
                <option value="OWNER">Owner</option>
              </SelectField>
            </div>
            <InputField
              label="Phone Number"
              id="p-phone"
              value={persForm.phone}
              onChange={(e) => setPersForm({ ...persForm, phone: e.target.value })}
            />
            {persForm.role === 'TRAINER' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField
                  label="Specialty"
                  id="p-spec"
                  value={persForm.specialty}
                  onChange={(e) => setPersForm({ ...persForm, specialty: e.target.value })}
                  placeholder="e.g. Strength & Conditioning"
                />
                <InputField
                  label="Contact Link"
                  id="p-link"
                  value={persForm.contactLink}
                  onChange={(e) => setPersForm({ ...persForm, contactLink: e.target.value })}
                  placeholder="https://t.me/..."
                />
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setPersOpen(false)} disabled={savingPers}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingPers}>
                {savingPers ? 'Saving...' : editingPers ? 'Save Changes' : 'Create Account'}
              </Button>
            </div>
          </form>
        </Modal>
        {confirmModalEl}
      </div>
    );
  }

  // 4. GYM EQUIPMENT CRUD
  if (activeTab === 'equipment') {
    const categories = ['All', 'Cardio', 'Strength', 'Free Weights', 'Functional'];
    const eqSource = showArchivedEquipment ? archivedEquipment : activeEquipment;
    const filteredEq = eqSource.filter((e) => eqCategory === 'All' || e.category === eqCategory);

    const openAddEq = () => {
      setEditingEq(null);
      setEqError('');
      setEqForm({ name: '', category: 'Cardio', quantity: 1, status: 'Operational', notes: '' });
      setEqOpen(true);
    };

    const openEditEq = (eq) => {
      setEditingEq(eq);
      setEqError('');
      setEqForm({
        name: eq.name || '',
        category: eq.category || 'Cardio',
        quantity: eq.quantity || 1,
        status: eq.status || 'Operational',
        notes: eq.notes || '',
      });
      setEqOpen(true);
    };

    const handleSaveEq = async (e) => {
      e.preventDefault();
      if (actionLockRef.current) return;
      setEqError('');
      const err = firstError(
        validateNonEmptyText(eqForm.name, 'Equipment name', { min: 2, max: 100 }),
        validateNumberRange(eqForm.quantity, 'Quantity', { min: 1, max: 500, integer: true })
      );
      if (err) {
        setEqError(err);
        return;
      }
      actionLockRef.current = true;
      setSavingEq(true);
      try {
        const res = editingEq
          ? await updateEquipment(editingEq.id, { ...eqForm, quantity: Number(eqForm.quantity) })
          : await addEquipment({ ...eqForm, quantity: Number(eqForm.quantity) });
        if (res?.ok) setEqOpen(false);
        else setEqError(res?.error || 'Failed to save equipment.');
      } finally {
        actionLockRef.current = false;
        setSavingEq(false);
      }
    };

    return (
      <div className="space-y-6">
        <PageHeader
          title="Gym Equipment Inventory"
          subtitle="Track machines, quantities, and maintenance condition."
          action={
            <Button onClick={openAddEq}>
              <Plus className="w-4 h-4" />
              <span>Add Equipment</span>
            </Button>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setEqCategory(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  eqCategory === c ? 'bg-[#0A0A0A] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowArchivedEquipment(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                !showArchivedEquipment ? 'bg-[#0A0A0A] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              Active ({activeEquipment.length})
            </button>
            <button
              type="button"
              onClick={() => setShowArchivedEquipment(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                showArchivedEquipment ? 'bg-[#0A0A0A] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              Archived ({archivedEquipment.length})
            </button>
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3">Asset</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Qty</th>
                  <th className="px-6 py-3">Condition</th>
                  <th className="px-6 py-3 text-right">{showArchivedEquipment ? 'Restore' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredEq.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                      {showArchivedEquipment ? 'No archived equipment.' : 'No equipment in this category.'}
                    </td>
                  </tr>
                ) : (
                  filteredEq.map((eq) => (
                    <tr key={eq.id}>
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-[#0A0A0A]">{eq.name}</p>
                        <p className="text-xs text-zinc-500">{eq.notes || eq.code}</p>
                      </td>
                      <td className="px-6 py-3.5 text-zinc-600">{eq.category}</td>
                      <td className="px-6 py-3.5 font-mono-num font-semibold">{eq.quantity}</td>
                      <td className="px-6 py-3.5">
                        {showArchivedEquipment ? (
                          <StatusBadge status="ARCHIVED" />
                        ) : (
                          <select
                            value={eq.status}
                            onChange={(e) => updateEquipment(eq.id, { status: e.target.value })}
                            className="h-8 px-2 text-xs font-semibold bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#0A0A0A]"
                          >
                            <option value="Operational">Operational</option>
                            <option value="Maintenance Required">Maintenance Required</option>
                            <option value="Out of Order">Out of Order</option>
                          </select>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        {showArchivedEquipment ? (
                          <Button size="sm" variant="secondary" onClick={() => restoreEquipment(eq.id)}>
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Restore</span>
                          </Button>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => openEditEq(eq)}
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-[#0A0A0A] hover:bg-zinc-100 transition cursor-pointer"
                              aria-label="Edit equipment"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                setConfirmAction({
                                  type: 'archiveEquipment',
                                  id: eq.id,
                                  variant: 'danger',
                                  title: 'Archive Equipment',
                                  message: `Archive "${eq.name}" from active inventory? You can restore it anytime from the Archived tab.`,
                                  confirmLabel: 'Archive Equipment',
                                })
                              }
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-[#CC0000] hover:bg-red-50 transition cursor-pointer"
                              aria-label="Archive equipment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Modal
          open={eqOpen}
          onClose={() => setEqOpen(false)}
          title={editingEq ? `Edit Equipment — ${editingEq.name}` : 'Add Gym Equipment'}
        >
          <form onSubmit={handleSaveEq} className="space-y-4">
            {eqError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
                {eqError}
              </div>
            )}
            <InputField
              label="Equipment Name"
              id="eq-name"
              required
              value={eqForm.name}
              onChange={(e) => setEqForm({ ...eqForm, name: e.target.value })}
              placeholder="e.g. Assault AirBike"
            />
            <div className="grid grid-cols-2 gap-3">
              <SelectField
                label="Category"
                id="eq-cat"
                value={eqForm.category}
                onChange={(e) => setEqForm({ ...eqForm, category: e.target.value })}
              >
                <option value="Cardio">Cardio</option>
                <option value="Strength">Strength</option>
                <option value="Free Weights">Free Weights</option>
                <option value="Functional">Functional</option>
              </SelectField>
              <InputField
                label="Quantity"
                id="eq-qty"
                type="number"
                min="1"
                value={eqForm.quantity}
                onChange={(e) => setEqForm({ ...eqForm, quantity: e.target.value })}
              />
            </div>
            <InputField
              label="Inspection Notes"
              id="eq-notes"
              value={eqForm.notes}
              onChange={(e) => setEqForm({ ...eqForm, notes: e.target.value })}
              placeholder="Floor zone or maintenance notes"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setEqOpen(false)} disabled={savingEq}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingEq}>
                {savingEq ? 'Saving...' : editingEq ? 'Save Changes' : 'Save Equipment'}
              </Button>
            </div>
          </form>
        </Modal>
        {confirmModalEl}
      </div>
    );
  }

  // 5. SYSTEM SETTINGS
  return (
    <SystemSettingsPanel
      key={state.settings.updatedAt || 'init'}
      initialSettings={state.settings}
      onSave={updateSettings}
    />
  );
}

function SystemSettingsPanel({ initialSettings, onSave }) {
  const [settingsForm, setSettingsForm] = useState(initialSettings);
  const [settingsError, setSettingsError] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsError('');
    const err = firstError(
      validateNumberRange(settingsForm.monthlyFee, 'Monthly fee', { min: 1, max: 1000000 }),
      validateNumberRange(settingsForm.quarterlyFee ?? 4000, 'Quarterly fee', { min: 1, max: 1000000 }),
      validateNumberRange(settingsForm.yearlyFee, 'Yearly fee', { min: 1, max: 1000000 }),
      validateNumberRange(settingsForm.dayPassFee, 'Walk-in pass fee', { min: 1, max: 1000000 }),
      validatePhone(settingsForm.gcashNumber, 'GCash number', { required: true }),
      validatePhone(settingsForm.mayaNumber, 'Maya number', { required: true }),
      validateOptionalUrl(settingsForm.qrCodeUrl, 'Payment QR URL', { allowDataImage: true }),
      validateOptionalUrl(settingsForm.promoBannerUrl, 'Banner image URL', { allowDataImage: true })
    );
    if (err) {
      setSettingsError(err);
      return;
    }

    setSavingSettings(true);
    try {
      const res = await onSave({
        ...settingsForm,
        monthlyFee: Number(settingsForm.monthlyFee),
        quarterlyFee: Number(settingsForm.quarterlyFee ?? 4000),
        yearlyFee: Number(settingsForm.yearlyFee),
        dayPassFee: Number(settingsForm.dayPassFee),
      });
      if (res && !res.ok) setSettingsError(res.error);
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Settings"
        subtitle="Configure live membership pricing, e-wallet credentials, and promotional banners."
      />

      {settingsError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
          {settingsError}
        </div>
      )}

      <form onSubmit={handleSaveSettings} noValidate className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#0A0A0A]">Membership & Day Pass Pricing (₱)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Monthly Fee"
              id="set-monthly"
              type="number"
              value={settingsForm.monthlyFee}
              onChange={(e) => setSettingsForm({ ...settingsForm, monthlyFee: e.target.value })}
            />
            <InputField
              label="Quarterly Fee"
              id="set-quarterly"
              type="number"
              value={settingsForm.quarterlyFee ?? 4000}
              onChange={(e) => setSettingsForm({ ...settingsForm, quarterlyFee: e.target.value })}
            />
            <InputField
              label="Yearly Fee"
              id="set-yearly"
              type="number"
              value={settingsForm.yearlyFee}
              onChange={(e) => setSettingsForm({ ...settingsForm, yearlyFee: e.target.value })}
            />
            <InputField
              label="Walk-in Pass"
              id="set-day"
              type="number"
              value={settingsForm.dayPassFee}
              onChange={(e) => setSettingsForm({ ...settingsForm, dayPassFee: e.target.value })}
            />
          </div>

          <h3 className="text-sm font-bold text-[#0A0A0A] pt-3 border-t border-zinc-100">
            E-Wallet Payment Credentials
          </h3>
          <InputField
            label="Account Name"
            id="set-gname"
            value={settingsForm.gcashName}
            onChange={(e) => setSettingsForm({ ...settingsForm, gcashName: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="GCash Number"
              id="set-gcash"
              value={settingsForm.gcashNumber}
              onChange={(e) => setSettingsForm({ ...settingsForm, gcashNumber: e.target.value })}
            />
            <InputField
              label="Maya Number"
              id="set-maya"
              value={settingsForm.mayaNumber}
              onChange={(e) => setSettingsForm({ ...settingsForm, mayaNumber: e.target.value })}
            />
          </div>
          <InputField
            label="Payment QR Image URL"
            id="set-qr"
            value={settingsForm.qrCodeUrl}
            onChange={(e) => setSettingsForm({ ...settingsForm, qrCodeUrl: e.target.value })}
          />
        </Card>

        <Card className="p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#0A0A0A]">Member Dashboard Promo Banner</h3>
            <InputField
              label="Headline"
              id="set-ptitle"
              value={settingsForm.promoTitle}
              onChange={(e) => setSettingsForm({ ...settingsForm, promoTitle: e.target.value })}
            />
            <div>
              <label htmlFor="set-pdesc" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Description
              </label>
              <textarea
                id="set-pdesc"
                rows={3}
                value={settingsForm.promoDescription}
                onChange={(e) => setSettingsForm({ ...settingsForm, promoDescription: e.target.value })}
                className="w-full p-3 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>
            <InputField
              label="Banner Image URL"
              id="set-pimg"
              value={settingsForm.promoBannerUrl}
              onChange={(e) => setSettingsForm({ ...settingsForm, promoBannerUrl: e.target.value })}
            />
          </div>

          <div className="pt-4 border-t border-zinc-100 flex justify-end">
            <Button type="submit" size="lg" disabled={savingSettings}>
              {savingSettings ? 'Saving...' : 'Save System Settings'}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}

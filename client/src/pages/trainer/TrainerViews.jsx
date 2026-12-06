import { useRef, useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { useStore } from '../../services/useStore';
import { Button, Card, ConfirmModal, InputField, Modal, PageHeader, StatTile, StatusBadge } from '../../components/ui/Primitives';
import TrainerSchedulesMatrix from '../shared/TrainerSchedulesMatrix';

export default function TrainerViews({ activeTab, setActiveTab }) {
  const { state, currentUser, respondEnrollment, updateEnrollmentSession } = useStore();
  const [editingClient, setEditingClient] = useState(null);
  const [sessionForm, setSessionForm] = useState({ schedule: '', notes: '' });
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmReason, setConfirmReason] = useState('');
  const [confirmReasonErr, setConfirmReasonErr] = useState('');
  const [savingSession, setSavingSession] = useState(false);
  const confirmLockRef = useRef(false);
  const sessionLockRef = useRef(false);

  const openConfirmAction = (action) => {
    setConfirmReason('');
    setConfirmReasonErr('');
    setConfirmAction(action);
  };

  const handleConfirmEnrollment = async () => {
    if (!confirmAction || confirmLockRef.current) return;
    if (confirmAction.decision === 'REJECTED' && confirmReason.trim().length < 3) {
      setConfirmReasonErr('Please provide a reason for declining this request (min. 3 characters).');
      return;
    }
    confirmLockRef.current = true;
    setConfirming(true);
    try {
      const res = await respondEnrollment(
        confirmAction.id,
        confirmAction.decision,
        confirmAction.decision === 'REJECTED' ? confirmReason.trim() : ''
      );
      if (!res?.ok) {
        setConfirmReasonErr(res?.error || 'Failed to update request.');
        return;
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
      onConfirm={handleConfirmEnrollment}
      loading={confirming}
      variant={confirmAction?.decision === 'ACCEPTED' ? 'primary' : 'danger'}
      title={confirmAction?.decision === 'ACCEPTED' ? 'Accept Coaching Request' : 'Decline Coaching Request'}
      message={
        confirmAction?.decision === 'ACCEPTED'
          ? `Accept ${confirmAction?.memberName} onto your active coaching roster and share your direct contact link?`
          : `Decline the coaching request from ${confirmAction?.memberName}? Your reason will be shared with the member.`
      }
      confirmLabel={confirmAction?.decision === 'ACCEPTED' ? 'Accept Client' : 'Decline Request'}
      requireReason={confirmAction?.decision === 'REJECTED'}
      reasonLabel="Reason for Declining"
      reasonPlaceholder="e.g. Requested slot is full or unavailable..."
      reasonValue={confirmReason}
      onReasonChange={(v) => {
        setConfirmReason(v);
        if (confirmReasonErr) setConfirmReasonErr('');
      }}
      reasonError={confirmReasonErr}
    />
  );

  const myEnrollments = state.enrollments.filter((e) => e.trainerId === currentUser?.id);
  const pendingRequests = myEnrollments.filter((e) => e.status === 'PENDING');
  const activeClients = myEnrollments.filter((e) => e.status === 'ACCEPTED');
  const totalSlots = Object.values(state.trainerSchedules[currentUser?.id] || {}).reduce(
    (sum, arr) => sum + (arr?.length || 0),
    0
  );

  if (activeTab === 'dashboard') {
    return (
      <div className="space-y-6">
        <PageHeader
          title={`Coach Portal — ${currentUser?.name}`}
          subtitle={currentUser?.specialty || 'Personal Training & Coaching'}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatTile label="Active Clients" value={activeClients.length} hint="Includes admin-assigned trainees" />
          <StatTile
            label="Pending Requests"
            value={pendingRequests.length}
            hint="Members waiting for response"
            accent={pendingRequests.length > 0}
          />
          <StatTile label="Weekly Open Slots" value={totalSlots} hint="Published to member directory" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#0A0A0A]">Pending Coaching Requests</h3>
              <button
                onClick={() => setActiveTab('requests')}
                className="text-xs font-semibold text-[#CC0000] hover:underline cursor-pointer"
              >
                Manage All
              </button>
            </div>
            {pendingRequests.length === 0 ? (
              <p className="text-sm text-zinc-500 py-6 text-center">No pending requests.</p>
            ) : (
              <div className="space-y-3">
                {pendingRequests.slice(0, 4).map((r) => (
                  <div key={r.id} className="p-3.5 rounded-lg bg-zinc-50 border border-zinc-200 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#0A0A0A]">{r.memberName}</p>
                      <p className="text-xs text-zinc-500">{r.schedule}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        onClick={() =>
                          openConfirmAction({
                            id: r.id,
                            decision: 'ACCEPTED',
                            memberName: r.memberName,
                          })
                        }
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() =>
                          openConfirmAction({
                            id: r.id,
                            decision: 'REJECTED',
                            memberName: r.memberName,
                          })
                        }
                      >
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[#0A0A0A]">Active Clients</h3>
              <button
                onClick={() => setActiveTab('clients')}
                className="text-xs font-semibold text-[#CC0000] hover:underline cursor-pointer"
              >
                View Roster
              </button>
            </div>
            {activeClients.length === 0 ? (
              <p className="text-sm text-zinc-500 py-6 text-center">No active clients yet.</p>
            ) : (
              <div className="divide-y divide-zinc-100">
                {activeClients.slice(0, 5).map((c) => (
                  <div key={c.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[#0A0A0A]">{c.memberName}</p>
                      <p className="text-xs text-zinc-500">{c.schedule}</p>
                    </div>
                    <span className="text-[11px] font-medium text-zinc-500">
                      {c.assignedBy === 'ADMIN' ? 'Admin Assigned' : 'Enrolled'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
        {confirmModalEl}
      </div>
    );
  }

  if (activeTab === 'schedule') {
    return <TrainerSchedulesMatrix fixedTrainerId={currentUser?.id} />;
  }

  if (activeTab === 'requests') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Coaching Requests"
          subtitle="Review incoming member coaching requests."
        />

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3">Member</th>
                  <th className="px-6 py-3">Preferred Schedule</th>
                  <th className="px-6 py-3">Notes</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {myEnrollments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                      No requests found.
                    </td>
                  </tr>
                ) : (
                  myEnrollments.map((r) => (
                    <tr key={r.id}>
                      <td className="px-6 py-3.5 font-semibold text-[#0A0A0A]">{r.memberName}</td>
                      <td className="px-6 py-3.5 text-zinc-600">{r.schedule}</td>
                      <td className="px-6 py-3.5 text-xs text-zinc-500 max-w-xs">{r.notes || '—'}</td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={r.status} />
                        {r.status === 'REJECTED' && r.rejectionReason && (
                          <p className="mt-1 text-xs text-[#CC0000] max-w-xs">{r.rejectionReason}</p>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        {r.status === 'PENDING' && (
                          <div className="inline-flex gap-2">
                            <Button
                              size="sm"
                              onClick={() =>
                                openConfirmAction({
                                  id: r.id,
                                  decision: 'ACCEPTED',
                                  memberName: r.memberName,
                                })
                              }
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Accept</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() =>
                                openConfirmAction({
                                  id: r.id,
                                  decision: 'REJECTED',
                                  memberName: r.memberName,
                                })
                              }
                            >
                              <X className="w-3.5 h-3.5" />
                            </Button>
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
        {confirmModalEl}
      </div>
    );
  }

  // ACTIVE CLIENTS
  return (
    <div className="space-y-6">
      <PageHeader
        title="Active Clients"
        subtitle="All members currently assigned to or enrolled under your coaching."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeClients.length === 0 ? (
          <Card className="p-8 text-center md:col-span-2 text-sm text-zinc-500">
            No active clients yet.
          </Card>
        ) : (
          activeClients.map((c) => {
            const memberUser = state.users.find((u) => u.id === c.memberId);
            return (
              <Card key={c.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-[#0A0A0A]">{c.memberName}</h3>
                    <p className="text-xs text-zinc-500">{memberUser?.email || 'Member'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status="ACTIVE" />
                    <button
                      onClick={() => {
                        setEditingClient(c);
                        setSessionForm({ schedule: c.schedule || '', notes: c.notes || '' });
                      }}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-[#0A0A0A] hover:bg-zinc-100 transition cursor-pointer"
                      aria-label="Edit client session"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="text-xs text-zinc-600 space-y-1 pt-2 border-t border-zinc-100">
                  <p>
                    <span className="text-zinc-400">Schedule:</span> {c.schedule}
                  </p>
                  <p>
                    <span className="text-zinc-400">Source:</span>{' '}
                    {c.assignedBy === 'ADMIN' ? 'Assigned by System Admin' : 'Member Request'}
                  </p>
                  <p>
                    <span className="text-zinc-400">Phone:</span>{' '}
                    <span className="font-mono-num">{memberUser?.phone || '—'}</span>
                  </p>
                  {c.notes && (
                    <p>
                      <span className="text-zinc-400">Notes:</span> {c.notes}
                    </p>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>

      <Modal
        open={!!editingClient}
        onClose={() => setEditingClient(null)}
        title={`Edit Session — ${editingClient?.memberName}`}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (sessionLockRef.current) return;
            sessionLockRef.current = true;
            setSavingSession(true);
            try {
              const res = await updateEnrollmentSession(editingClient.id, sessionForm);
              if (res?.ok) setEditingClient(null);
            } finally {
              sessionLockRef.current = false;
              setSavingSession(false);
            }
          }}
          className="space-y-4"
        >
          <InputField
            label="Session Schedule"
            id="tr-sched"
            value={sessionForm.schedule}
            onChange={(e) => setSessionForm({ ...sessionForm, schedule: e.target.value })}
          />
          <InputField
            label="Coaching Notes"
            id="tr-notes"
            value={sessionForm.notes}
            onChange={(e) => setSessionForm({ ...sessionForm, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditingClient(null)} disabled={savingSession}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingSession}>
              {savingSession ? 'Saving...' : 'Save Session'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

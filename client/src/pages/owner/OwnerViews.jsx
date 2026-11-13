import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useStore } from '../../services/store';
import { Card, PageHeader, StatTile, StatusBadge } from '../../components/ui/Primitives';

export default function OwnerViews({ activeTab }) {
  const { state } = useStore();

  const verifiedPayments = state.payments.filter((p) => p.status === 'VERIFIED');
  const walkinPasses = state.attendance.filter((a) => a.type === 'WALK_IN');

  const subscriptionRevenue = verifiedPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const walkinRevenue = walkinPasses.reduce((sum, w) => sum + Number(w.amount || state.settings.dayPassFee), 0);
  const totalRevenue = subscriptionRevenue + walkinRevenue;

  const activeMembers = state.users.filter((u) => !u.isDeleted && u.role === 'MEMBER' && u.status === 'ACTIVE');

  // Attendance breakdown chart
  const attChartData = [
    { name: 'Self Check-in', count: state.attendance.filter((a) => a.type === 'SELF_CHECKIN').length },
    { name: 'Walk-in Pass', count: walkinPasses.length },
    { name: 'Staff Assisted', count: state.attendance.filter((a) => a.type === 'STAFF_MANUAL').length },
  ];

  // Trainer client load chart
  const trainers = state.users.filter((u) => !u.isDeleted && u.role === 'TRAINER');
  const trainerChartData = trainers.map((t) => ({
    name: t.name.replace('Coach ', ''),
    clients: state.enrollments.filter((e) => e.trainerId === t.id && e.status === 'ACCEPTED').length,
  }));

  if (activeTab === 'dashboard' || activeTab === 'analytics') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Business Analytics"
          subtitle="Real-time attendance distribution, active member base, and coaching load."
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatTile label="Gross Revenue" value={`₱${totalRevenue.toLocaleString()}`} hint="Subscriptions + Walk-ins" accent />
          <StatTile label="Active Members" value={activeMembers.length} hint="Current paying roster" />
          <StatTile label="Total Check-ins" value={state.attendance.length} hint="All logged facility visits" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-sm font-bold text-[#0A0A0A] mb-1">Check-ins by Entry Method</h3>
            <p className="text-xs text-zinc-500 mb-5">Self check-ins vs. walk-in day passes vs. staff assisted</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#52525B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#52525B' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0A0A0A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-sm font-bold text-[#0A0A0A] mb-1">Active Clients per Coach</h3>
            <p className="text-xs text-zinc-500 mb-5">Includes both member requests and admin assignments</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trainerChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#52525B' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#52525B' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="clients" fill="#CC0000" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // FINANCIALS
  return (
    <div className="space-y-6">
      <PageHeader
        title="Revenue & Financials"
        subtitle="Verified subscription income and walk-in day pass ledger."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatTile label="Total Verified Income" value={`₱${totalRevenue.toLocaleString()}`} accent />
        <StatTile label="Subscriptions" value={`₱${subscriptionRevenue.toLocaleString()}`} hint={`${verifiedPayments.length} verified receipts`} />
        <StatTile label="Walk-in Day Passes" value={`₱${walkinRevenue.toLocaleString()}`} hint={`${walkinPasses.length} guests`} />
      </div>

      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200">
          <h3 className="text-sm font-bold text-[#0A0A0A]">Verified Subscription Ledger</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-6 py-3">Payment ID</th>
                <th className="px-6 py-3">Member</th>
                <th className="px-6 py-3">Plan</th>
                <th className="px-6 py-3">Verified By</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {verifiedPayments.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-3.5 font-mono-num text-xs text-zinc-600">{p.id}</td>
                  <td className="px-6 py-3.5 font-semibold text-[#0A0A0A]">{p.memberName}</td>
                  <td className="px-6 py-3.5 text-zinc-600">{p.plan}</td>
                  <td className="px-6 py-3.5 text-xs text-zinc-500">{p.verifiedBy || 'Staff'}</td>
                  <td className="px-6 py-3.5 font-mono-num font-bold text-[#0A0A0A]">
                    ₱{Number(p.amount).toLocaleString()}
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={p.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

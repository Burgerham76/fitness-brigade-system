import { useState } from 'react';
import { AlertTriangle, Calendar, CheckCircle2, Download, Wrench } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useStore } from '../../services/useStore';
import { Button, Card, PageHeader, StatTile, StatusBadge } from '../../components/ui/Primitives';
import { getTodayIsoDate } from '../../utils/dates';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function csvCell(v) {
  const s = String(v ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toIsoDate(value) {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().split('T')[0];
}

function formatMonthLabel(ym) {
  if (!ym || ym.length < 7) return ym || '';
  const [year, month] = ym.split('-');
  const idx = Number(month) - 1;
  return `${MONTHS[idx] || month} ${year}`;
}

function formatDayLabel(ymd) {
  if (!ymd || ymd.length < 10) return ymd || '';
  const [, month, day] = ymd.split('-');
  const idx = Number(month) - 1;
  return `${MONTHS[idx] || month} ${Number(day)}`;
}

export default function OwnerViews({ activeTab }) {
  const { state } = useStore();
  const [todayIso] = useState(() => getTodayIsoDate());
  const [periodMode, setPeriodMode] = useState('all'); // 'all' | 'month' | 'day'
  const [selectedMonth, setSelectedMonth] = useState(() => getTodayIsoDate().slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(() => getTodayIsoDate());

  const verifiedPayments = state.payments.filter((p) => p.status === 'VERIFIED');
  const pendingPayments = state.payments.filter((p) => p.status === 'PENDING');
  const walkinPasses = state.attendance.filter((a) => a.type === 'WALK_IN');
  const selfCheckins = state.attendance.filter((a) => a.type === 'SELF_CHECKIN');
  const staffCheckins = state.attendance.filter((a) => a.type === 'STAFF_MANUAL');

  const subscriptionRevenue = verifiedPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const walkinRevenue = walkinPasses.reduce((sum, w) => sum + Number(w.amount || state.settings.dayPassFee), 0);
  const totalRevenue = subscriptionRevenue + walkinRevenue;

  const activeMembers = state.users.filter((u) => !u.isDeleted && u.role === 'MEMBER' && u.status === 'ACTIVE');
  const pendingMembers = state.users.filter((u) => !u.isDeleted && u.role === 'MEMBER' && u.status === 'PENDING');
  const expiredMembers = state.users.filter((u) => !u.isDeleted && u.role === 'MEMBER' && u.status === 'EXPIRED');
  const trainers = state.users.filter((u) => !u.isDeleted && u.role === 'TRAINER');
  const acceptedEnrollments = state.enrollments.filter((e) => !e.isDeleted && e.status === 'ACCEPTED');

  // Active (non-archived) gym equipment breakdown
  const activeEquipment = state.equipment.filter((e) => !e.isDeleted);
  const operationalEquipment = activeEquipment.filter((e) => e.status === 'Operational');
  const maintenanceEquipment = activeEquipment.filter((e) => e.status === 'Maintenance Required');
  const outOfOrderEquipment = activeEquipment.filter((e) => e.status === 'Out of Order');
  const flaggedEquipment = [...outOfOrderEquipment, ...maintenanceEquipment];

  const todayCheckins = state.attendance.filter((a) => toIsoDate(a.timestamp) === todayIso).length;

  // Trainer client load chart (current roster)
  const trainerChartData = trainers.map((t) => ({
    name: t.name.replace('Coach ', ''),
    clients: acceptedEnrollments.filter((e) => e.trainerId === t.id).length,
  }));

  // Period filtering for Reports & Analytics
  const matchesPeriod = (isoDate) => {
    if (!isoDate) return false;
    if (periodMode === 'all') return true;
    if (periodMode === 'month') return isoDate.startsWith(selectedMonth);
    return isoDate === selectedDate;
  };

  const filteredVerifiedPayments = verifiedPayments.filter((p) => matchesPeriod(toIsoDate(p.verifiedAt || p.dateSubmitted)));
  const filteredAttendance = state.attendance.filter((a) => matchesPeriod(toIsoDate(a.timestamp)));
  const filteredWalkins = filteredAttendance.filter((a) => a.type === 'WALK_IN');
  const filteredSubRevenue = filteredVerifiedPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const filteredWalkinRevenue = filteredWalkins.reduce((sum, w) => sum + Number(w.amount || state.settings.dayPassFee), 0);
  const filteredTotalRevenue = filteredSubRevenue + filteredWalkinRevenue;

  const filteredAttChartData = [
    { name: 'Self Check-in', count: filteredAttendance.filter((a) => a.type === 'SELF_CHECKIN').length },
    { name: 'Walk-in Pass', count: filteredWalkins.length },
    { name: 'Staff Assisted', count: filteredAttendance.filter((a) => a.type === 'STAFF_MANUAL').length },
  ];

  // Time-series data grouped by Month (when All Time) or by Day (when Monthly / Daily)
  const bucketKeyFor = (isoDate) => (periodMode === 'all' ? isoDate.slice(0, 7) : isoDate);
  const timeBucketMap = new Map();

  const ensureBucket = (key) => {
    if (!timeBucketMap.has(key)) {
      timeBucketMap.set(key, {
        key,
        label: periodMode === 'all' ? formatMonthLabel(key) : formatDayLabel(key),
        revenue: 0,
        checkins: 0,
      });
    }
    return timeBucketMap.get(key);
  };

  filteredVerifiedPayments.forEach((p) => {
    const d = toIsoDate(p.verifiedAt || p.dateSubmitted);
    if (!d) return;
    ensureBucket(bucketKeyFor(d)).revenue += Number(p.amount || 0);
  });

  filteredAttendance.forEach((a) => {
    const d = toIsoDate(a.timestamp);
    if (!d) return;
    const bucket = ensureBucket(bucketKeyFor(d));
    bucket.checkins += 1;
    if (a.type === 'WALK_IN') {
      bucket.revenue += Number(a.amount || state.settings.dayPassFee);
    }
  });

  const timeSeriesData = Array.from(timeBucketMap.values()).sort((a, b) => a.key.localeCompare(b.key));

  const periodLabel =
    periodMode === 'all'
      ? 'All Time (Monthly Breakdown)'
      : periodMode === 'month'
        ? `Month of ${formatMonthLabel(selectedMonth)} (Daily Breakdown)`
        : `Date: ${selectedDate}`;

  const handleExportCsv = () => {
    const header = ['Type', 'Reference / ID', 'Name', 'Plan', 'Method', 'Verified By', 'Date', 'Amount (PHP)', 'Status'];
    const subRows = verifiedPayments.map((p) => [
      'Subscription',
      p.referenceNumber,
      p.memberName,
      p.plan,
      p.method,
      p.verifiedBy || 'Staff',
      p.verifiedAt || p.dateSubmitted,
      p.amount,
      p.status,
    ]);
    const walkinRows = walkinPasses.map((w) => [
      'Walk-in Day Pass',
      w.id,
      w.name,
      w.plan || 'Day Pass',
      'Cash',
      'Front Desk',
      toIsoDate(w.timestamp),
      w.amount || state.settings.dayPassFee,
      'PAID',
    ]);
    const lines = [header, ...subRows, ...walkinRows].map((row) => row.map(csvCell).join(','));
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitness-brigade-financials-${todayIso}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 1. OWNER DASHBOARD — Exact Numbers & Gym Equipment Status (No Charts)
  if (activeTab === 'dashboard') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Owner Dashboard"
          subtitle="Executive snapshot of exact gym metrics, attendance counts, and equipment condition."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatTile
            label="Gross Revenue"
            value={`₱${totalRevenue.toLocaleString()}`}
            hint={`₱${subscriptionRevenue.toLocaleString()} subs · ₱${walkinRevenue.toLocaleString()} walk-ins`}
            accent
          />
          <StatTile
            label="Active Members"
            value={activeMembers.length}
            hint={`${pendingMembers.length} pending · ${expiredMembers.length} expired`}
          />
          <StatTile
            label="Total Check-ins"
            value={state.attendance.length}
            hint={`${todayCheckins} logged today (${todayIso})`}
          />
          <StatTile
            label="Equipment Alerts"
            value={flaggedEquipment.length}
            hint={`${operationalEquipment.length} operational of ${activeEquipment.length} total`}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Exact Operational Figures */}
          <Card className="p-6">
            <h3 className="text-sm font-bold text-[#0A0A0A] mb-1">Operational Figures (Exact Counts)</h3>
            <p className="text-xs text-zinc-500 mb-4">Direct numerical breakdown across attendance, payments, and coaching</p>
            <div className="divide-y divide-zinc-100">
              {[
                { label: 'Member Self Check-ins', value: selfCheckins.length },
                { label: 'Walk-in Day Passes', value: walkinPasses.length },
                { label: 'Staff-Assisted Check-ins', value: staffCheckins.length },
                { label: 'Verified Subscription Payments', value: verifiedPayments.length },
                { label: 'Pending Payment Verifications', value: pendingPayments.length },
                { label: 'Active Coaches', value: trainers.length },
                { label: 'Active Coaching Enrollments', value: acceptedEnrollments.length },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-zinc-600">{row.label}</span>
                  <span className="font-mono-num font-bold text-[#0A0A0A]">{row.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Gym Equipment Status */}
          <Card className="p-6 flex flex-col">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-[#0A0A0A] mb-1">Gym Equipment Status</h3>
                <p className="text-xs text-zinc-500">Live operational health and machines requiring attention</p>
              </div>
              <span className="text-xs font-mono-num font-semibold text-zinc-500">
                {activeEquipment.length} total
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Operational</span>
                </div>
                <p className="mt-1 text-2xl font-mono-num font-extrabold text-emerald-900">
                  {operationalEquipment.length}
                </p>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 uppercase tracking-wider">
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Maintenance</span>
                </div>
                <p className="mt-1 text-2xl font-mono-num font-extrabold text-amber-900">
                  {maintenanceEquipment.length}
                </p>
              </div>

              <div className="rounded-lg border border-red-200 bg-red-50/70 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-red-700 uppercase tracking-wider">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Out of Order</span>
                </div>
                <p className="mt-1 text-2xl font-mono-num font-extrabold text-red-900">
                  {outOfOrderEquipment.length}
                </p>
              </div>
            </div>

            <div className="border-t border-zinc-100 pt-4 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                Maintenance Required &amp; Out of Order
              </p>
              {flaggedEquipment.length === 0 ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>All {activeEquipment.length} active gym machines are currently operational.</span>
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {flaggedEquipment.map((eq) => (
                    <div
                      key={eq.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50/60 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0A0A0A] truncate">{eq.name}</p>
                        <p className="text-[11px] text-zinc-500">{eq.category}</p>
                      </div>
                      <StatusBadge status={eq.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // 2. REPORTS & ANALYTICS — Dated Per-Day / Monthly / All-Time Charts
  if (activeTab === 'analytics') {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Reports & Analytics"
          subtitle={`Dated revenue trends, attendance distribution, and coaching load · ${periodLabel}`}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 text-xs font-semibold">
                {[
                  { id: 'all', label: 'All Time' },
                  { id: 'month', label: 'Monthly' },
                  { id: 'day', label: 'Per Day' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPeriodMode(opt.id)}
                    className={`px-3 py-1.5 rounded-md transition ${
                      periodMode === opt.id
                        ? 'bg-[#0A0A0A] text-white shadow-sm'
                        : 'text-zinc-600 hover:text-[#0A0A0A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {periodMode === 'month' && (
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-[#0A0A0A]">
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    aria-label="Select month"
                    className="bg-transparent outline-none font-mono-num"
                  />
                </label>
              )}

              {periodMode === 'day' && (
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-[#0A0A0A]">
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    aria-label="Select date"
                    className="bg-transparent outline-none font-mono-num"
                  />
                </label>
              )}
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatTile
            label="Gross Revenue"
            value={`₱${filteredTotalRevenue.toLocaleString()}`}
            hint={`₱${filteredSubRevenue.toLocaleString()} subs · ₱${filteredWalkinRevenue.toLocaleString()} walk-ins`}
            accent
          />
          <StatTile
            label="Total Check-ins"
            value={filteredAttendance.length}
            hint={periodMode === 'all' ? 'All logged facility visits' : `Visits in selected ${periodMode}`}
          />
          <StatTile
            label="Active Members"
            value={activeMembers.length}
            hint="Current paying roster"
          />
        </div>

        {/* Dated Revenue & Check-ins Over Time */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-sm font-bold text-[#0A0A0A] mb-1">
              {periodMode === 'all' ? 'Monthly Revenue (PHP)' : periodMode === 'month' ? `Daily Revenue — ${formatMonthLabel(selectedMonth)}` : `Revenue on ${selectedDate}`}
            </h3>
            <p className="text-xs text-zinc-500 mb-5">
              Verified subscriptions and walk-in day passes grouped by {periodMode === 'all' ? 'month' : 'date'}
            </p>
            {timeSeriesData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-xs text-zinc-500 border border-dashed border-zinc-200 rounded-lg">
                No revenue recorded for the selected period.
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeSeriesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#52525B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: '#52525B' }} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(val) => [`₱${Number(val).toLocaleString()}`, 'Revenue']} />
                    <Bar dataKey="revenue" fill="#CC0000" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h3 className="text-sm font-bold text-[#0A0A0A] mb-1">
              {periodMode === 'all' ? 'Monthly Check-ins' : periodMode === 'month' ? `Daily Check-ins — ${formatMonthLabel(selectedMonth)}` : `Check-ins on ${selectedDate}`}
            </h3>
            <p className="text-xs text-zinc-500 mb-5">
              Total facility visits grouped by {periodMode === 'all' ? 'month' : 'date'}
            </p>
            {timeSeriesData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-xs text-zinc-500 border border-dashed border-zinc-200 rounded-lg">
                No check-ins recorded for the selected period.
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeSeriesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#52525B' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#52525B' }} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(val) => [val, 'Check-ins']} />
                    <Bar dataKey="checkins" fill="#0A0A0A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-sm font-bold text-[#0A0A0A] mb-1">Check-ins by Entry Method</h3>
            <p className="text-xs text-zinc-500 mb-5">
              Self check-ins vs. walk-in day passes vs. staff assisted ({periodMode === 'all' ? 'All Time' : periodMode === 'month' ? formatMonthLabel(selectedMonth) : selectedDate})
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredAttChartData}>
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
            <p className="text-xs text-zinc-500 mb-5">Current coaching roster (member requests and admin assignments)</p>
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

  // 3. FINANCIALS
  return (
    <div className="space-y-6">
      <PageHeader
        title="Revenue & Financials"
        subtitle="Verified subscription income and walk-in day pass ledger."
        action={
          <Button variant="secondary" onClick={handleExportCsv}>
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </Button>
        }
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
                <th className="px-6 py-3">Reference & Date</th>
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
                  <td className="px-6 py-3.5">
                    <p className="font-mono-num text-xs font-semibold text-[#0A0A0A]">{p.referenceNumber}</p>
                    <p className="text-[11px] text-zinc-500 font-mono-num">{p.verifiedAt || p.dateSubmitted}</p>
                  </td>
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

import { useState } from 'react';
import {
  LayoutDashboard,
  CreditCard,
  Users,
  Dumbbell,
  ClipboardCheck,
  CalendarClock,
  UserCheck,
  Wrench,
  Settings,
  BarChart3,
  LogOut,
  Menu,
  X,
  Lock,
  RotateCcw,
  User,
  Bell,
  UserCog,
} from 'lucide-react';
import { useStore } from '../../services/store';

const DEMO_ACCOUNTS = [
  { label: 'Member (Active)', email: 'member@gym.com' },
  { label: 'Member (Pending)', email: 'pending@gym.com' },
  { label: 'Staff', email: 'staff@gym.com' },
  { label: 'Trainer', email: 'trainer@gym.com' },
  { label: 'Admin', email: 'admin@gym.com' },
  { label: 'Owner', email: 'owner@gym.com' },
];

export default function AppShell({ activeTab, setActiveTab, children }) {
  const { state, currentUser, logout, switchDemoUser, resetDemoData, markAllNotificationsRead } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const pendingPayments = state.payments.filter((p) => p.status === 'PENDING').length;
  const pendingEnrollments = state.enrollments.filter(
    (e) => e.trainerId === currentUser?.id && e.status === 'PENDING'
  ).length;

  const userNotifs = (state.notifications || []).filter((n) => !n.userId || n.userId === currentUser?.id);
  const unreadCount = userNotifs.filter((n) => !n.read).length;

  const getNavItems = () => {
    switch (currentUser?.role) {
      case 'MEMBER':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'payments', label: 'Payments', icon: CreditCard },
          { id: 'workout', label: 'AI Workout Program', icon: Dumbbell, lockWhenPending: true },
          { id: 'coaches', label: 'Trainer Enrollment', icon: CalendarClock, lockWhenPending: true },
          { id: 'profile', label: 'Profile Settings', icon: User },
        ];
      case 'STAFF':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
          { id: 'payments', label: 'Payments', icon: CreditCard, badge: pendingPayments || null },
          { id: 'members', label: 'Members', icon: Users },
          { id: 'schedules', label: 'Trainer Schedules', icon: CalendarClock },
          { id: 'profile', label: 'Profile Settings', icon: User },
        ];
      case 'TRAINER':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'requests', label: 'Client Requests', icon: UserCheck, badge: pendingEnrollments || null },
          { id: 'clients', label: 'Active Clients', icon: Users },
          { id: 'schedule', label: 'Trainer Schedules', icon: CalendarClock },
          { id: 'profile', label: 'Profile Settings', icon: User },
        ];
      case 'OWNER':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'financials', label: 'Payments', icon: CreditCard },
          { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
          { id: 'equipment', label: 'Gym Equipment', icon: Wrench },
          { id: 'profile', label: 'Profile Settings', icon: User },
        ];
      case 'ADMIN':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { type: 'divider', label: 'Operational Tasks' },
          { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
          { id: 'payments', label: 'Payments', icon: CreditCard, badge: pendingPayments || null },
          { id: 'members', label: 'Members', icon: Users },
          { id: 'schedules', label: 'Trainer Schedules', icon: CalendarClock },
          { type: 'divider', label: 'System Admin Tasks' },
          { id: 'equipment', label: 'Gym Equipment', icon: Wrench },
          { id: 'settings', label: 'System Settings', icon: Settings },
          { id: 'personnel', label: 'Staff Accounts', icon: UserCog },
          { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
          { type: 'divider', label: 'Account' },
          { id: 'profile', label: 'Profile Settings', icon: User },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();
  const isPendingMember = currentUser?.role === 'MEMBER' && currentUser?.status !== 'ACTIVE';

  const handleNavClick = (item) => {
    setActiveTab(item.id);
    setMobileOpen(false);
  };

  const renderNavList = () =>
    navItems.map((item, idx) => {
      if (item.type === 'divider') {
        return (
          <div key={`div-${idx}`} className="pt-4 pb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            {item.label}
          </div>
        );
      }
      const Icon = item.icon;
      const isActive = activeTab === item.id;
      const locked = isPendingMember && item.lockWhenPending;
      return (
        <button
          key={item.id}
          onClick={() => handleNavClick(item)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
            isActive ? 'bg-[#0A0A0A] text-white' : 'text-zinc-600 hover:text-[#0A0A0A] hover:bg-zinc-100'
          }`}
        >
          <span className="flex items-center gap-2.5 truncate">
            <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#CC0000]' : ''}`} />
            <span className="truncate">{item.label}</span>
          </span>
          {locked ? (
            <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          ) : item.badge ? (
            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#CC0000] text-white leading-none">
              {item.badge}
            </span>
          ) : null}
        </button>
      );
    });

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F7]">
      {/* Top Bar with Demo Switcher + Notifications */}
      <div className="bg-[#0A0A0A] text-zinc-300 border-b border-zinc-800 px-4 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mr-1">
              Demo:
            </span>
            {DEMO_ACCOUNTS.map((acc) => {
              const active = currentUser?.email === acc.email;
              return (
                <button
                  key={acc.email}
                  onClick={() => {
                    switchDemoUser(acc.email);
                    setActiveTab('dashboard');
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                    active ? 'bg-[#CC0000] text-white' : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                  }`}
                >
                  {acc.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => {
                setNotifOpen((v) => !v);
                if (!notifOpen && unreadCount > 0) markAllNotificationsRead();
              }}
              className="relative p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-3.5 h-3.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#CC0000]" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-9 w-72 bg-white text-[#0A0A0A] border border-zinc-200 rounded-xl shadow-xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
                  <span className="text-xs font-bold">Notifications</span>
                  <button
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] text-zinc-500 hover:text-[#0A0A0A] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                  {userNotifs.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-3 text-center">No notifications.</p>
                  ) : (
                    userNotifs.map((n) => (
                      <div key={n.id} className="p-2 rounded-lg bg-zinc-50 border border-zinc-100">
                        <p className="text-xs font-semibold">{n.title}</p>
                        <p className="text-[11px] text-zinc-500 mt-0.5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            <button
              onClick={resetDemoData}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white transition cursor-pointer"
              title="Sync latest data from database"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Sync Data</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex md:w-64 md:flex-col border-r border-zinc-200 bg-white shrink-0">
          <div className="px-6 py-5 border-b border-zinc-200 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#CC0000] text-white flex items-center justify-center font-bold text-sm tracking-tight">
              FB
            </div>
            <div>
              <div className="text-sm font-bold text-[#0A0A0A] leading-tight">Fitness Brigade</div>
              <div className="text-[11px] text-zinc-500 font-medium">{currentUser?.role} Portal</div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">{renderNavList()}</nav>

          <div className="p-4 border-t border-zinc-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-xs font-bold text-[#0A0A0A]">
                {currentUser?.avatar}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0A0A0A] truncate">{currentUser?.name}</p>
                <p className="text-xs text-zinc-500 truncate">{currentUser?.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 h-9 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 hover:text-[#0A0A0A] transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Header + Drawer */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-zinc-200">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#CC0000] text-white flex items-center justify-center font-bold text-xs">
                FB
              </div>
              <span className="text-sm font-bold text-[#0A0A0A]">Fitness Brigade</span>
            </div>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="p-2 rounded-lg border border-zinc-200 text-zinc-700"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </header>

          {mobileOpen && (
            <div className="md:hidden bg-white border-b border-zinc-200 p-3 space-y-1">
              {renderNavList()}
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-[#CC0000]"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}

          <main className="flex-1 p-5 sm:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

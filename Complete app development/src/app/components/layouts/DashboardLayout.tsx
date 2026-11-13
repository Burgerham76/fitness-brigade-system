import { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback } from '../ui/avatar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  LogOut, LayoutDashboard, Users, ClipboardCheck, Calendar,
  CreditCard, UserPlus, BarChart3, UserCog, Heart, DollarSign,
  Dumbbell, Bell, Shield, User,
} from 'lucide-react';

type NavLink = { kind: 'link'; icon: React.ElementType; label: string; path: string };
type NavDivider = { kind: 'divider' };
type NavSection = { kind: 'section'; label: string };
type NavItem = NavLink | NavDivider | NavSection;

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ?.split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? 'U';

  const roleLabel = () => {
    switch (user?.role) {
      case 'staff': return 'Staff';
      case 'owner': return 'Gym Owner';
      case 'member': return 'Member';
      case 'trainer': return 'Trainer/Instructor';
      case 'admin': return 'System Admin';
      default: return '';
    }
  };

  const getNavItems = (): NavItem[] => {
    const link = (icon: React.ElementType, label: string, path: string): NavLink =>
      ({ kind: 'link', icon, label, path });

    switch (user?.role) {
      case 'staff':
        return [
          link(LayoutDashboard, 'Dashboard', '/dashboard'),
          link(Users, 'Members', '/members'),
          link(ClipboardCheck, 'Attendance', '/attendance'),
          link(Calendar, 'Trainer Schedules', '/schedules'),
          link(CreditCard, 'Payments', '/payments'),
          link(UserPlus, 'Enrollments', '/enrollments'),
        ];
      case 'owner':
        return [
          link(LayoutDashboard, 'Dashboard', '/dashboard'),
          link(BarChart3, 'Reports & Analytics', '/analytics'),
          link(DollarSign, 'Revenue & Financials', '/financials'),
        ];
      case 'member':
        return [
          link(Heart, 'My Membership', '/dashboard'),
          link(DollarSign, 'Pay Now', '/pay'),
          link(UserPlus, 'Enroll', '/enroll'),
          link(Dumbbell, 'AI Workout Program', '/workout'),
          link(Bell, 'Notifications', '/notifications'),
        ];
      case 'trainer':
        return [
          link(LayoutDashboard, 'Dashboard', '/dashboard'),
          link(Calendar, 'My Schedule', '/schedule'),
          link(UserPlus, 'Enrollment Requests', '/requests'),
          link(Users, 'Active Clients', '/clients'),
        ];
      case 'admin':
        return [
          link(Shield, 'Dashboard', '/dashboard'),
          link(Users, 'Members', '/members'),
          link(ClipboardCheck, 'Attendance', '/attendance'),
          link(Calendar, 'Trainer Schedules', '/schedules'),
          link(CreditCard, 'Payments', '/payments'),
          link(UserPlus, 'Enrollments', '/enrollments'),
          { kind: 'divider' },
          { kind: 'section', label: 'ADMIN' },
          link(UserCog, 'Staff Accounts', '/staff-accounts'),
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();
  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <div className="flex h-screen bg-[#F5F5F5]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#111111] text-white flex flex-col shrink-0">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-xl font-bold text-[#CC0000]">FITNESS BRIGADE</h1>
          <p className="text-sm text-gray-400 mt-1">{user?.name}</p>
          <p className="text-xs text-gray-500">{roleLabel()}</p>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-0.5">
            {navItems.map((item, i) => {
              if (item.kind === 'divider') {
                return (
                  <li key={`divider-${i}`}>
                    <div className="border-t border-gray-700 my-3" />
                  </li>
                );
              }
              if (item.kind === 'section') {
                return (
                  <li key={`section-${i}`}>
                    <p className="px-3 pb-1 text-[10px] font-bold tracking-widest text-gray-500 uppercase">
                      {item.label}
                    </p>
                  </li>
                );
              }
              return (
                <li key={item.path}>
                  <Button
                    variant="ghost"
                    className={`w-full justify-start transition-colors ${
                      isActive(item.path)
                        ? 'bg-[#CC0000]/20 text-[#CC0000]'
                        : 'text-white hover:bg-gray-800 hover:text-[#CC0000]'
                    }`}
                    onClick={() => navigate(item.path)}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.label}
                  </Button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-800">
          <Button
            variant="ghost"
            className="w-full justify-start text-white hover:bg-gray-800"
            onClick={handleLogout}
          >
            <LogOut className="mr-3 h-5 w-5" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main content column */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0">
          <p className="text-sm text-gray-500">
            Welcome back,{' '}
            <span className="font-semibold text-[#111111]">{user?.name}</span>
          </p>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="rounded-full focus:outline-none focus:ring-2 focus:ring-[#CC0000]/40 transition-shadow">
                <Avatar className="h-9 w-9 cursor-pointer">
                  <AvatarFallback className="bg-[#CC0000] text-white text-sm font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem className="cursor-pointer" onClick={() => navigate('/profile')}>
                <User className="mr-2 h-4 w-4" />
                My Profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer text-red-600 focus:text-red-600"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

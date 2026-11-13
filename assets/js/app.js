/* Fitness Brigade — Main Application Orchestrator, Mobile Navigation & Hash Router */
const App = {
  isMobileSidebarOpen: false,

  init() {
    DB.init();

    // Listen for hash routing
    window.addEventListener('hashchange', () => {
      this.closeMobileSidebar();
      this.render();
    });

    // Global click listener for dropdowns and mobile backdrop
    document.addEventListener('click', (e) => {
      const notifBtn = e.target.closest('#notif-toggle-btn');
      const notifDropdown = document.getElementById('notif-dropdown');
      if (notifDropdown && !notifBtn && !e.target.closest('#notif-dropdown')) {
        notifDropdown.classList.add('hidden');
      }

      const avatarBtn = e.target.closest('#avatar-menu-btn');
      const avatarDropdown = document.getElementById('avatar-dropdown');
      if (avatarDropdown && !avatarBtn && !e.target.closest('#avatar-dropdown')) {
        avatarDropdown.classList.add('hidden');
      }
    });

    // Default route check
    if (!window.location.hash || window.location.hash === '#') {
      const user = Auth.getSession();
      window.location.hash = user ? '#/dashboard' : '#/login';
    } else {
      this.render();
    }
  },

  render() {
    const appEl = document.getElementById('app');
    if (!appEl) return;

    const hash = window.location.hash || '#/dashboard';
    const user = Auth.getCurrentUser();

    // 1. Unauthenticated or Login Route
    if (hash === '#/login' || !user) {
      if (user && hash === '#/login') {
        window.location.hash = '#/dashboard';
        return;
      }
      appEl.innerHTML = LoginView.render();
      if (window.lucide) lucide.createIcons();
      return;
    }

    // 2. Route Dispatcher
    let contentHtml = '';

    if (hash === '#/dashboard') {
      if (user.role === 'MEMBER') contentHtml = MemberView.renderDashboard(user);
      else if (user.role === 'STAFF') contentHtml = StaffView.renderDashboard(user);
      else if (user.role === 'ADMIN') contentHtml = AdminView.renderDashboard(user);
      else if (user.role === 'OWNER') contentHtml = OwnerView.renderDashboard(user);
      else if (user.role === 'TRAINER') contentHtml = TrainerView.renderDashboard(user);
    } 
    // Shared Profile Settings
    else if (hash === '#/profile') {
      contentHtml = ProfileView.render(user);
    }
    // Member Routes
    else if (hash === '#/pay') {
      contentHtml = MemberView.renderPayOnline(user);
    } else if (hash === '#/ai-workout') {
      contentHtml = MemberView.renderAIWorkout(user);
    } else if (hash === '#/enroll') {
      contentHtml = MemberView.renderEnrollment(user);
    }
    // Trainer Dedicated Routes
    else if (hash === '#/requests') {
      contentHtml = TrainerView.renderRequests(user);
    } else if (hash === '#/clients') {
      contentHtml = TrainerView.renderClients(user);
    } else if (hash === '#/schedule') {
      contentHtml = TrainerView.renderSchedule(user);
    }
    // Staff & Admin Operational Routes (Unified Naming)
    else if (hash === '#/attendance') {
      contentHtml = StaffView.renderAttendance();
    } else if (hash === '#/payments') {
      if (user.role === 'OWNER') contentHtml = OwnerView.renderFinancials();
      else if (user.role === 'MEMBER') contentHtml = MemberView.renderPayOnline(user);
      else contentHtml = StaffView.renderPayments();
    } else if (hash === '#/members') {
      contentHtml = StaffView.renderMembers();
    } else if (hash === '#/schedules') {
      contentHtml = StaffView.renderTrainerSchedules();
    }
    // Admin Management Routes
    else if (hash === '#/equipment') {
      contentHtml = AdminView.renderEquipment();
    } else if (hash === '#/settings') {
      contentHtml = AdminView.renderSettings();
    } else if (hash === '#/staff-accounts') {
      contentHtml = AdminView.renderStaffAccounts();
    }
    // Owner Financial & Analytics Routes
    else if (hash === '#/financials') {
      contentHtml = OwnerView.renderFinancials();
    } else if (hash === '#/analytics') {
      contentHtml = OwnerView.renderAnalytics();
    }
    // Fallback
    else {
      contentHtml = MemberView.renderDashboard(user);
    }

    appEl.innerHTML = this.renderShell(contentHtml, hash, user);
    if (window.lucide) lucide.createIcons();
  },

  renderShell(contentHtml, activeHash, user) {
    const navLinks = this.getNavLinks(user);
    const notifications = DB.get('fb_notifications') || [];
    const userNotifs = notifications.filter(n => !n.userId || n.userId === user.id);
    const unreadCount = userNotifs.filter(n => !n.read).length;

    return `
      <div class="flex h-screen overflow-hidden bg-[#F5F5F5]">
        <!-- ── Mobile Backdrop (When Drawer is Open) ── -->
        <div 
          id="mobile-drawer-backdrop" 
          onclick="App.closeMobileSidebar()" 
          class="fixed inset-0 z-40 bg-black/60 lg:hidden transition-opacity duration-300 ${this.isMobileSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}"
        ></div>

        <!-- ── Left Sidebar (Matching Figma #111111 dark layout, Responsive Drawer on Mobile) ── -->
        <aside 
          id="main-sidebar" 
          class="fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#111111] text-white flex flex-col justify-between p-4 shrink-0 transition-transform duration-300 transform ${this.isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}"
        >
          <div>
            <!-- Brand Block at Top -->
            <div class="px-3 py-3 mb-4 border-b border-neutral-800 flex items-center justify-between">
              <a href="#/dashboard" onclick="App.closeMobileSidebar()" class="block">
                <span class="text-[#CC0000] text-[10px] font-black tracking-[0.25em] uppercase block">FITNESS</span>
                <div class="text-white font-black text-xl tracking-wider uppercase leading-tight">BRIGADE</div>
                <div class="text-xs text-neutral-400 font-medium mt-1.5 flex items-center gap-1.5">
                  <span class="truncate max-w-[120px]">${UI.escapeHtml(user.name)}</span>
                  <span class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${user.status === 'ACTIVE' ? 'bg-emerald-950 text-emerald-400' : 'bg-neutral-800 text-neutral-400'}">${user.role}</span>
                </div>
              </a>
              <!-- Mobile Close Button -->
              <button onclick="App.closeMobileSidebar()" class="lg:hidden text-neutral-400 hover:text-white p-1">
                <i data-lucide="x" class="w-5 h-5"></i>
              </button>
            </div>

            <!-- Unified Navigation Menu -->
            <nav class="space-y-1">
              ${navLinks.map(link => {
                if (link.type === 'divider') {
                  return `<div class="px-3 pt-4 pb-1 text-[10px] uppercase font-black tracking-widest text-neutral-500">${UI.escapeHtml(link.label)}</div>`;
                }

                const isActive = activeHash === link.hash || (link.hash !== '#/dashboard' && activeHash.startsWith(link.hash));
                const activeClass = isActive 
                  ? 'bg-red-950/50 text-[#CC0000] border-l-2 border-[#CC0000] rounded-r-lg font-bold' 
                  : 'text-neutral-300 hover:text-white hover:bg-neutral-900 rounded-lg font-medium';

                const isLocked = user.role === 'MEMBER' && user.status !== 'ACTIVE' && link.lockedForPending;

                return `
                  <a 
                    href="${isLocked ? 'javascript:void(0);' : link.hash}" 
                    onclick="${isLocked ? `UI.showLockwallModal('${UI.escapeHtml(link.label)}')` : 'App.closeMobileSidebar()'}"
                    class="py-2.5 px-3 transition flex items-center justify-between text-xs ${activeClass} ${isLocked ? 'opacity-50' : ''}"
                  >
                    <div class="flex items-center gap-3">
                      <i data-lucide="${link.icon}" class="w-4 h-4 shrink-0"></i>
                      <span>${UI.escapeHtml(link.label)}</span>
                    </div>
                    ${isLocked ? `
                      <i data-lucide="lock" class="w-3.5 h-3.5 text-neutral-500"></i>
                    ` : link.badge ? `
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#CC0000] text-white">${link.badge}</span>
                    ` : ''}
                  </a>
                `;
              }).join('')}
            </nav>
          </div>

          <!-- Bottom Pinned Sign Out -->
          <div class="pt-4 border-t border-neutral-800 space-y-2">
            <button onclick="Auth.logout()" class="w-full py-2.5 px-3 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition flex items-center gap-3 text-xs font-medium">
              <i data-lucide="log-out" class="w-4 h-4"></i>
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        <!-- ── Main Content Area ── -->
        <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
          <!-- Top Header Bar -->
          <header class="h-16 bg-white border-b border-neutral-200 px-4 sm:px-8 flex justify-between items-center shrink-0 z-20">
            <!-- Left: Mobile Menu Button & Greeting -->
            <div class="flex items-center gap-3">
              <button 
                onclick="App.toggleMobileSidebar()" 
                class="lg:hidden p-2 text-neutral-600 hover:text-neutral-900 rounded-xl hover:bg-neutral-100 transition"
                aria-label="Open Navigation Menu"
              >
                <i data-lucide="menu" class="w-5 h-5"></i>
              </button>
              <div class="text-xs sm:text-sm font-semibold text-neutral-700 truncate">
                Welcome back, <span class="font-bold text-[#111111]">${UI.escapeHtml(user.name)}</span>
              </div>
            </div>

            <!-- Right Controls: Demo Role Quick-Switcher & Avatar -->
            <div class="flex items-center gap-2 sm:gap-3">
              <!-- Demo Role Quick Switcher (Desktop/Tablet) -->
              <div class="hidden xl:flex items-center bg-neutral-100 rounded-xl p-1 gap-1 text-xs">
                <span class="text-[10px] uppercase font-bold text-neutral-400 px-2 tracking-wider">Demo:</span>
                <button onclick="Auth.quickLogin('usr_admin')" class="px-2 py-1 rounded-lg font-bold transition ${user.role === 'ADMIN' ? 'bg-[#CC0000] text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-900'}">Admin</button>
                <button onclick="Auth.quickLogin('usr_owner')" class="px-2 py-1 rounded-lg font-bold transition ${user.role === 'OWNER' ? 'bg-[#CC0000] text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-900'}">Owner</button>
                <button onclick="Auth.quickLogin('usr_staff')" class="px-2 py-1 rounded-lg font-bold transition ${user.role === 'STAFF' ? 'bg-[#CC0000] text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-900'}">Staff</button>
                <button onclick="Auth.quickLogin('usr_trainer1')" class="px-2 py-1 rounded-lg font-bold transition ${user.role === 'TRAINER' ? 'bg-[#CC0000] text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-900'}">Trainer</button>
                <button onclick="Auth.quickLogin('usr_member1')" class="px-2 py-1 rounded-lg font-bold transition ${user.id === 'usr_member1' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-900'}">Member (Active)</button>
                <button onclick="Auth.quickLogin('usr_member2')" class="px-2 py-1 rounded-lg font-bold transition ${user.id === 'usr_member2' ? 'bg-amber-600 text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-900'}">Member (Pending)</button>
              </div>

              <!-- Notifications Toggle -->
              <div class="relative">
                <button id="notif-toggle-btn" onclick="App.toggleNotifDropdown()" class="relative p-2 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition">
                  <i data-lucide="bell" class="w-5 h-5"></i>
                  ${unreadCount > 0 ? `
                    <span class="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#CC0000] text-white text-[9px] font-bold flex items-center justify-center">
                      ${unreadCount}
                    </span>
                  ` : ''}
                </button>

                <!-- Notifications Dropdown -->
                <div id="notif-dropdown" class="hidden absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-neutral-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
                  <div class="p-3.5 border-b border-neutral-100 flex items-center justify-between bg-neutral-50">
                    <div class="font-bold text-neutral-900 text-xs flex items-center gap-2">
                      <i data-lucide="bell" class="w-4 h-4 text-[#CC0000]"></i> Notifications
                      <span class="text-[10px] px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-700 font-semibold">${unreadCount} unread</span>
                    </div>
                  </div>
                  <div class="max-h-64 overflow-y-auto divide-y divide-neutral-100">
                    ${userNotifs.length === 0 ? `
                      <div class="p-6 text-center text-neutral-400 text-xs">No notifications.</div>
                    ` : userNotifs.map(n => `
                      <div class="p-3 ${n.read ? 'bg-white opacity-70' : 'bg-red-50/40 border-l-2 border-[#CC0000]'} hover:bg-neutral-50 transition">
                        <div class="flex items-start justify-between gap-2">
                          <div class="text-xs font-bold text-neutral-900">${UI.escapeHtml(n.title)}</div>
                          <span class="text-[10px] text-neutral-400">${UI.formatDate(n.timestamp)}</span>
                        </div>
                        <p class="text-xs text-neutral-600 mt-1">${UI.escapeHtml(n.message)}</p>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <!-- Avatar Dropdown Button -->
              <div class="relative">
                <button id="avatar-menu-btn" onclick="App.toggleAvatarDropdown()" class="w-9 h-9 rounded-full bg-[#CC0000] text-white flex items-center justify-center font-bold text-xs tracking-wider shadow hover:scale-105 transition">
                  ${UI.escapeHtml(user.avatar || 'FB')}
                </button>

                <div id="avatar-dropdown" class="hidden absolute right-0 mt-2 w-48 bg-white border border-neutral-200 rounded-xl shadow-xl z-50 py-1 overflow-hidden">
                  <div class="px-4 py-2 border-b border-neutral-100">
                    <div class="text-xs font-bold text-neutral-900">${UI.escapeHtml(user.name)}</div>
                    <div class="text-[10px] text-neutral-500 uppercase">${UI.escapeHtml(user.role)} • ${UI.escapeHtml(user.status || 'Active')}</div>
                  </div>
                  <a href="#/dashboard" class="block px-4 py-2 text-xs text-neutral-700 hover:bg-neutral-50 transition">Dashboard</a>
                  <a href="#/profile" class="block px-4 py-2 text-xs text-neutral-700 hover:bg-neutral-50 transition">Profile Settings</a>
                  <button onclick="Auth.logout()" class="w-full text-left px-4 py-2 text-xs text-[#CC0000] hover:bg-neutral-50 transition border-t border-neutral-100 font-semibold">
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </header>

          <!-- Main Scrollable Canvas (#F5F5F5) -->
          <main class="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-[#F5F5F5]">
            ${contentHtml}
          </main>
        </div>
      </div>
    `;
  },

  // ── Unified, Consistent Sidebar Links Across All Roles ──
  getNavLinks(user) {
    const payments = DB.get('fb_payments') || [];
    const pendingPayments = payments.filter(p => p.status === 'PENDING').length;
    const enrollments = DB.get('fb_enrollments') || [];
    const pendingEnrollments = enrollments.filter(e => (e.trainerId === user.id || e.trainerName === user.name) && e.status === 'PENDING').length;

    if (user.role === 'MEMBER') {
      return [
        { hash: '#/dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
        { hash: '#/pay', label: 'Payments', icon: 'credit-card' },
        { hash: '#/ai-workout', label: 'AI Workout Program', icon: 'sparkles', lockedForPending: true },
        { hash: '#/enroll', label: 'Trainer Enrollment', icon: 'calendar', lockedForPending: true },
        { hash: '#/profile', label: 'Profile Settings', icon: 'user' }
      ];
    }

    if (user.role === 'STAFF') {
      return [
        { hash: '#/dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
        { hash: '#/attendance', label: 'Attendance', icon: 'calendar-check' },
        { hash: '#/payments', label: 'Payments', icon: 'credit-card', badge: pendingPayments || null },
        { hash: '#/members', label: 'Members', icon: 'users' },
        { hash: '#/schedules', label: 'Trainer Schedules', icon: 'calendar' },
        { hash: '#/profile', label: 'Profile Settings', icon: 'user' }
      ];
    }

    if (user.role === 'TRAINER') {
      return [
        { hash: '#/dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
        { hash: '#/requests', label: 'Client Requests', icon: 'user-plus', badge: pendingEnrollments || null },
        { hash: '#/clients', label: 'Active Clients', icon: 'users' },
        { hash: '#/schedule', label: 'Trainer Schedules', icon: 'calendar' },
        { hash: '#/profile', label: 'Profile Settings', icon: 'user' }
      ];
    }

    if (user.role === 'OWNER') {
      return [
        { hash: '#/dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
        { hash: '#/financials', label: 'Payments', icon: 'credit-card' },
        { hash: '#/analytics', label: 'Reports & Analytics', icon: 'line-chart' },
        { hash: '#/equipment', label: 'Gym Equipment', icon: 'wrench' },
        { hash: '#/profile', label: 'Profile Settings', icon: 'user' }
      ];
    }

    if (user.role === 'ADMIN') {
      return [
        { hash: '#/dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
        
        { type: 'divider', label: 'Operational Tasks' },
        { hash: '#/attendance', label: 'Attendance', icon: 'calendar-check' },
        { hash: '#/payments', label: 'Payments', icon: 'credit-card', badge: pendingPayments || null },
        { hash: '#/members', label: 'Members', icon: 'users' },
        { hash: '#/schedules', label: 'Trainer Schedules', icon: 'calendar' },

        { type: 'divider', label: 'System Admin Tasks' },
        { hash: '#/equipment', label: 'Gym Equipment', icon: 'wrench' },
        { hash: '#/settings', label: 'System Settings', icon: 'sliders' },
        { hash: '#/staff-accounts', label: 'Staff Accounts', icon: 'user-cog' },
        
        { type: 'divider', label: 'Account' },
        { hash: '#/profile', label: 'Profile Settings', icon: 'user' }
      ];
    }

    return [];
  },

  toggleMobileSidebar() {
    this.isMobileSidebarOpen = !this.isMobileSidebarOpen;
    const sidebar = document.getElementById('main-sidebar');
    const backdrop = document.getElementById('mobile-drawer-backdrop');

    if (sidebar && backdrop) {
      if (this.isMobileSidebarOpen) {
        sidebar.classList.remove('-translate-x-full');
        sidebar.classList.add('translate-x-0');
        backdrop.classList.remove('opacity-0', 'pointer-events-none');
        backdrop.classList.add('opacity-100', 'pointer-events-auto');
      } else {
        sidebar.classList.add('-translate-x-full');
        sidebar.classList.remove('translate-x-0');
        backdrop.classList.add('opacity-0', 'pointer-events-none');
        backdrop.classList.remove('opacity-100', 'pointer-events-auto');
      }
    }
  },

  closeMobileSidebar() {
    this.isMobileSidebarOpen = false;
    const sidebar = document.getElementById('main-sidebar');
    const backdrop = document.getElementById('mobile-drawer-backdrop');
    if (sidebar && backdrop) {
      sidebar.classList.add('-translate-x-full');
      sidebar.classList.remove('translate-x-0');
      backdrop.classList.add('opacity-0', 'pointer-events-none');
      backdrop.classList.remove('opacity-100', 'pointer-events-auto');
    }
  },

  toggleNotifDropdown() {
    const el = document.getElementById('notif-dropdown');
    if (el) el.classList.toggle('hidden');
  },

  toggleAvatarDropdown() {
    const el = document.getElementById('avatar-dropdown');
    if (el) el.classList.toggle('hidden');
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());

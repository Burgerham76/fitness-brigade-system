/* Fitness Brigade — Gym Owner Executive Portal (Matching Figma OwnerDashboard, RevenueFinancials, and Analytics) */
const OwnerView = {
  financialPeriod: 'monthly', // 'monthly' or 'yearly'
  analyticsRange: 'monthly',

  // ── 1. Executive Dashboard (Figma OwnerDashboard.tsx) ──
  renderDashboard(user) {
    const payments = DB.get('fb_payments') || [];
    const attendance = DB.get('fb_attendance') || [];
    const users = DB.get('fb_users') || [];
    const members = users.filter(u => u.role === 'MEMBER' && !u.isDeleted);
    const activeMembers = members.filter(m => m.status === 'ACTIVE').length;

    const verifiedPayments = payments.filter(p => p.status === 'VERIFIED');
    const onlineRev = verifiedPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const walkIns = attendance.filter(a => a.type === 'WALK_IN');
    const walkInRev = walkIns.reduce((sum, a) => sum + (Number(a.amount) || 200), 0);
    const grossRev = onlineRev + walkInRev;

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Executive Dashboard</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">High-level financial performance, subscriber growth, and facility yield.</p>
          </div>
          <span class="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 w-fit">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            Facility Operations Active
          </span>
        </div>

        <!-- 4 Key Performance Indicator Cards (Figma exact layout) -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <div class="flex items-center justify-between text-neutral-500 text-xs font-semibold">
              <span>Gross Revenue</span>
              <i data-lucide="dollar-sign" class="w-4 h-4 text-[#CC0000]"></i>
            </div>
            <div class="text-2xl sm:text-3xl font-black text-[#111111] mt-2">₱${grossRev.toLocaleString()}</div>
            <div class="text-[11px] text-emerald-600 font-semibold mt-1">+14.2% from previous month</div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <div class="flex items-center justify-between text-neutral-500 text-xs font-semibold">
              <span>Active Members</span>
              <i data-lucide="users" class="w-4 h-4 text-[#CC0000]"></i>
            </div>
            <div class="text-2xl sm:text-3xl font-black text-neutral-900 mt-2">${activeMembers}</div>
            <div class="text-[11px] text-emerald-600 font-semibold mt-1">+6 new members this week</div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <div class="flex items-center justify-between text-neutral-500 text-xs font-semibold">
              <span>Attendance Rate</span>
              <i data-lucide="trending-up" class="w-4 h-4 text-[#CC0000]"></i>
            </div>
            <div class="text-2xl sm:text-3xl font-black text-neutral-900 mt-2">88.4%</div>
            <div class="text-[11px] text-neutral-500 mt-1">Based on active pass holders</div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <div class="flex items-center justify-between text-neutral-500 text-xs font-semibold">
              <span>Walk-in Day Passes</span>
              <i data-lucide="credit-card" class="w-4 h-4 text-[#CC0000]"></i>
            </div>
            <div class="text-2xl sm:text-3xl font-black text-neutral-900 mt-2">₱${walkInRev.toLocaleString()}</div>
            <div class="text-[11px] text-neutral-500 mt-1">${walkIns.length} Day passes logged</div>
          </div>
        </div>

        <!-- Quick Summary & Financial Snapshot (Figma layout) -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <h3 class="font-bold text-base text-neutral-900 mb-1">Financial Stream Split</h3>
            <p class="text-xs text-neutral-500 mb-6">Online member subscriptions vs walk-in day passes</p>

            <div class="space-y-4">
              <div>
                <div class="flex justify-between text-xs font-semibold mb-1.5">
                  <span class="text-neutral-700">Online Subscriptions (GCash/Maya)</span>
                  <span class="font-bold text-neutral-900">₱${onlineRev.toLocaleString()} (${grossRev > 0 ? Math.round((onlineRev / grossRev) * 100) : 0}%)</span>
                </div>
                <div class="w-full bg-neutral-100 h-3 rounded-full overflow-hidden">
                  <div class="bg-[#CC0000] h-full rounded-full" style="width: ${grossRev > 0 ? (onlineRev / grossRev) * 100 : 0}%;"></div>
                </div>
              </div>

              <div>
                <div class="flex justify-between text-xs font-semibold mb-1.5">
                  <span class="text-neutral-700">Walk-in Day Passes (Counter ₱200/pass)</span>
                  <span class="font-bold text-neutral-900">₱${walkInRev.toLocaleString()} (${grossRev > 0 ? Math.round((walkInRev / grossRev) * 100) : 0}%)</span>
                </div>
                <div class="w-full bg-neutral-100 h-3 rounded-full overflow-hidden">
                  <div class="bg-amber-500 h-full rounded-full" style="width: ${grossRev > 0 ? (walkInRev / grossRev) * 100 : 0}%;"></div>
                </div>
              </div>
            </div>

            <div class="mt-8 pt-5 border-t border-neutral-100 flex items-center justify-between">
              <span class="text-xs text-neutral-500">Need detailed payment ledger?</span>
              <a href="#/financials" class="text-xs font-bold text-[#CC0000] hover:underline flex items-center gap-1">
                <span>Open Revenue & Financials</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </a>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 class="font-bold text-base text-neutral-900 mb-1">Equipment Health</h3>
              <p class="text-xs text-neutral-500 mb-4">Gym machines status overview</p>

              <div class="space-y-3">
                ${(DB.get('fb_equipment') || []).slice(0, 4).map(e => `
                  <div class="p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-between text-xs">
                    <span class="font-bold text-neutral-900 truncate max-w-[150px]">${UI.escapeHtml(e.name)}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${e.status === 'Operational' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                      ${UI.escapeHtml(e.status)}
                    </span>
                  </div>
                `).join('')}
              </div>
            </div>
            <a href="#/equipment" class="text-xs font-bold text-[#CC0000] hover:underline pt-4 block">
              View All Equipment Assets →
            </a>
          </div>
        </div>
      </div>
    `;
  },

  // ── 2. Revenue & Financials (Figma RevenueFinancials.tsx) ──
  renderFinancials() {
    const payments = DB.get('fb_payments') || [];
    const verified = payments.filter(p => p.status === 'VERIFIED');

    // Simulated historical ledger matching Figma
    const monthlyList = [
      ...verified,
      { memberName: 'Maria Garcia', amount: 1500, dateSubmitted: '2026-09-24', method: 'GCash', status: 'VERIFIED' },
      { memberName: 'Pedro Santos', amount: 1500, dateSubmitted: '2026-09-22', method: 'Cash', status: 'VERIFIED' },
      { memberName: 'Carlos Mendoza', amount: 1500, dateSubmitted: '2026-09-18', method: 'GCash', status: 'VERIFIED' },
      { memberName: 'Ana Bautista', amount: 1500, dateSubmitted: '2026-09-15', method: 'GCash', status: 'VERIFIED' },
      { memberName: 'Ramon Torres', amount: 1500, dateSubmitted: '2026-09-10', method: 'Cash', status: 'VERIFIED' },
    ];

    const yearlyList = [
      ...monthlyList,
      { memberName: 'Jose Aquino', amount: 15000, dateSubmitted: '2026-08-05', method: 'GCash', status: 'VERIFIED' },
      { memberName: 'Marco Reyes', amount: 15000, dateSubmitted: '2026-07-30', method: 'GCash', status: 'VERIFIED' },
      { memberName: 'Anton dela Cruz', amount: 15000, dateSubmitted: '2026-06-22', method: 'Bank Transfer', status: 'VERIFIED' },
    ];

    const activeList = this.financialPeriod === 'monthly' ? monthlyList : yearlyList;
    const totalRev = activeList.reduce((sum, p) => sum + Number(p.amount), 0);
    const avgTicket = activeList.length > 0 ? Math.round(totalRev / activeList.length) : 0;
    const periodLabel = this.financialPeriod === 'monthly' ? 'September 2026' : 'Fiscal Year 2026';

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Revenue & Financials</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">Detailed financial performance and payment records for ${periodLabel}.</p>
          </div>
          <button onclick="UI.toast('Exporting financial report CSV...', 'info')" class="px-4 py-2.5 bg-white border border-neutral-300 hover:bg-neutral-50 text-neutral-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm">
            <i data-lucide="download" class="w-4 h-4"></i>
            <span>Download CSV</span>
          </button>
        </div>

        <!-- Period Toggle (Monthly vs Yearly) -->
        <div class="inline-flex rounded-xl border border-neutral-200 bg-white p-1">
          <button 
            onclick="OwnerView.setFinancialPeriod('monthly')" 
            class="px-4 py-1.5 rounded-lg text-xs font-bold transition ${this.financialPeriod === 'monthly' ? 'bg-[#CC0000] text-white' : 'text-neutral-600 hover:text-neutral-900'}"
          >
            Monthly View
          </button>
          <button 
            onclick="OwnerView.setFinancialPeriod('yearly')" 
            class="px-4 py-1.5 rounded-lg text-xs font-bold transition ${this.financialPeriod === 'yearly' ? 'bg-[#CC0000] text-white' : 'text-neutral-600 hover:text-neutral-900'}"
          >
            Yearly View
          </button>
        </div>

        <!-- 3 Financial Stat Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <span class="text-xs text-neutral-500 font-semibold">Total Revenue Collected</span>
            <div class="text-3xl font-black text-[#111111] mt-2">₱${totalRev.toLocaleString()}</div>
            <p class="text-xs text-neutral-500 mt-1">Confirmed income in ${periodLabel}</p>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <span class="text-xs text-neutral-500 font-semibold">Total Transactions</span>
            <div class="text-3xl font-black text-[#111111] mt-2">${activeList.length}</div>
            <p class="text-xs text-neutral-500 mt-1">Verified payments processed</p>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <span class="text-xs text-neutral-500 font-semibold">Average Ticket Value</span>
            <div class="text-3xl font-black text-[#111111] mt-2">₱${avgTicket.toLocaleString()}</div>
            <p class="text-xs text-neutral-500 mt-1">Average fee per subscriber</p>
          </div>
        </div>

        <!-- Financial Ledger Table -->
        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <h3 class="font-bold text-base text-neutral-900 mb-4">Confirmed Income Ledger</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-neutral-200 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th class="pb-3">Member Name</th>
                  <th class="pb-3">Amount Paid</th>
                  <th class="pb-3">Transaction Date</th>
                  <th class="pb-3">Payment Channel</th>
                  <th class="pb-3 text-right">Verification Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100">
                ${activeList.map(p => `
                  <tr class="hover:bg-neutral-50/60 transition">
                    <td class="py-3.5 font-bold text-neutral-900">${UI.escapeHtml(p.memberName)}</td>
                    <td class="py-3.5 font-bold font-mono text-neutral-900">₱${Number(p.amount).toLocaleString()}</td>
                    <td class="py-3.5 text-neutral-500 font-mono">${UI.formatDate(p.dateSubmitted)}</td>
                    <td class="py-3.5 text-neutral-700 font-semibold">${UI.escapeHtml(p.method || 'GCash')}</td>
                    <td class="py-3.5 text-right">
                      <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Confirmed</span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  setFinancialPeriod(p) {
    this.financialPeriod = p;
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  // ── 3. Reports & Analytics (Figma Analytics.tsx) ──
  renderAnalytics() {
    const registrations = [
      { month: 'Jan', count: 25 }, { month: 'Feb', count: 30 }, { month: 'Mar', count: 28 },
      { month: 'Apr', count: 35 }, { month: 'May', count: 38 }, { month: 'Jun', count: 32 },
      { month: 'Jul', count: 40 }, { month: 'Aug', count: 42 }, { month: 'Sep', count: 38 },
      { month: 'Oct', count: 45 }, { month: 'Nov', count: 48 }, { month: 'Dec', count: 50 },
    ];

    const attendanceDays = [
      { day: 'Mon', count: 65 }, { day: 'Tue', count: 72 }, { day: 'Wed', count: 68 },
      { day: 'Thu', count: 70 }, { day: 'Fri', count: 75 }, { day: 'Sat', count: 82 },
      { day: 'Sun', count: 60 }
    ];

    const trainerLeaderboard = [
      { rank: 1, name: 'Coach Ana', type: 'Personal Training', count: 45 },
      { rank: 2, name: 'Coach Mike', type: 'Taekwondo', count: 38 },
      { rank: 3, name: 'Coach Sarah', type: 'Zumba & Cardio', count: 35 },
      { rank: 4, name: 'Coach John', type: 'Strength & Powerlifting', count: 28 },
    ];

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Reports & Analytics</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">Analyze gym member trends, peak attendance days, and coach performance.</p>
          </div>
          <button onclick="UI.toast('Exporting PDF Analytics Report...', 'info')" class="px-4 py-2.5 bg-white border border-neutral-300 hover:bg-neutral-50 text-neutral-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm">
            <i data-lucide="download" class="w-4 h-4"></i>
            <span>Download PDF Report</span>
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Member Growth Bar Chart -->
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <h3 class="font-bold text-base text-neutral-900 mb-1">New Member Registrations (12 Months)</h3>
            <p class="text-xs text-neutral-500 mb-6">Monthly customer acquisition trajectory</p>

            <div class="h-56 flex items-end justify-between gap-2 border-b border-neutral-200 pb-3">
              ${registrations.map(r => `
                <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                  <span class="text-[9px] text-neutral-400 group-hover:text-red-600 font-bold">${r.count}</span>
                  <div class="w-full bg-[#CC0000] hover:bg-[#B30000] rounded-t-lg transition-all" style="height: ${(r.count / 50) * 100}%;"></div>
                  <span class="text-[10px] text-neutral-500 font-medium">${r.month}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Attendance by Day Bar Chart -->
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <h3 class="font-bold text-base text-neutral-900 mb-1">Facility Attendance Volume by Day</h3>
            <p class="text-xs text-neutral-500 mb-6">Peak visitor volume across days of the week</p>

            <div class="h-56 flex items-end justify-between gap-3 border-b border-neutral-200 pb-3">
              ${attendanceDays.map(d => `
                <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                  <span class="text-[10px] text-neutral-400 font-bold group-hover:text-neutral-900">${d.count}</span>
                  <div class="w-full bg-neutral-900 hover:bg-[#CC0000] rounded-t-lg transition-all" style="height: ${(d.count / 90) * 100}%;"></div>
                  <span class="text-[10px] text-neutral-600 font-bold">${d.day}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Coach Enrollment Leaderboard (Figma table) -->
        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <h3 class="font-bold text-base text-neutral-900 mb-4">Trainer Enrollment Popularity</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-neutral-200 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th class="pb-3">Rank</th>
                  <th class="pb-3">Trainer Name</th>
                  <th class="pb-3">Specialty Program</th>
                  <th class="pb-3 text-right">Active Enrollments</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100">
                ${trainerLeaderboard.map(t => `
                  <tr>
                    <td class="py-3.5 font-bold font-mono text-neutral-900">#${t.rank}</td>
                    <td class="py-3.5 font-bold text-neutral-900">${t.name}</td>
                    <td class="py-3.5 text-neutral-600">${t.type}</td>
                    <td class="py-3.5 text-right font-black font-mono text-[#CC0000]">${t.count} Trainees</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }
};

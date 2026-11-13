/* Fitness Brigade — Staff Operations (Attendance, Walk-in Pass, Payments Verification, Member Roster CRUD, Trainer Schedules Timetable) */
const StaffView = {
  attendanceFilter: 'ALL',
  memberSearchQuery: '',
  selectedTrainerId: 'usr_trainer1',
  timeSlots: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM'],
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],

  // ── 1. Staff Dashboard ──
  renderDashboard(user) {
    const users = DB.get('fb_users') || [];
    const members = users.filter(u => u.role === 'MEMBER' && !u.isDeleted);
    const activeMembers = members.filter(m => m.status === 'ACTIVE').length;
    const pendingMembers = members.filter(m => m.status === 'PENDING').length;

    const attendance = DB.get('fb_attendance') || [];
    const today = new Date().toISOString().split('T')[0];
    const todayVisits = attendance.filter(a => (a.timestamp || '').startsWith(today));

    const walkInsToday = todayVisits.filter(a => a.type === 'WALK_IN');
    const walkInRevenue = walkInsToday.reduce((sum, a) => sum + (Number(a.amount) || 200), 0);

    const payments = DB.get('fb_payments') || [];
    const pendingPayments = payments.filter(p => p.status === 'PENDING').length;

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Staff Front-Desk Portal</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">Logged in as <strong>${UI.escapeHtml(user.name)}</strong> • Monitor check-ins, log walk-ins, and verify GCash receipts.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <button onclick="StaffView.openWalkInModal()" class="px-4 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-sm">
              <i data-lucide="user-plus" class="w-4 h-4"></i>
              <span>+ Log Walk-in Pass</span>
            </button>
            <a href="#/payments" class="px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-sm">
              <i data-lucide="credit-card" class="w-4 h-4"></i>
              <span>Verify Payments (${pendingPayments})</span>
            </a>
          </div>
        </div>

        <!-- Metric Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Today's Check-ins</span>
            <div class="text-2xl sm:text-3xl font-black text-neutral-900 mt-1">${todayVisits.length} Visits</div>
            <div class="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <i data-lucide="activity" class="w-3.5 h-3.5"></i> Live facility counter
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Walk-in Passes</span>
            <div class="text-2xl sm:text-3xl font-black text-neutral-900 mt-1">${walkInsToday.length} Guests</div>
            <div class="text-[11px] text-neutral-500 mt-1">₱${walkInRevenue.toLocaleString()} collected today</div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Active Members</span>
            <div class="text-2xl sm:text-3xl font-black text-neutral-900 mt-1">${activeMembers} Members</div>
            <div class="text-[11px] text-amber-600 font-semibold mt-1">${pendingMembers} pending payment</div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Pending Approvals</span>
            <div class="text-2xl sm:text-3xl font-black text-[#CC0000] mt-1">${pendingPayments} Receipts</div>
            <div class="text-[11px] text-neutral-500 mt-1">Awaiting staff verification</div>
          </div>
        </div>

        <!-- Live Feeds Row -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="font-bold text-base text-neutral-900">Recent Facility Check-ins</h3>
                <p class="text-xs text-neutral-500">Live stream of phone self check-ins and walk-ins</p>
              </div>
              <a href="#/attendance" class="text-xs font-bold text-[#CC0000] hover:underline flex items-center gap-1">
                <span>View Full Attendance</span>
                <i data-lucide="chevron-right" class="w-4 h-4"></i>
              </a>
            </div>

            <div class="space-y-2">
              ${attendance.slice(0, 5).map(a => `
                <div class="p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-between text-xs">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg ${a.type === 'WALK_IN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'} flex items-center justify-center font-bold text-[11px]">
                      ${a.type === 'WALK_IN' ? 'WP' : 'SC'}
                    </div>
                    <div>
                      <div class="font-bold text-neutral-900">${UI.escapeHtml(a.name)}</div>
                      <div class="text-[10px] text-neutral-500">${UI.escapeHtml(a.plan || 'Day Pass')} • ${UI.formatTime(a.timestamp)}</div>
                    </div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-[10px] font-bold ${a.type === 'WALK_IN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}">
                    ${a.type === 'WALK_IN' ? 'Walk-in Pass' : a.type === 'STAFF_MANUAL' ? 'Staff Check-in' : 'Self Check-in'}
                  </span>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="font-bold text-base text-neutral-900">Pending Approvals</h3>
                <p class="text-xs text-neutral-500">${pendingPayments} receipts waiting</p>
              </div>
              <a href="#/payments" class="text-xs font-bold text-[#CC0000] hover:underline">View All</a>
            </div>

            <div class="space-y-3">
              ${payments.filter(p => p.status === 'PENDING').slice(0, 4).map(p => `
                <div class="p-3 bg-red-50/40 rounded-xl border border-red-200 text-xs">
                  <div class="flex items-center justify-between font-bold text-neutral-900">
                    <span>${UI.escapeHtml(p.memberName)}</span>
                    <span class="text-[#CC0000]">₱${Number(p.amount).toLocaleString()}</span>
                  </div>
                  <div class="text-[10px] text-neutral-500 font-mono mt-0.5">${UI.escapeHtml(p.referenceNumber)}</div>
                  <div class="mt-2.5 flex items-center gap-2">
                    <button onclick="StaffView.verifyPayment('${p.id}', '${UI.escapeHtml(p.memberName)}')" class="flex-1 py-1.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-[10px] font-bold rounded-lg transition shadow-sm">
                      Verify & Activate
                    </button>
                  </div>
                </div>
              `).join('') || `
                <div class="p-6 text-center text-xs text-neutral-400">All member payments are up to date.</div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // ── 2. Attendance & Walk-in Pass System ──
  renderAttendance() {
    const attendance = DB.get('fb_attendance') || [];
    const settings = DB.get('fb_settings') || { dayPassFee: 200 };

    const filtered = attendance.filter(a => {
      if (this.attendanceFilter === 'SELF_CHECKIN' && a.type !== 'SELF_CHECKIN') return false;
      if (this.attendanceFilter === 'WALK_IN' && a.type !== 'WALK_IN') return false;
      if (this.attendanceFilter === 'STAFF_MANUAL' && a.type !== 'STAFF_MANUAL') return false;
      return true;
    });

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Attendance</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">
              Supports member phone self check-in verification, walk-in day pass logging, and manual assisted check-ins.
            </p>
          </div>
          <button onclick="StaffView.openWalkInModal()" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm">
            <i data-lucide="user-plus" class="w-4 h-4"></i>
            <span>+ Log Walk-in Pass (₱${(settings.dayPassFee || 200).toLocaleString()})</span>
          </button>
        </div>

        <!-- Manual Member Search Card -->
        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-sm text-neutral-900 flex items-center gap-2">
              <i data-lucide="search" class="w-4 h-4 text-[#CC0000]"></i>
              Manual Member Assisted Check-in
            </h3>
            <span class="text-[10px] text-neutral-400">Search active member roster</span>
          </div>

          <div class="relative">
            <input 
              type="text" 
              id="manual-member-search" 
              placeholder="Search member by full name or email (e.g. Juan dela Cruz)..." 
              class="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-xs outline-none focus:ring-2 focus:ring-[#CC0000] bg-neutral-50"
              onkeyup="StaffView.handleManualSearch(this.value)"
            />
          </div>

          <div id="manual-search-results" class="mt-3 space-y-2 hidden"></div>
        </div>

        <!-- Attendance Feed & Filter Tabs -->
        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-100">
            <div class="flex items-center gap-2 overflow-x-auto">
              <button onclick="StaffView.filterAttendance('ALL')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${this.attendanceFilter === 'ALL' ? 'bg-[#CC0000] text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}">All Check-ins (${attendance.length})</button>
              <button onclick="StaffView.filterAttendance('SELF_CHECKIN')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${this.attendanceFilter === 'SELF_CHECKIN' ? 'bg-[#CC0000] text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}">Self Check-ins</button>
              <button onclick="StaffView.filterAttendance('WALK_IN')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${this.attendanceFilter === 'WALK_IN' ? 'bg-[#CC0000] text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}">Walk-in Passes</button>
              <button onclick="StaffView.filterAttendance('STAFF_MANUAL')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${this.attendanceFilter === 'STAFF_MANUAL' ? 'bg-[#CC0000] text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}">Staff Assisted</button>
            </div>
            <span class="text-xs text-neutral-400 font-mono">${filtered.length} Records</span>
          </div>

          <div class="overflow-x-auto mt-4">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-neutral-200 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th class="pb-3">Attendee Name</th>
                  <th class="pb-3">Check-in Method</th>
                  <th class="pb-3">Pass Type</th>
                  <th class="pb-3">Amount Collected</th>
                  <th class="pb-3">Timestamp</th>
                  <th class="pb-3">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100">
                ${filtered.length === 0 ? `
                  <tr><td colspan="6" class="py-8 text-center text-neutral-400">No attendance records found matching filter.</td></tr>
                ` : filtered.map(a => `
                  <tr class="hover:bg-neutral-50/60 transition">
                    <td class="py-3.5 font-bold text-neutral-900">${UI.escapeHtml(a.name)}</td>
                    <td class="py-3.5">
                      ${a.type === 'SELF_CHECKIN' ? `
                        <span class="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px]">
                          <i data-lucide="smartphone" class="w-3.5 h-3.5"></i> Phone Self Check-in
                        </span>
                      ` : a.type === 'WALK_IN' ? `
                        <span class="inline-flex items-center gap-1 text-amber-700 font-semibold text-[11px]">
                          <i data-lucide="user" class="w-3.5 h-3.5"></i> Walk-in Day Pass
                        </span>
                      ` : `
                        <span class="inline-flex items-center gap-1 text-blue-700 font-semibold text-[11px]">
                          <i data-lucide="clipboard-check" class="w-3.5 h-3.5"></i> Staff Assisted
                        </span>
                      `}
                    </td>
                    <td class="py-3.5 text-neutral-700">${UI.escapeHtml(a.plan || 'Day Pass')}</td>
                    <td class="py-3.5 font-mono font-bold text-neutral-900">${a.amount ? `₱${Number(a.amount).toLocaleString()}` : 'Included in Plan'}</td>
                    <td class="py-3.5 text-neutral-500 font-mono">${UI.formatDate(a.timestamp)} • ${UI.formatTime(a.timestamp)}</td>
                    <td class="py-3.5">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${a.type === 'WALK_IN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}">
                        ${UI.escapeHtml(a.status || 'Valid Entry')}
                      </span>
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

  filterAttendance(type) {
    this.attendanceFilter = type;
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  handleManualSearch(query) {
    const resEl = document.getElementById('manual-search-results');
    if (!resEl) return;

    if (!query || query.trim().length < 2) {
      resEl.classList.add('hidden');
      resEl.innerHTML = '';
      return;
    }

    const q = query.trim().toLowerCase();
    const users = DB.get('fb_users') || [];
    const members = users.filter(u => u.role === 'MEMBER' && !u.isDeleted && (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)));

    if (members.length === 0) {
      resEl.classList.remove('hidden');
      resEl.innerHTML = `<div class="p-3 text-xs text-neutral-400 bg-neutral-50 rounded-xl">No members found matching "${UI.escapeHtml(query)}"</div>`;
      return;
    }

    resEl.classList.remove('hidden');
    resEl.innerHTML = members.map(m => `
      <div class="p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-between text-xs">
        <div>
          <span class="font-bold text-neutral-900">${UI.escapeHtml(m.name)}</span>
          <span class="text-neutral-500 ml-2">(${UI.escapeHtml(m.email)})</span>
          <span class="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${m.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
            ${UI.escapeHtml(m.status)}
          </span>
        </div>
        ${m.status === 'ACTIVE' ? `
          <button onclick="StaffView.confirmManualCheckin('${m.id}', '${UI.escapeHtml(m.name)}', '${UI.escapeHtml(m.plan)}')" class="px-3 py-1.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-lg transition shadow-sm">
            Check In Member
          </button>
        ` : `
          <span class="text-xs text-amber-600 font-semibold">Payment Inactive</span>
        `}
      </div>
    `).join('');
  },

  confirmManualCheckin(memberId, name, plan) {
    const attendance = DB.get('fb_attendance') || [];
    attendance.unshift({
      id: "ATT-" + Date.now(),
      userId: memberId,
      name: name,
      type: "STAFF_MANUAL",
      plan: plan || "Monthly",
      timestamp: new Date().toISOString(),
      status: "Staff Verified (Manual)"
    });
    DB.set('fb_attendance', attendance);

    UI.toast(`Manual check-in logged for ${name}!`, 'success');
    const resEl = document.getElementById('manual-search-results');
    if (resEl) resEl.classList.add('hidden');
    const searchInput = document.getElementById('manual-member-search');
    if (searchInput) searchInput.value = '';

    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  openWalkInModal() {
    const settings = DB.get('fb_settings') || { dayPassFee: 200 };
    const fee = settings.dayPassFee || 200;

    const html = `
      <form id="walkin-form" onsubmit="StaffView.handleWalkInSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Walk-in Guest Full Name *</label>
          <input type="text" id="walkin-name" required placeholder="e.g. Michael Tan" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Amount Paid (₱) *</label>
            <input type="number" id="walkin-amount" required value="${fee}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs font-mono font-bold focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Payment Method</label>
            <select id="walkin-method" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="Cash">Cash (Counter)</option>
              <option value="GCash">GCash QR</option>
              <option value="Maya">Maya QR</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Optional Notes</label>
          <input type="text" id="walkin-notes" placeholder="e.g. First time visitor" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>

        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-100">Cancel</button>
          <button type="submit" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Log Day Pass Entry</span>
          </button>
        </div>
      </form>
    `;

    UI.modal('Log Walk-in Day Pass Guest', html, '', 'max-w-md');
  },

  handleWalkInSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('walkin-name').value.trim();
    const amount = Number(document.getElementById('walkin-amount').value) || 200;
    const method = document.getElementById('walkin-method').value;
    const notes = document.getElementById('walkin-notes')?.value || '';

    if (!name) {
      UI.toast('Please provide the walk-in guest name.', 'error');
      return;
    }

    const attendance = DB.get('fb_attendance') || [];
    const newRecord = {
      id: "ATT-WALK-" + Date.now(),
      userId: null,
      name: name,
      type: "WALK_IN",
      plan: "Day Pass",
      amount: amount,
      method: method,
      notes: notes,
      timestamp: new Date().toISOString(),
      status: "Day Pass Paid"
    };

    attendance.unshift(newRecord);
    DB.set('fb_attendance', attendance);

    UI.closeModal();
    UI.toast(`Walk-in day pass logged for ${name} (₱${amount.toLocaleString()})!`, 'success');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  // ── 3. Payments Verification Center ──
  renderPayments() {
    const payments = DB.get('fb_payments') || [];

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <div>
          <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Payments</h1>
          <p class="text-xs sm:text-sm text-neutral-500 mt-1">Review member subscription submissions. Verifying a payment automatically sets the member status to ACTIVE.</p>
        </div>

        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-neutral-200 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th class="pb-3">Member Name</th>
                  <th class="pb-3">Plan</th>
                  <th class="pb-3">Method</th>
                  <th class="pb-3">Amount</th>
                  <th class="pb-3">Reference No.</th>
                  <th class="pb-3">Date Submitted</th>
                  <th class="pb-3">Proof</th>
                  <th class="pb-3">Status</th>
                  <th class="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100">
                ${payments.length === 0 ? `
                  <tr><td colspan="9" class="py-8 text-center text-neutral-400">No payment submissions found.</td></tr>
                ` : payments.map(p => `
                  <tr class="hover:bg-neutral-50/60 transition">
                    <td class="py-3.5 font-bold text-neutral-900">${UI.escapeHtml(p.memberName)}</td>
                    <td class="py-3.5 text-neutral-700">${UI.escapeHtml(p.plan)}</td>
                    <td class="py-3.5 text-neutral-700">${UI.escapeHtml(p.method)}</td>
                    <td class="py-3.5 font-bold font-mono text-neutral-900">₱${Number(p.amount).toLocaleString()}</td>
                    <td class="py-3.5 font-mono text-neutral-600">${UI.escapeHtml(p.referenceNumber)}</td>
                    <td class="py-3.5 text-neutral-500">${UI.formatDate(p.dateSubmitted)}</td>
                    <td class="py-3.5">
                      <button onclick="StaffView.viewReceipt('${p.receiptUrl}')" class="text-xs text-[#CC0000] font-bold hover:underline flex items-center gap-1">
                        <i data-lucide="image" class="w-3.5 h-3.5"></i> Receipt
                      </button>
                    </td>
                    <td class="py-3.5">
                      ${p.status === 'VERIFIED' ? `
                        <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">VERIFIED</span>
                      ` : p.status === 'PENDING' ? `
                        <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">PENDING REVIEW</span>
                      ` : `
                        <span class="px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-bold">REJECTED</span>
                      `}
                    </td>
                    <td class="py-3.5 text-right">
                      ${p.status === 'PENDING' ? `
                        <div class="flex items-center justify-end gap-2">
                          <button onclick="StaffView.verifyPayment('${p.id}', '${UI.escapeHtml(p.memberName)}')" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition shadow-sm flex items-center gap-1">
                            <i data-lucide="check" class="w-3.5 h-3.5"></i> Verify & Activate
                          </button>
                          <button onclick="StaffView.rejectPayment('${p.id}', '${UI.escapeHtml(p.memberName)}')" class="px-2.5 py-1.5 bg-neutral-200 hover:bg-red-100 hover:text-red-700 text-neutral-600 text-xs font-bold rounded-lg transition">
                            Reject
                          </button>
                        </div>
                      ` : `
                        <span class="text-[11px] text-neutral-400">Processed</span>
                      `}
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

  viewReceipt(url) {
    const html = `
      <div class="text-center">
        <img src="${url || 'https://images.unsplash.com/photo-1554415707-9e4466b404c0?auto=format&fit=crop&w=600&q=80'}" class="max-h-96 mx-auto rounded-xl shadow border border-neutral-200" />
      </div>
    `;
    UI.modal('Payment Proof Receipt', html, '', 'max-w-md');
  },

  verifyPayment(paymentId, memberName) {
    const payments = DB.get('fb_payments') || [];
    const payment = payments.find(p => p.id === paymentId);
    if (!payment) return;

    payment.status = 'VERIFIED';
    payment.verifiedAt = new Date().toISOString();
    DB.set('fb_payments', payments);

    const users = DB.get('fb_users') || [];
    const member = users.find(u => u.id === payment.userId || u.name.toLowerCase() === memberName.toLowerCase());

    if (member) {
      member.status = 'ACTIVE';
      const days = payment.plan === 'Yearly' ? 365 : 30;
      member.membershipEnd = DB.getRelativeDate(days);
      DB.set('fb_users', users);

      const notifs = DB.get('fb_notifications') || [];
      notifs.unshift({
        id: 'notif_' + Date.now(),
        userId: member.id,
        title: 'Payment Verified & Pass Activated!',
        message: `Your payment of ₱${Number(payment.amount).toLocaleString()} for ${payment.plan} membership was verified by staff. Your Digital Member Pass is now ACTIVE!`,
        timestamp: new Date().toISOString(),
        read: false
      });
      DB.set('fb_notifications', notifs);
    }

    UI.toast(`Payment verified! ${memberName}'s membership pass is now ACTIVE.`, 'success');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  rejectPayment(paymentId, memberName) {
    const payments = DB.get('fb_payments') || [];
    const payment = payments.find(p => p.id === paymentId);
    if (!payment) return;

    payment.status = 'REJECTED';
    DB.set('fb_payments', payments);

    UI.toast(`Payment for ${memberName} marked as rejected.`, 'info');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  // ── 4. Members CRUD Roster (Read, Update, Delete with Search) ──
  renderMembers() {
    const users = DB.get('fb_users') || [];
    const allMembers = users.filter(u => u.role === 'MEMBER' && !u.isDeleted);

    const q = this.memberSearchQuery.toLowerCase().trim();
    const filteredMembers = allMembers.filter(m => {
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || (m.phone || '').toLowerCase().includes(q);
    });

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Members</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">Directory of registered gym members with search, update, and soft-delete controls.</p>
          </div>
          <div class="flex items-center gap-4">
            <div class="text-xs font-bold text-neutral-500">
              ${allMembers.length} Total Members Registered
            </div>
            <button onclick="StaffView.openCreateMemberModal()" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-sm">
              <i data-lucide="user-plus" class="w-4 h-4"></i>
              <span>+ Create Member</span>
            </button>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <!-- Search Bar -->
          <div class="mb-5 flex items-center justify-between gap-4">
            <div class="relative flex-1 max-w-md">
              <input 
                type="text" 
                placeholder="Search member by name, email, or phone..." 
                value="${UI.escapeHtml(this.memberSearchQuery)}"
                oninput="StaffView.searchMembers(this.value)"
                class="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
              />
            </div>
            <span class="text-xs text-neutral-400 font-mono">${filteredMembers.length} Results</span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-neutral-200 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th class="pb-3">Member Name</th>
                  <th class="pb-3">Email Address</th>
                  <th class="pb-3">Contact Phone</th>
                  <th class="pb-3">Plan</th>
                  <th class="pb-3">Expiry Date</th>
                  <th class="pb-3">Status</th>
                  <th class="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100">
                ${filteredMembers.length === 0 ? `
                  <tr><td colspan="7" class="py-8 text-center text-neutral-400">No members found matching your search.</td></tr>
                ` : filteredMembers.map(m => `
                  <tr class="hover:bg-neutral-50/60 transition">
                    <td class="py-3.5 font-bold text-neutral-900">${UI.escapeHtml(m.name)}</td>
                    <td class="py-3.5 text-neutral-600">${UI.escapeHtml(m.email)}</td>
                    <td class="py-3.5 text-neutral-600 font-mono">${UI.escapeHtml(m.phone || 'N/A')}</td>
                    <td class="py-3.5 font-semibold text-neutral-800">${UI.escapeHtml(m.plan || 'Monthly')}</td>
                    <td class="py-3.5 text-neutral-500">${m.membershipEnd ? UI.formatDate(m.membershipEnd) : 'Pending Activation'}</td>
                    <td class="py-3.5">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${m.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : (m.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800')}">
                        ${UI.escapeHtml(m.status)}
                      </span>
                    </td>
                    <td class="py-3.5 text-right">
                      <div class="flex items-center justify-end gap-2">
                        <button onclick="StaffView.openEditMemberModal('${m.id}')" class="px-3 py-1 rounded-lg border border-neutral-300 text-neutral-700 hover:bg-neutral-100 text-xs font-semibold transition" title="Edit Member">
                          Edit
                        </button>
                        <button onclick="StaffView.deleteMember('${m.id}', '${UI.escapeHtml(m.name)}')" class="px-3 py-1 rounded-lg border border-red-200 text-[#CC0000] hover:bg-red-50 text-xs font-semibold transition flex items-center gap-1" title="Soft Delete">
                          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                          <span>Delete</span>
                        </button>
                      </div>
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

  searchMembers(val) {
    this.memberSearchQuery = val;
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },
  openCreateMemberModal() {
    const html = `
      <form onsubmit="StaffView.handleCreateMemberSave(event)" class="space-y-4 max-h-[70vh] overflow-y-auto px-1">
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Full Name *</label>
          <input type="text" id="create-mem-name" required placeholder="Juan dela Cruz" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Email Address *</label>
            <input type="email" id="create-mem-email" required placeholder="juan@example.com" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Contact Phone *</label>
            <input type="text" id="create-mem-phone" required placeholder="0917-123-4567" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Complete Home Address</label>
          <input type="text" id="create-mem-address" placeholder="Unit #, Street, Barangay, City" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Emergency Contact Name</label>
            <input type="text" id="create-mem-emg-name" placeholder="Parent / Spouse" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Emergency Phone</label>
            <input type="text" id="create-mem-emg-phone" placeholder="0918-987-6543" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Membership Plan</label>
            <select id="create-mem-plan" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="Monthly">Monthly Plan</option>
              <option value="Yearly">Yearly Plan</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Initial Status *</label>
            <select id="create-mem-status" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="ACTIVE">ACTIVE (Paid walk-in)</option>
              <option value="PENDING">PENDING (Awaiting payment)</option>
            </select>
          </div>
        </div>

        <div class="p-3 bg-blue-50 text-blue-800 rounded-xl border border-blue-200 text-[11px] leading-relaxed font-medium">
          <i data-lucide="info" class="w-3.5 h-3.5 inline mr-1 -mt-0.5"></i>
          A temporary password will be auto-generated and an email will be sent to the user.
        </div>

        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 text-xs font-semibold rounded-xl text-neutral-600 hover:bg-neutral-100">Cancel</button>
          <button type="submit" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5">
            <i data-lucide="user-plus" class="w-4 h-4"></i>
            <span>Create Member Account</span>
          </button>
        </div>
      </form>
    `;

    UI.modal('Create New Member', html, '', 'max-w-md');
  },

  handleCreateMemberSave(e) {
    e.preventDefault();
    const users = DB.get('fb_users') || [];
    
    const email = document.getElementById('create-mem-email').value.trim().toLowerCase();
    
    // Check if email already exists
    if (users.some(u => u.email.toLowerCase() === email)) {
      UI.toast('An account with this email already exists!', 'error');
      return;
    }

    const tempPassword = 'TEMP-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const status = document.getElementById('create-mem-status').value;
    
    // Calculate membership end date if setting to ACTIVE
    let membershipEnd = null;
    if (status === 'ACTIVE') {
      const plan = document.getElementById('create-mem-plan').value;
      const end = new Date();
      if (plan === 'Yearly') {
        end.setFullYear(end.getFullYear() + 1);
      } else {
        end.setMonth(end.getMonth() + 1);
      }
      membershipEnd = end.toISOString().split('T')[0];
    }

    const newUser = {
      id: 'usr_' + Date.now(),
      name: document.getElementById('create-mem-name').value.trim(),
      email: email,
      phone: document.getElementById('create-mem-phone').value.trim(),
      address: document.getElementById('create-mem-address').value.trim(),
      emergencyContactName: document.getElementById('create-mem-emg-name').value.trim(),
      emergencyContactPhone: document.getElementById('create-mem-emg-phone').value.trim(),
      password: tempPassword,
      role: 'MEMBER',
      status: status,
      plan: document.getElementById('create-mem-plan').value,
      membershipEnd: membershipEnd,
      assignedTrainerId: null,
      weight: null,
      height: null,
      fitnessGoal: null,
      registeredAt: new Date().toISOString()
    };

    users.push(newUser);
    DB.set('fb_users', users);
    UI.closeModal();
    
    // Show success message (without disclosing the temp password for security)
    UI.toast('Account created! Login credentials have been sent to their email.', 'success');
    
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  openEditMemberModal(memberId) {
    const users = DB.get('fb_users') || [];
    const member = users.find(u => u.id === memberId);
    if (!member) return;

    const html = `
      <form onsubmit="StaffView.handleSaveMemberEdit(event, '${memberId}')" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Full Name *</label>
          <input type="text" id="edit-mem-name" required value="${UI.escapeHtml(member.name)}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Contact Phone</label>
            <input type="text" id="edit-mem-phone" value="${UI.escapeHtml(member.phone || '')}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Membership Plan</label>
            <select id="edit-mem-plan" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="Monthly" ${member.plan === 'Monthly' ? 'selected' : ''}>Monthly</option>
              <option value="Yearly" ${member.plan === 'Yearly' ? 'selected' : ''}>Yearly</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Account Status *</label>
            <select id="edit-mem-status" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="ACTIVE" ${member.status === 'ACTIVE' ? 'selected' : ''}>ACTIVE</option>
              <option value="PENDING" ${member.status === 'PENDING' ? 'selected' : ''}>PENDING</option>
              <option value="EXPIRED" ${member.status === 'EXPIRED' ? 'selected' : ''}>EXPIRED</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Membership End Date</label>
            <input type="date" id="edit-mem-date" value="${member.membershipEnd || ''}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Emergency Contact Name</label>
            <input type="text" id="edit-mem-emg-name" value="${UI.escapeHtml(member.emergencyContactName || '')}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Emergency Contact Phone</label>
            <input type="text" id="edit-mem-emg-phone" value="${UI.escapeHtml(member.emergencyContactPhone || '')}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
        </div>

        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 text-xs font-semibold rounded-xl text-neutral-600 hover:bg-neutral-100">Cancel</button>
          <button type="submit" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Update Member</span>
          </button>
        </div>
      </form>
    `;

    UI.modal(`Edit Member: ${member.name}`, html, '', 'max-w-md');
  },

  handleSaveMemberEdit(e, memberId) {
    e.preventDefault();
    const users = DB.get('fb_users') || [];
    const member = users.find(u => u.id === memberId);
    if (!member) return;

    member.name = document.getElementById('edit-mem-name').value.trim();
    member.phone = document.getElementById('edit-mem-phone').value.trim();
    member.plan = document.getElementById('edit-mem-plan').value;
    member.status = document.getElementById('edit-mem-status').value;
    member.membershipEnd = document.getElementById('edit-mem-date').value || null;
    member.emergencyContactName = document.getElementById('edit-mem-emg-name').value.trim();
    member.emergencyContactPhone = document.getElementById('edit-mem-emg-phone').value.trim();

    DB.set('fb_users', users);
    UI.closeModal();
    UI.toast(`Updated details for ${member.name}!`, 'success');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  deleteMember(memberId, name) {
    if (confirm(`Remove ${name} from the active members roster? (Soft-delete)`)) {
      const users = DB.get('fb_users') || [];
      const member = users.find(u => u.id === memberId);
      if (member) {
        member.isDeleted = true;
        DB.set('fb_users', users);
        UI.toast(`Member ${name} removed from roster.`, 'info');
        if (typeof App !== 'undefined' && App.render) {
          App.render();
        }
      }
    }
  },

  // ── 5. Trainer Schedules Timetable (Interactive, Per-Trainer Toggle on Their Behalf) ──
  renderTrainerSchedules() {
    const trainers = DB.get('fb_trainers') || [];
    const selectedTrainer = trainers.find(t => t.id === this.selectedTrainerId) || trainers[0];

    const schedules = DB.get('fb_trainer_schedules') || {};
    const trainerSchedule = schedules[selectedTrainer.id] || {};

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Trainer Schedules</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">
              Interactive weekly timetable matrix. Staff can toggle and adjust time blocks on the trainer's behalf if they are absent or requested an update.
            </p>
          </div>
          <button onclick="StaffView.saveTrainerSchedule('${selectedTrainer.id}')" class="px-6 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition shadow flex items-center justify-center gap-2">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Save ${selectedTrainer.name}'s Schedule</span>
          </button>
        </div>

        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <!-- Trainer Selector Dropdown -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-100 mb-4">
            <div class="flex items-center gap-3">
              <label class="text-xs font-bold uppercase text-neutral-500">Select Trainer:</label>
              <select 
                onchange="StaffView.changeTrainerSchedule(this.value)" 
                class="px-3.5 py-2 rounded-xl border border-neutral-300 text-xs font-bold text-neutral-900 bg-neutral-50 outline-none focus:ring-2 focus:ring-[#CC0000]"
              >
                ${trainers.map(t => `
                  <option value="${t.id}" ${t.id === selectedTrainer.id ? 'selected' : ''}>
                    ${t.name} (${t.type})
                  </option>
                `).join('')}
              </select>
            </div>

            <div class="flex items-center gap-4 text-xs">
              <span class="flex items-center gap-1.5"><span class="w-3.5 h-3.5 rounded bg-[#CC0000]"></span> Available</span>
              <span class="flex items-center gap-1.5"><span class="w-3.5 h-3.5 rounded bg-white border border-neutral-300"></span> Off-Duty</span>
            </div>
          </div>

          <!-- Weekly Timetable Grid -->
          <div class="overflow-x-auto border border-neutral-200 rounded-xl">
            <table class="w-full border-collapse text-xs">
              <thead>
                <tr class="bg-neutral-50 border-b border-neutral-200">
                  <th class="p-3 text-left font-bold text-neutral-700 w-20 border-r border-neutral-200">Time</th>
                  ${this.days.map(d => `
                    <th class="p-3 text-center font-bold text-neutral-700 border-r last:border-r-0 border-neutral-200 min-w-[85px]">
                      ${d.slice(0, 3)}
                    </th>
                  `).join('')}
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-200">
                ${this.timeSlots.map(time => `
                  <tr>
                    <td class="p-2.5 font-mono font-bold text-neutral-700 bg-neutral-50/50 border-r border-neutral-200">${time}</td>
                    ${this.days.map(day => {
                      const isAvail = (trainerSchedule[day] || []).includes(time);
                      return `
                        <td class="p-0 border-r last:border-r-0 border-neutral-200 text-center">
                          <button 
                            type="button"
                            onclick="StaffView.toggleSlot(this, '${day}', '${time}')"
                            class="w-full h-11 transition font-bold flex items-center justify-center ${isAvail ? 'bg-[#CC0000] text-white hover:bg-red-700' : 'bg-white hover:bg-neutral-100 text-neutral-300'}"
                            data-day="${day}"
                            data-time="${time}"
                            data-avail="${isAvail ? 'true' : 'false'}"
                          >
                            ${isAvail ? '✓' : ''}
                          </button>
                        </td>
                      `;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  changeTrainerSchedule(trainerId) {
    this.selectedTrainerId = trainerId;
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  toggleSlot(btn, day, time) {
    const isAvail = btn.getAttribute('data-avail') === 'true';
    if (isAvail) {
      btn.setAttribute('data-avail', 'false');
      btn.className = 'w-full h-11 transition font-bold flex items-center justify-center bg-white hover:bg-neutral-100 text-neutral-300';
      btn.textContent = '';
    } else {
      btn.setAttribute('data-avail', 'true');
      btn.className = 'w-full h-11 transition font-bold flex items-center justify-center bg-[#CC0000] text-white hover:bg-red-700';
      btn.textContent = '✓';
    }
  },

  saveTrainerSchedule(trainerId) {
    const buttons = document.querySelectorAll('button[data-avail="true"]');
    const newSchedule = {};

    this.days.forEach(d => { newSchedule[d] = []; });

    buttons.forEach(btn => {
      const day = btn.getAttribute('data-day');
      const time = btn.getAttribute('data-time');
      if (day && time && newSchedule[day]) {
        newSchedule[day].push(time);
      }
    });

    const schedules = DB.get('fb_trainer_schedules') || {};
    schedules[trainerId] = newSchedule;
    DB.set('fb_trainer_schedules', schedules);

    UI.toast(`Updated weekly availability schedule for trainer on their behalf!`, 'success');
  }
};

/* Fitness Brigade — Trainer Portal (Dashboard, Interactive Timetable Schedule, Client Requests, Active Clients) */
const TrainerView = {
  timeSlots: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM'],
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],

  // ── 1. Trainer Dashboard ──
  renderDashboard(user) {
    const freshUser = Auth.getCurrentUser() || user;
    const enrollments = DB.get('fb_enrollments') || [];
    const myEnrollments = enrollments.filter(e => e.trainerId === freshUser.id || e.trainerName === freshUser.name);

    const pendingReqs = myEnrollments.filter(e => e.status === 'PENDING').length;
    const activeClients = myEnrollments.filter(e => e.status === 'ACCEPTED').length;

    // Check availability count for today
    const schedules = DB.get('fb_trainer_schedules') || {};
    const mySchedule = schedules[freshUser.id] || {};
    const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const todaySlots = (mySchedule[todayName] || []).length;

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Trainer Dashboard</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">Welcome back, <strong>${UI.escapeHtml(freshUser.name)}</strong> • Floor coverage & student training center.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <a href="#/requests" class="px-4 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-sm">
              <i data-lucide="user-plus" class="w-4 h-4"></i>
              <span>Client Requests (${pendingReqs})</span>
            </a>
            <a href="#/schedule" class="px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-sm">
              <i data-lucide="calendar" class="w-4 h-4"></i>
              <span>My Availability Table</span>
            </a>
          </div>
        </div>

        <!-- Metric Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <div class="flex items-center justify-between pb-2">
              <span class="text-xs font-semibold text-neutral-500">Active Clients</span>
              <i data-lucide="users" class="w-5 h-5 text-[#CC0000]"></i>
            </div>
            <div class="text-3xl font-black text-[#111111] mt-2">${activeClients}</div>
            <p class="text-xs text-neutral-500 mt-1">Currently training under your supervision</p>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <div class="flex items-center justify-between pb-2">
              <span class="text-xs font-semibold text-neutral-500">Pending Requests</span>
              <i data-lucide="alert-circle" class="w-5 h-5 text-[#CC0000]"></i>
            </div>
            <div class="text-3xl font-black text-[#111111] mt-2">${pendingReqs}</div>
            <div class="mt-1">
              ${pendingReqs > 0 ? `
                <span class="inline-block px-2 py-0.5 rounded-full bg-[#CC0000] text-white text-[10px] font-bold">New Submissions</span>
              ` : `
                <span class="text-xs text-neutral-400">All caught up</span>
              `}
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <div class="flex items-center justify-between pb-2">
              <span class="text-xs font-semibold text-neutral-500">Today's Available Slots</span>
              <i data-lucide="clock" class="w-5 h-5 text-[#CC0000]"></i>
            </div>
            <div class="text-3xl font-black text-[#111111] mt-2">${todaySlots} Hours</div>
            <p class="text-xs text-neutral-500 mt-1">${todayName} availability configured</p>
          </div>
        </div>

        <!-- Direct Messaging Link Banner -->
        <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-red-50 text-[#CC0000] flex items-center justify-center shrink-0">
              <i data-lucide="link" class="w-5 h-5"></i>
            </div>
            <div>
              <div class="font-bold text-sm text-neutral-900">Your Client Direct Messaging Link</div>
              <div class="text-xs text-neutral-500 font-mono mt-0.5">${freshUser.contactLink || 'No direct link configured yet.'}</div>
            </div>
          </div>
          <a href="#/profile" class="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-700 transition">
            Update in Profile Settings
          </a>
        </div>
      </div>
    `;
  },

  // ── 2. Interactive Weekly Availability Timetable (Figma exact grid) ──
  renderSchedule(user) {
    const freshUser = Auth.getCurrentUser() || user;
    const schedules = DB.get('fb_trainer_schedules') || {};
    const mySchedule = schedules[freshUser.id] || {
      Monday: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM'],
      Wednesday: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM'],
      Friday: ['6AM', '7AM', '8AM', '9AM', '10AM', '11AM']
    };

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Set Weekly Availability</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">
              Click time blocks below to toggle when you are open for client sessions. Staff will see this exact live timetable.
            </p>
          </div>
          <button onclick="TrainerView.saveAvailability('${freshUser.id}')" class="px-6 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition shadow flex items-center gap-2">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Save Availability</span>
          </button>
        </div>

        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-bold text-base text-neutral-900">Weekly Schedule Matrix</h3>
              <p class="text-xs text-neutral-400">Repeats automatically every week. Click red slots to disable, white to enable.</p>
            </div>
            <div class="flex items-center gap-4 text-xs">
              <span class="flex items-center gap-1.5"><span class="w-3.5 h-3.5 rounded bg-[#CC0000]"></span> Available</span>
              <span class="flex items-center gap-1.5"><span class="w-3.5 h-3.5 rounded bg-white border border-neutral-300"></span> Off-Duty</span>
            </div>
          </div>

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
                      const isAvail = (mySchedule[day] || []).includes(time);
                      return `
                        <td class="p-0 border-r last:border-r-0 border-neutral-200 text-center">
                          <button 
                            type="button"
                            onclick="TrainerView.toggleSlot(this, '${day}', '${time}')"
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

  saveAvailability(trainerId) {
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

    UI.toast('Your weekly schedule availability has been saved and synced with front desk!', 'success');
  },

  // ── 3. Client Requests Screen (Figma EnrollmentRequests.tsx) ──
  renderRequests(user) {
    const freshUser = Auth.getCurrentUser() || user;
    const enrollments = DB.get('fb_enrollments') || [];
    const myRequests = enrollments.filter(e => (e.trainerId === freshUser.id || e.trainerName === freshUser.name) && e.status === 'PENDING');

    return `
      <div class="space-y-6 max-w-4xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Client Enrollment Requests</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">Review student applications, inspect their preferred schedules, and accept new trainees.</p>
          </div>
          <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
            ${myRequests.length} Pending Approval
          </span>
        </div>

        <div class="space-y-4">
          ${myRequests.length === 0 ? `
            <div class="bg-white rounded-2xl border border-neutral-200 p-12 text-center">
              <i data-lucide="check-circle" class="w-12 h-12 text-emerald-500 mx-auto mb-3"></i>
              <h3 class="font-bold text-base text-neutral-900">No Pending Client Requests</h3>
              <p class="text-xs text-neutral-500 mt-1">All incoming coaching requests have been reviewed.</p>
            </div>
          ` : myRequests.map(r => `
            <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm space-y-4">
              <div class="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div>
                  <h3 class="font-bold text-base text-neutral-900">${UI.escapeHtml(r.memberName)}</h3>
                  <span class="text-xs text-neutral-500">Requested: ${UI.formatDate(r.dateSubmitted)}</span>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">Pending Review</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div class="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                  <span class="text-[10px] uppercase font-bold text-neutral-400">Preferred Schedule:</span>
                  <div class="font-semibold text-neutral-800 mt-0.5">${UI.escapeHtml(r.schedule || 'Flexible')}</div>
                </div>
                <div class="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                  <span class="text-[10px] uppercase font-bold text-neutral-400">Class Focus:</span>
                  <div class="font-semibold text-neutral-800 mt-0.5">${UI.escapeHtml(r.type || 'Personal Training')}</div>
                </div>
              </div>

              ${r.notes ? `
                <div class="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-700">
                  <span class="font-bold text-neutral-900">Client Goals & Notes: </span>
                  ${UI.escapeHtml(r.notes)}
                </div>
              ` : ''}

              <div class="flex items-center gap-3 pt-2">
                <button onclick="TrainerView.handleAccept('${r.id}')" class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow flex items-center justify-center gap-1.5">
                  <i data-lucide="check" class="w-4 h-4"></i>
                  <span>Accept Trainee</span>
                </button>
                <button onclick="TrainerView.handleReject('${r.id}')" class="flex-1 py-2.5 bg-neutral-100 hover:bg-red-50 hover:text-red-700 text-neutral-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 border border-neutral-200">
                  <i data-lucide="x" class="w-4 h-4"></i>
                  <span>Decline</span>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  handleAccept(id) {
    const user = Auth.getCurrentUser();
    const enrollments = DB.get('fb_enrollments') || [];
    const item = enrollments.find(e => e.id === id);
    if (item) {
      item.status = 'ACCEPTED';
      item.contactLink = user.contactLink || 'https://t.me/coach_ana_fb';
      DB.set('fb_enrollments', enrollments);
      UI.toast(`Accepted ${item.memberName}! They now appear in your Active Clients roster and have your contact link.`, 'success');
      if (typeof App !== 'undefined' && App.render) {
        App.render();
      }
    }
  },

  handleReject(id) {
    const enrollments = DB.get('fb_enrollments') || [];
    const updated = enrollments.filter(e => e.id !== id);
    DB.set('fb_enrollments', updated);
    UI.toast('Client request declined.', 'info');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  // ── 4. Active Clients Screen (Figma ActiveClients.tsx + Edit Schedule & Remove) ──
  renderClients(user) {
    const freshUser = Auth.getCurrentUser() || user;
    const enrollments = DB.get('fb_enrollments') || [];
    const activeClients = enrollments.filter(e => (e.trainerId === freshUser.id || e.trainerName === freshUser.name) && e.status === 'ACCEPTED');

    return `
      <div class="space-y-6 max-w-5xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Active Clients</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">Manage enrolled trainees, customize session days, or archive completed clients.</p>
          </div>
          <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
            ${activeClients.length} Enrolled Trainees
          </span>
        </div>

        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-neutral-200 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th class="pb-3">Client Name</th>
                  <th class="pb-3">Session Type</th>
                  <th class="pb-3">Assigned Schedule</th>
                  <th class="pb-3">Enrollment Date</th>
                  <th class="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100">
                ${activeClients.length === 0 ? `
                  <tr><td colspan="5" class="py-8 text-center text-neutral-400">No active clients enrolled yet.</td></tr>
                ` : activeClients.map(c => `
                  <tr class="hover:bg-neutral-50/60 transition">
                    <td class="py-3.5 font-bold text-neutral-900">${UI.escapeHtml(c.memberName)}</td>
                    <td class="py-3.5 text-neutral-700">${UI.escapeHtml(c.type || 'Personal Training')}</td>
                    <td class="py-3.5 font-semibold text-[#CC0000]">${UI.escapeHtml(c.schedule || 'Not scheduled')}</td>
                    <td class="py-3.5 text-neutral-500">${UI.formatDate(c.dateSubmitted)}</td>
                    <td class="py-3.5 text-right">
                      <div class="flex items-center justify-end gap-2">
                        <button onclick="TrainerView.openEditSessionModal('${c.id}')" class="px-3 py-1 rounded-lg border border-neutral-300 text-neutral-700 hover:bg-neutral-100 text-xs font-semibold transition" title="Edit Session Timing">
                          Edit Session
                        </button>
                        <button onclick="TrainerView.removeClient('${c.id}', '${UI.escapeHtml(c.memberName)}')" class="px-3 py-1 rounded-lg border border-red-200 text-[#CC0000] hover:bg-red-50 text-xs font-semibold transition flex items-center gap-1">
                          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                          <span>Remove</span>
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

  openEditSessionModal(id) {
    const enrollments = DB.get('fb_enrollments') || [];
    const client = enrollments.find(e => e.id === id);
    if (!client) return;

    const html = `
      <form onsubmit="TrainerView.handleSaveSession(event, '${id}')" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Client Name</label>
          <input type="text" disabled value="${UI.escapeHtml(client.memberName)}" class="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs bg-neutral-100 text-neutral-500" />
        </div>
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Assigned Training Days & Time Slot *</label>
          <input type="text" id="edit-session-slot" required value="${UI.escapeHtml(client.schedule || '')}" placeholder="e.g. Mon, Wed, Fri: 8:00 AM - 9:00 AM" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 text-xs font-semibold rounded-xl text-neutral-600 hover:bg-neutral-100">Cancel</button>
          <button type="submit" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Update Schedule</span>
          </button>
        </div>
      </form>
    `;

    UI.modal(`Edit Training Schedule: ${client.memberName}`, html, '', 'max-w-md');
  },

  handleSaveSession(e, id) {
    e.preventDefault();
    const newSlot = document.getElementById('edit-session-slot').value.trim();
    const enrollments = DB.get('fb_enrollments') || [];
    const client = enrollments.find(e => e.id === id);

    if (client) {
      client.schedule = newSlot;
      DB.set('fb_enrollments', enrollments);
      UI.closeModal();
      UI.toast(`Updated session schedule for ${client.memberName}!`, 'success');
      if (typeof App !== 'undefined' && App.render) {
        App.render();
      }
    }
  },

  removeClient(id, name) {
    if (confirm(`Remove ${name} from your active clients list?`)) {
      const enrollments = DB.get('fb_enrollments') || [];
      const updated = enrollments.filter(e => e.id !== id);
      DB.set('fb_enrollments', updated);
      UI.toast(`Removed ${name} from active clients list.`, 'info');
      if (typeof App !== 'undefined' && App.render) {
        App.render();
      }
    }
  }
};

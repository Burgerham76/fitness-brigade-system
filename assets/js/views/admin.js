/* Fitness Brigade — Admin Portal (Gym Equipment CRUD, System Settings & Pricing, Staff Accounts CRUD) */
const AdminView = {
  equipmentFilter: 'ALL',

  // ── 1. Admin Dashboard ──
  renderDashboard(user) {
    const equipment = DB.get('fb_equipment') || [];
    const users = DB.get('fb_users') || [];
    const staffCount = users.filter(u => (u.role === 'STAFF' || u.role === 'TRAINER') && !u.isDeleted).length;
    const membersCount = users.filter(u => u.role === 'MEMBER' && u.status === 'ACTIVE' && !u.isDeleted).length;
    const settings = DB.get('fb_settings') || { monthlyFee: 1500, yearlyFee: 15000, dayPassFee: 200 };

    const brokenEquipment = equipment.filter(e => e.status !== 'Operational').length;

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">System Admin Console</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">Full control over equipment inventory, pricing tiers, payment e-wallets, and staff accounts.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <a href="#/equipment" class="px-4 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-sm">
              <i data-lucide="wrench" class="w-4 h-4"></i>
              <span>Gym Equipment</span>
            </a>
            <a href="#/settings" class="px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-sm">
              <i data-lucide="settings" class="w-4 h-4"></i>
              <span>System Settings</span>
            </a>
          </div>
        </div>

        <!-- Metric Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Gym Equipment Count</span>
            <div class="text-2xl sm:text-3xl font-black text-neutral-900 mt-1">${equipment.length} Assets</div>
            <div class="text-[11px] ${brokenEquipment > 0 ? 'text-amber-600 font-bold' : 'text-emerald-600 font-semibold'} mt-1 flex items-center gap-1">
              <i data-lucide="${brokenEquipment > 0 ? 'alert-triangle' : 'check-circle'}" class="w-3.5 h-3.5"></i>
              ${brokenEquipment} units need attention
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Active Monthly Pricing</span>
            <div class="text-2xl sm:text-3xl font-black text-neutral-900 mt-1">₱${(settings.monthlyFee || 1500).toLocaleString()}</div>
            <div class="text-[11px] text-neutral-500 mt-1">Yearly: ₱${(settings.yearlyFee || 15000).toLocaleString()} • Day: ₱${(settings.dayPassFee || 200).toLocaleString()}</div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Active Memberships</span>
            <div class="text-2xl sm:text-3xl font-black text-neutral-900 mt-1">${membersCount} Active</div>
            <div class="text-[11px] text-emerald-600 font-semibold mt-1">Paid and verified passes</div>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Staff & Trainers</span>
            <div class="text-2xl sm:text-3xl font-black text-neutral-900 mt-1">${staffCount} Personnel</div>
            <div class="text-[11px] text-neutral-500 mt-1">Operational accounts</div>
          </div>
        </div>

        <!-- Quick Access Feature Tiles -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div class="w-10 h-10 rounded-xl bg-red-50 text-[#CC0000] flex items-center justify-center mb-3">
                <i data-lucide="wrench" class="w-5 h-5"></i>
              </div>
              <h3 class="font-bold text-base text-neutral-900 mb-1">Gym Equipment</h3>
              <p class="text-xs text-neutral-500 mb-4">Add, update condition status, record maintenance logs, or delete gym machines and free weights.</p>
            </div>
            <a href="#/equipment" class="text-xs font-bold text-[#CC0000] flex items-center gap-1 hover:underline">
              <span>Manage Equipment</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </a>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <i data-lucide="sliders" class="w-5 h-5"></i>
              </div>
              <h3 class="font-bold text-base text-neutral-900 mb-1">System Settings</h3>
              <p class="text-xs text-neutral-500 mb-4">Modify monthly/yearly membership fees, update GCash & Maya mobile numbers, and change payment QR code.</p>
            </div>
            <a href="#/settings" class="text-xs font-bold text-[#CC0000] flex items-center gap-1 hover:underline">
              <span>Configure Settings</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </a>
          </div>

          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                <i data-lucide="user-cog" class="w-5 h-5"></i>
              </div>
              <h3 class="font-bold text-base text-neutral-900 mb-1">Staff Accounts</h3>
              <p class="text-xs text-neutral-500 mb-4">Manage employee credentials, edit permissions, and toggle active status.</p>
            </div>
            <a href="#/staff-accounts" class="text-xs font-bold text-[#CC0000] flex items-center gap-1 hover:underline">
              <span>Manage Staff Accounts</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </a>
          </div>
        </div>
      </div>
    `;
  },

  // ── 2. Gym Equipment Management ──
  renderEquipment() {
    const equipment = DB.get('fb_equipment') || [];

    const operationalCount = equipment.filter(e => e.status === 'Operational').length;
    const maintenanceCount = equipment.filter(e => e.status === 'Maintenance Required').length;
    const outOfOrderCount = equipment.filter(e => e.status === 'Out of Order').length;

    const filtered = equipment.filter(e => {
      if (this.equipmentFilter === 'Operational' && e.status !== 'Operational') return false;
      if (this.equipmentFilter === 'Maintenance' && e.status !== 'Maintenance Required') return false;
      if (this.equipmentFilter === 'OutOfOrder' && e.status !== 'Out of Order') return false;
      return true;
    });

    return `
      <div class="space-y-6 max-w-7xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Gym Equipment</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">Track asset availability, schedule repairs, and update machine operational health.</p>
          </div>
          <button onclick="AdminView.openAddEquipmentModal()" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm">
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Add New Equipment</span>
          </button>
        </div>

        <!-- Summary Metric Pills -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-neutral-200 p-4 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-neutral-400">Total Listed Assets</span>
            <div class="text-2xl font-black text-neutral-900 mt-1">${equipment.length} Types</div>
          </div>
          <div class="bg-white rounded-2xl border border-neutral-200 p-4 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-emerald-600">Operational</span>
            <div class="text-2xl font-black text-emerald-700 mt-1">${operationalCount} Units</div>
          </div>
          <div class="bg-white rounded-2xl border border-neutral-200 p-4 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-amber-600">Maintenance Needed</span>
            <div class="text-2xl font-black text-amber-700 mt-1">${maintenanceCount} Units</div>
          </div>
          <div class="bg-white rounded-2xl border border-neutral-200 p-4 shadow-sm">
            <span class="text-[10px] uppercase font-bold text-red-600">Out of Order</span>
            <div class="text-2xl font-black text-red-700 mt-1">${outOfOrderCount} Units</div>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div class="flex items-center justify-between pb-4 border-b border-neutral-100 mb-4">
            <div class="flex items-center gap-2 overflow-x-auto">
              <button onclick="AdminView.filterEquipment('ALL')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${this.equipmentFilter === 'ALL' ? 'bg-[#CC0000] text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}">All (${equipment.length})</button>
              <button onclick="AdminView.filterEquipment('Operational')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${this.equipmentFilter === 'Operational' ? 'bg-[#CC0000] text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}">Operational (${operationalCount})</button>
              <button onclick="AdminView.filterEquipment('Maintenance')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${this.equipmentFilter === 'Maintenance' ? 'bg-[#CC0000] text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}">Maintenance (${maintenanceCount})</button>
              <button onclick="AdminView.filterEquipment('OutOfOrder')" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${this.equipmentFilter === 'OutOfOrder' ? 'bg-[#CC0000] text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}">Out of Order (${outOfOrderCount})</button>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-neutral-200 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th class="pb-3">Asset Code</th>
                  <th class="pb-3">Equipment Name</th>
                  <th class="pb-3">Category</th>
                  <th class="pb-3">Quantity</th>
                  <th class="pb-3">Condition Status</th>
                  <th class="pb-3">Last Inspected</th>
                  <th class="pb-3">Notes</th>
                  <th class="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100">
                ${filtered.map(e => `
                  <tr class="hover:bg-neutral-50/60 transition">
                    <td class="py-3.5 font-mono text-neutral-500 font-bold">${UI.escapeHtml(e.id)}</td>
                    <td class="py-3.5 font-bold text-neutral-900">${UI.escapeHtml(e.name)}</td>
                    <td class="py-3.5 text-neutral-700">${UI.escapeHtml(e.category)}</td>
                    <td class="py-3.5 font-bold text-neutral-900">${Number(e.quantity)} Units</td>
                    <td class="py-3.5">
                      ${e.status === 'Operational' ? `
                        <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Operational</span>
                      ` : e.status === 'Maintenance Required' ? `
                        <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">Needs Service</span>
                      ` : `
                        <span class="px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-bold">Out of Order</span>
                      `}
                    </td>
                    <td class="py-3.5 text-neutral-500 font-mono">${UI.formatDate(e.lastInspected)}</td>
                    <td class="py-3.5 text-neutral-600 max-w-xs truncate" title="${UI.escapeHtml(e.notes || '')}">
                      ${UI.escapeHtml(e.notes || 'Routine check OK')}
                    </td>
                    <td class="py-3.5 text-right">
                      <div class="flex items-center justify-end gap-2">
                        <button onclick="AdminView.openEditEquipmentModal('${e.id}')" class="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition" title="Edit Equipment">
                          <i data-lucide="edit-3" class="w-4 h-4"></i>
                        </button>
                        <button onclick="AdminView.deleteEquipment('${e.id}', '${UI.escapeHtml(e.name)}')" class="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 transition" title="Delete Equipment">
                          <i data-lucide="trash-2" class="w-4 h-4"></i>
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

  filterEquipment(filter) {
    this.equipmentFilter = filter;
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  openAddEquipmentModal() {
    const html = `
      <form onsubmit="AdminView.handleAddEquipment(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Equipment Name *</label>
          <input type="text" id="eq-name" required placeholder="e.g. Incline Olympic Bench Press" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Category *</label>
            <select id="eq-cat" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="Cardio">Cardio</option>
              <option value="Strength">Strength Machines</option>
              <option value="Free Weights">Free Weights</option>
              <option value="Functional">Functional / Mobility</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Quantity (Units) *</label>
            <input type="number" id="eq-qty" required value="2" min="1" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Condition Status *</label>
            <select id="eq-status" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="Operational">Operational</option>
              <option value="Maintenance Required">Maintenance Required</option>
              <option value="Out of Order">Out of Order</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Last Inspection Date</label>
            <input type="date" id="eq-date" value="${new Date().toISOString().split('T')[0]}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Maintenance & Condition Notes</label>
          <textarea id="eq-notes" rows="3" placeholder="Condition details, location in gym, or service dates..." class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"></textarea>
        </div>

        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 text-xs font-semibold rounded-xl text-neutral-600 hover:bg-neutral-100">Cancel</button>
          <button type="submit" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5">
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Add Asset</span>
          </button>
        </div>
      </form>
    `;

    UI.modal('Add New Gym Equipment', html, '', 'max-w-md');
  },

  handleAddEquipment(e) {
    e.preventDefault();
    const name = document.getElementById('eq-name').value.trim();
    const category = document.getElementById('eq-cat').value;
    const quantity = parseInt(document.getElementById('eq-qty').value, 10) || 1;
    const status = document.getElementById('eq-status').value;
    const lastInspected = document.getElementById('eq-date').value;
    const notes = document.getElementById('eq-notes').value.trim();

    const equipment = DB.get('fb_equipment') || [];
    const newId = 'EQ-' + String(equipment.length + 1).padStart(3, '0');

    equipment.push({ id: newId, name, category, quantity, status, lastInspected, notes });
    DB.set('fb_equipment', equipment);
    UI.closeModal();
    UI.toast(`Added ${name} to gym inventory!`, 'success');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  openEditEquipmentModal(id) {
    const equipment = DB.get('fb_equipment') || [];
    const item = equipment.find(e => e.id === id);
    if (!item) return;

    const html = `
      <form onsubmit="AdminView.handleEditEquipment(event, '${id}')" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Equipment Name *</label>
          <input type="text" id="edit-eq-name" required value="${UI.escapeHtml(item.name)}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Category *</label>
            <select id="edit-eq-cat" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="Cardio" ${item.category === 'Cardio' ? 'selected' : ''}>Cardio</option>
              <option value="Strength" ${item.category === 'Strength' ? 'selected' : ''}>Strength Machines</option>
              <option value="Free Weights" ${item.category === 'Free Weights' ? 'selected' : ''}>Free Weights</option>
              <option value="Functional" ${item.category === 'Functional' ? 'selected' : ''}>Functional / Mobility</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Quantity *</label>
            <input type="number" id="edit-eq-qty" required value="${item.quantity}" min="1" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Condition Status *</label>
            <select id="edit-eq-status" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="Operational" ${item.status === 'Operational' ? 'selected' : ''}>Operational</option>
              <option value="Maintenance Required" ${item.status === 'Maintenance Required' ? 'selected' : ''}>Maintenance Required</option>
              <option value="Out of Order" ${item.status === 'Out of Order' ? 'selected' : ''}>Out of Order</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Last Inspection Date</label>
            <input type="date" id="edit-eq-date" value="${item.lastInspected || ''}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Maintenance & Condition Notes</label>
          <textarea id="edit-eq-notes" rows="3" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">${UI.escapeHtml(item.notes || '')}</textarea>
        </div>

        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 text-xs font-semibold rounded-xl text-neutral-600 hover:bg-neutral-100">Cancel</button>
          <button type="submit" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Save Changes</span>
          </button>
        </div>
      </form>
    `;

    UI.modal(`Edit Equipment: ${item.name}`, html, '', 'max-w-md');
  },

  handleEditEquipment(e, id) {
    e.preventDefault();
    const equipment = DB.get('fb_equipment') || [];
    const item = equipment.find(eq => eq.id === id);
    if (!item) return;

    item.name = document.getElementById('edit-eq-name').value.trim();
    item.category = document.getElementById('edit-eq-cat').value;
    item.quantity = parseInt(document.getElementById('edit-eq-qty').value, 10) || 1;
    item.status = document.getElementById('edit-eq-status').value;
    item.lastInspected = document.getElementById('edit-eq-date').value;
    item.notes = document.getElementById('edit-eq-notes').value.trim();

    DB.set('fb_equipment', equipment);
    UI.closeModal();
    UI.toast(`Updated ${item.name} details!`, 'success');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  deleteEquipment(id, name) {
    if (confirm(`Are you sure you want to delete ${name} (${id}) from the equipment inventory?`)) {
      const equipment = DB.get('fb_equipment') || [];
      const updated = equipment.filter(e => e.id !== id);
      DB.set('fb_equipment', updated);
      UI.toast(`Deleted ${name} from inventory.`, 'info');
      if (typeof App !== 'undefined' && App.render) {
        App.render();
      }
    }
  },

  // ── 3. System Settings & Pricing ──
  renderSettings() {
    const settings = DB.get('fb_settings') || {
      monthlyFee: 1500,
      yearlyFee: 15000,
      dayPassFee: 200,
      gcashName: "FITNESS BRIGADE GYM CORP",
      gcashNumber: "0917-882-9412",
      mayaNumber: "0917-882-9412",
      qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=FitnessBrigadeGCashPaymentDemo",
      promoTitle: "SUMMER SURGE SPECIAL: 20% OFF MONTHLY MEMBERSHIP",
      promoDescription: "Limited time 20% discount! Pay only ₱1,200 (Regular: ₱1,500) for unlimited facility and weights access.",
      promoBannerUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80"
    };

    return `
      <div class="space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">System Settings</h1>
          <p class="text-xs sm:text-sm text-neutral-500 mt-1">Configure subscription pricing, e-wallet payment credentials, QR codes, and member promotional banners.</p>
        </div>

        <form onsubmit="AdminView.handleSaveSettings(event)" class="space-y-6">
          <!-- Pricing -->
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <h3 class="font-bold text-base text-neutral-900 mb-1 flex items-center gap-2">
              <i data-lucide="tag" class="w-4 h-4 text-[#CC0000]"></i>
              Membership & Walk-in Pricing (PHP)
            </h3>
            <p class="text-xs text-neutral-500 mb-4">Updating these prices changes fees across Member Self-Registration, Online Payment, and Walk-in Pass logging.</p>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Monthly Membership Fee (₱) *</label>
                <input 
                  type="number" 
                  id="set-monthly-fee" 
                  required 
                  value="${settings.monthlyFee || 1500}" 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-bold font-mono focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                />
                <span class="text-[10px] text-neutral-400 mt-1 block">Default: ₱1,500</span>
              </div>

              <div>
                <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Yearly Membership Fee (₱) *</label>
                <input 
                  type="number" 
                  id="set-yearly-fee" 
                  required 
                  value="${settings.yearlyFee || 15000}" 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-bold font-mono focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                />
                <span class="text-[10px] text-neutral-400 mt-1 block">Default: ₱15,000</span>
              </div>

              <div>
                <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Walk-in Day Pass Fee (₱) *</label>
                <input 
                  type="number" 
                  id="set-day-fee" 
                  required 
                  value="${settings.dayPassFee || 200}" 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-bold font-mono focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                />
                <span class="text-[10px] text-neutral-400 mt-1 block">Default: ₱200</span>
              </div>
            </div>
          </div>

          <!-- E-Wallet -->
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <h3 class="font-bold text-base text-neutral-900 mb-1 flex items-center gap-2">
              <i data-lucide="credit-card" class="w-4 h-4 text-[#CC0000]"></i>
              E-Wallet Credentials & Payment QR Code
            </h3>
            <p class="text-xs text-neutral-500 mb-4">Credentials shown to members on the Payments screen.</p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Merchant Account Name *</label>
                <input 
                  type="text" 
                  id="set-gcash-name" 
                  required 
                  value="${UI.escapeHtml(settings.gcashName || 'FITNESS BRIGADE GYM CORP')}" 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs font-bold focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">GCash Mobile Number *</label>
                <input 
                  type="text" 
                  id="set-gcash-num" 
                  required 
                  value="${UI.escapeHtml(settings.gcashNumber || '0917-882-9412')}" 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs font-mono font-bold focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Maya Mobile Number</label>
                <input 
                  type="text" 
                  id="set-maya-num" 
                  value="${UI.escapeHtml(settings.mayaNumber || '0917-882-9412')}" 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs font-mono font-bold focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">QR Code Image URL</label>
                <input 
                  type="text" 
                  id="set-qr-url" 
                  value="${UI.escapeHtml(settings.qrCodeUrl || '')}" 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                />
              </div>
            </div>
          </div>

          <!-- Promo Banner with Price Discount Focus -->
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <h3 class="font-bold text-base text-neutral-900 mb-1 flex items-center gap-2">
              <i data-lucide="percent" class="w-4 h-4 text-[#CC0000]"></i>
              Member Dashboard Promotional Pricing Banner
            </h3>
            <p class="text-xs text-neutral-500 mb-4">Customize the promotional discount headline displayed to members upon login.</p>

            <div class="space-y-4">
              <div>
                <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Promo Title</label>
                <input 
                  type="text" 
                  id="set-promo-title" 
                  value="${UI.escapeHtml(settings.promoTitle || '')}" 
                  placeholder="e.g. SUMMER SURGE SPECIAL: 20% OFF MONTHLY MEMBERSHIP" 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs font-bold focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Promo Description</label>
                <textarea 
                  id="set-promo-desc" 
                  rows="2" 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                >${UI.escapeHtml(settings.promoDescription || '')}</textarea>
              </div>

              <div>
                <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Promotional Banner Image URL</label>
                <input 
                  type="text" 
                  id="set-promo-img" 
                  value="${UI.escapeHtml(settings.promoBannerUrl || '')}" 
                  placeholder="https://..." 
                  class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                />
              </div>
            </div>
          </div>

          <div class="flex items-center justify-end">
            <button 
              type="submit" 
              class="px-6 py-3.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition shadow flex items-center gap-2"
            >
              <i data-lucide="check" class="w-4 h-4"></i>
              <span>Save System Settings & Pricing</span>
            </button>
          </div>
        </form>
      </div>
    `;
  },

  handleSaveSettings(e) {
    e.preventDefault();
    const monthlyFee = Number(document.getElementById('set-monthly-fee').value) || 1500;
    const yearlyFee = Number(document.getElementById('set-yearly-fee').value) || 15000;
    const dayPassFee = Number(document.getElementById('set-day-fee').value) || 200;
    const gcashName = document.getElementById('set-gcash-name').value.trim();
    const gcashNumber = document.getElementById('set-gcash-num').value.trim();
    const mayaNumber = document.getElementById('set-maya-num').value.trim();
    const qrCodeUrl = document.getElementById('set-qr-url').value.trim();
    const promoTitle = document.getElementById('set-promo-title').value.trim();
    const promoDescription = document.getElementById('set-promo-desc').value.trim();
    const promoBannerUrl = document.getElementById('set-promo-img').value.trim();

    const settings = {
      monthlyFee,
      yearlyFee,
      dayPassFee,
      gcashName,
      gcashNumber,
      mayaNumber,
      qrCodeUrl,
      promoTitle,
      promoDescription,
      promoBannerUrl
    };

    DB.set('fb_settings', settings);
    UI.toast('System settings, pricing, and promotional banner updated successfully!', 'success');

    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  // ── 4. Staff Accounts CRUD (Create, Read, Update, Soft-Delete) ──
  renderStaffAccounts() {
    const users = DB.get('fb_users') || [];
    const staffMembers = users.filter(u => (u.role === 'STAFF' || u.role === 'TRAINER') && !u.isDeleted);

    return `
      <div class="space-y-6 max-w-6xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Staff Accounts</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">Manage employee credentials, edit roles, toggle active status, or archive personnel.</p>
          </div>
          <button onclick="AdminView.openAddStaffModal()" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm">
            <i data-lucide="user-plus" class="w-4 h-4"></i>
            <span>Create Staff Account</span>
          </button>
        </div>

        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-neutral-200 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th class="pb-3">Name</th>
                  <th class="pb-3">Role</th>
                  <th class="pb-3">Email</th>
                  <th class="pb-3">Contact Phone</th>
                  <th class="pb-3">Status</th>
                  <th class="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100">
                ${staffMembers.map(s => `
                  <tr class="hover:bg-neutral-50/60 transition">
                    <td class="py-3.5 font-bold text-neutral-900">${UI.escapeHtml(s.name)}</td>
                    <td class="py-3.5">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${s.role === 'TRAINER' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}">
                        ${s.role}
                      </span>
                    </td>
                    <td class="py-3.5 text-neutral-600">${UI.escapeHtml(s.email)}</td>
                    <td class="py-3.5 font-mono text-neutral-600">${UI.escapeHtml(s.phone || 'N/A')}</td>
                    <td class="py-3.5">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${s.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-600'}">
                        ${UI.escapeHtml(s.status || 'ACTIVE')}
                      </span>
                    </td>
                    <td class="py-3.5 text-right">
                      <div class="flex items-center justify-end gap-2">
                        <button onclick="AdminView.openEditStaffModal('${s.id}')" class="px-3 py-1 rounded-lg border border-neutral-300 text-neutral-700 hover:bg-neutral-100 text-xs font-semibold transition">
                          Edit
                        </button>
                        <button onclick="AdminView.deleteStaff('${s.id}', '${UI.escapeHtml(s.name)}')" class="px-3 py-1 rounded-lg border border-red-200 text-[#CC0000] hover:bg-red-50 text-xs font-semibold transition flex items-center gap-1">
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

  openAddStaffModal() {
    const html = `
      <form onsubmit="AdminView.handleAddStaff(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Staff Full Name *</label>
          <input type="text" id="staff-name" required placeholder="e.g. Carlos Reyes" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Email Address *</label>
          <input type="email" id="staff-email" required placeholder="carlos@gym.com" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Role *</label>
            <select id="staff-role" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="STAFF">Front-Desk Staff</option>
              <option value="TRAINER">Trainer / Coach</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Password *</label>
            <input type="password" id="staff-pass" required value="password" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Contact Phone</label>
          <input type="text" id="staff-phone" placeholder="0917-123-4567" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 text-xs font-semibold rounded-xl text-neutral-600 hover:bg-neutral-100">Cancel</button>
          <button type="submit" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Create Account</span>
          </button>
        </div>
      </form>
    `;

    UI.modal('Create Staff Account', html, '', 'max-w-md');
  },

  handleAddStaff(e) {
    e.preventDefault();
    const name = document.getElementById('staff-name').value.trim();
    const email = document.getElementById('staff-email').value.trim().toLowerCase();
    const role = document.getElementById('staff-role').value;
    const password = document.getElementById('staff-pass').value;
    const phone = document.getElementById('staff-phone').value.trim();

    const users = DB.get('fb_users') || [];
    if (users.some(u => u.email.toLowerCase() === email)) {
      UI.toast('An account with this email already exists.', 'error');
      return;
    }

    const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'ST';
    users.push({
      id: 'usr_staff_' + Date.now().toString().slice(-4),
      name,
      email,
      password,
      role,
      phone,
      status: 'ACTIVE',
      avatar: initials,
      isDeleted: false
    });

    DB.set('fb_users', users);
    UI.closeModal();
    UI.toast(`Created account for ${name} (${role})!`, 'success');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  openEditStaffModal(staffId) {
    const users = DB.get('fb_users') || [];
    const staff = users.find(u => u.id === staffId);
    if (!staff) return;

    const html = `
      <form onsubmit="AdminView.handleEditStaff(event, '${staffId}')" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Full Name *</label>
          <input type="text" id="edit-staff-name" required value="${UI.escapeHtml(staff.name)}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Role *</label>
            <select id="edit-staff-role" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="STAFF" ${staff.role === 'STAFF' ? 'selected' : ''}>Staff</option>
              <option value="TRAINER" ${staff.role === 'TRAINER' ? 'selected' : ''}>Trainer</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Account Status *</label>
            <select id="edit-staff-status" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
              <option value="ACTIVE" ${staff.status === 'ACTIVE' ? 'selected' : ''}>Active</option>
              <option value="INACTIVE" ${staff.status === 'INACTIVE' ? 'selected' : ''}>Inactive / Suspended</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Contact Phone</label>
          <input type="text" id="edit-staff-phone" value="${UI.escapeHtml(staff.phone || '')}" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
        </div>
        <div class="flex items-center justify-end gap-3 pt-2">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 text-xs font-semibold rounded-xl text-neutral-600 hover:bg-neutral-100">Cancel</button>
          <button type="submit" class="px-5 py-2.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>Save Staff Details</span>
          </button>
        </div>
      </form>
    `;

    UI.modal(`Edit Staff Account: ${staff.name}`, html, '', 'max-w-md');
  },

  handleEditStaff(e, staffId) {
    e.preventDefault();
    const users = DB.get('fb_users') || [];
    const staff = users.find(u => u.id === staffId);
    if (!staff) return;

    staff.name = document.getElementById('edit-staff-name').value.trim();
    staff.role = document.getElementById('edit-staff-role').value;
    staff.status = document.getElementById('edit-staff-status').value;
    staff.phone = document.getElementById('edit-staff-phone').value.trim();

    DB.set('fb_users', users);
    UI.closeModal();
    UI.toast(`Updated ${staff.name}'s account details!`, 'success');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  deleteStaff(staffId, name) {
    if (confirm(`Remove ${name} from active staff? (Soft-delete / Deactivate)`)) {
      const users = DB.get('fb_users') || [];
      const staff = users.find(u => u.id === staffId);
      if (staff) {
        staff.isDeleted = true;
        DB.set('fb_users', users);
        UI.toast(`Deactivated staff account for ${name}.`, 'info');
        if (typeof App !== 'undefined' && App.render) {
          App.render();
        }
      }
    }
  }
};

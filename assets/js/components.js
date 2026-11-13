/* Fitness Brigade — UI Components, Modals, Digital Pass, and Toasts */
const UI = {
  toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toastId = 'toast_' + Date.now();
    const colors = {
      success: 'bg-emerald-600 text-white border-emerald-700',
      error: 'bg-[#CC0000] text-white border-red-700',
      warning: 'bg-amber-500 text-white border-amber-600',
      info: 'bg-[#111111] text-white border-neutral-800'
    };
    const icons = {
      success: 'check-circle-2',
      error: 'alert-triangle',
      warning: 'alert-circle',
      info: 'bell'
    };

    const el = document.createElement('div');
    el.id = toastId;
    el.className = `flex items-center gap-3 p-4 rounded-xl shadow-2xl border transition-all duration-300 transform translate-y-2 opacity-0 text-sm font-medium ${colors[type] || colors.info}`;
    el.innerHTML = `
      <i data-lucide="${icons[type] || icons.info}" class="w-5 h-5 shrink-0"></i>
      <span class="flex-1">${this.escapeHtml(message)}</span>
      <button onclick="document.getElementById('${toastId}').remove()" class="text-white/70 hover:text-white p-1">
        <i data-lucide="x" class="w-4 h-4"></i>
      </button>
    `;

    container.appendChild(el);
    if (window.lucide) lucide.createIcons();

    // Animate in
    setTimeout(() => {
      el.classList.remove('translate-y-2', 'opacity-0');
      el.classList.add('translate-y-0', 'opacity-100');
    }, 10);

    // Auto dismiss
    setTimeout(() => {
      if (document.getElementById(toastId)) {
        el.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => el.remove(), 300);
      }
    }, 4000);
  },

  modal(title, contentHtml, footerHtml = '', maxWidth = 'max-w-lg') {
    const container = document.getElementById('modal-container');
    if (!container) return;

    container.innerHTML = `
      <div id="active-modal-backdrop" class="fixed inset-0 z-50 bg-black/60 modal-backdrop flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full ${maxWidth} overflow-hidden border border-neutral-200 transform transition-all animate-in fade-in zoom-in-95 duration-200">
          <div class="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
            <h3 class="font-bold text-base text-[#111111]">${this.escapeHtml(title)}</h3>
            <button onclick="UI.closeModal()" class="text-neutral-400 hover:text-neutral-700 p-1.5 rounded-lg hover:bg-neutral-100 transition">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>
          <div class="p-6 max-h-[80vh] overflow-y-auto">
            ${contentHtml}
          </div>
          ${footerHtml ? `
            <div class="px-6 py-4 border-t border-neutral-100 bg-neutral-50 flex items-center justify-end gap-3">
              ${footerHtml}
            </div>
          ` : ''}
        </div>
      </div>
    `;

    if (window.lucide) lucide.createIcons();
  },

  closeModal() {
    const container = document.getElementById('modal-container');
    if (container) container.innerHTML = '';
  },

  // Lockwall Modal for Unpaid/Pending members
  showLockwallModal(featureName) {
    const content = `
      <div class="text-center py-4">
        <div class="w-16 h-16 bg-red-100 text-[#CC0000] rounded-2xl mx-auto flex items-center justify-center mb-4">
          <i data-lucide="lock" class="w-8 h-8"></i>
        </div>
        <h3 class="text-xl font-bold text-neutral-900 mb-2">Feature Locked</h3>
        <p class="text-neutral-600 text-sm leading-relaxed max-w-sm mx-auto mb-6">
          Access to <span class="font-bold text-neutral-900">${this.escapeHtml(featureName)}</span> is reserved for active members. 
          Please submit your payment online and allow staff verification to unlock your full gym access.
        </p>
        <div class="p-4 bg-amber-50 rounded-xl border border-amber-200 text-left mb-6">
          <div class="flex items-start gap-3">
            <i data-lucide="alert-circle" class="w-5 h-5 text-amber-600 shrink-0 mt-0.5"></i>
            <div class="text-xs text-amber-800">
              <span class="font-bold">Account Status: Pending Verification</span>
              <p class="mt-0.5">You can still access your Dashboard and Pay Online via GCash/Maya.</p>
            </div>
          </div>
        </div>
      </div>
    `;

    const footer = `
      <button onclick="UI.closeModal()" class="px-4 py-2.5 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition">
        Cancel
      </button>
      <button onclick="UI.closeModal(); window.location.hash = '#/pay';" class="px-5 py-2.5 rounded-xl bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-semibold shadow-sm transition flex items-center gap-2">
        <i data-lucide="credit-card" class="w-4 h-4"></i>
        Proceed to Pay Online
      </button>
    `;

    this.modal('Membership Verification Required', content, footer, 'max-w-md');
  },

  // Digital Member Pass for Self Check-in
  showDigitalPass(member) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    const content = `
      <div class="text-center py-2">
        <!-- Top Pass Badge -->
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-5">
          <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600"></i>
          Digital Member Pass
        </div>

        <!-- Glowing Active Ring & Avatar -->
        <div class="relative w-28 h-28 mx-auto mb-6 flex items-center justify-center">
          <div class="absolute inset-0 rounded-full bg-emerald-500 opacity-20 pulse-badge-active"></div>
          <div class="w-24 h-24 rounded-full bg-[#111111] border-4 border-emerald-500 flex items-center justify-center text-white text-2xl font-black shadow-xl z-10">
            ${this.escapeHtml(member.avatar || 'FB')}
          </div>
        </div>

        <!-- Member Name & ID -->
        <h2 class="text-2xl font-black text-neutral-900 tracking-tight">${this.escapeHtml(member.name)}</h2>
        <p class="text-xs font-mono text-neutral-500 uppercase tracking-widest mt-1">ID: ${this.escapeHtml(member.id)}</p>

        <!-- Status Card -->
        <div class="mt-5 p-4 rounded-2xl bg-neutral-900 text-white shadow-inner space-y-3">
          <div class="flex items-center justify-between border-b border-neutral-800 pb-2.5">
            <span class="text-xs text-neutral-400 font-medium">PASS TYPE</span>
            <span class="text-xs font-bold text-emerald-400 uppercase tracking-wider">${this.escapeHtml(member.plan || 'Monthly')} Active</span>
          </div>

          <div class="flex items-center justify-between border-b border-neutral-800 pb-2.5">
            <span class="text-xs text-neutral-400 font-medium">ENTRY VERIFICATION</span>
            <span class="inline-flex items-center gap-1 text-xs font-black text-emerald-400">
              <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
              VALID ENTRY GRANTED
            </span>
          </div>

          <div class="flex items-center justify-between">
            <span class="text-xs text-neutral-400 font-medium">CHECK-IN TIMESTAMP</span>
            <span class="text-xs font-mono font-bold text-white">${timeStr}</span>
          </div>
        </div>

        <div class="mt-4 text-center">
          <p class="text-[11px] text-neutral-500 font-medium">${dateStr}</p>
          <div class="mt-2 text-xs font-semibold text-emerald-700 bg-emerald-50 py-2 rounded-xl border border-emerald-200">
            Show this screen to the counter staff
          </div>
        </div>
      </div>
    `;

    const footer = `
      <button onclick="UI.closeModal()" class="w-full py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl transition shadow">
        Done / Return to Dashboard
      </button>
    `;

    this.modal('Self Check-in Verification', content, footer, 'max-w-sm');
  },

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },

  formatCurrency(amount) {
    const num = Number(amount) || 0;
    return '₱' + num.toLocaleString();
  },

  formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  },

  formatTime(isoStr) {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }
};


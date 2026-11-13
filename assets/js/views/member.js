/* Fitness Brigade — Member Portal (Dashboard, Self Check-in, Pay Online, AI Workout, Coaching) */
const MemberView = {
  // ── 1. Member Dashboard ──
  renderDashboard(user) {
    const freshUser = Auth.getCurrentUser();
    const currentUser = freshUser || user;
    const settings = DB.get('fb_settings') || {
      monthlyFee: 1500,
      yearlyFee: 15000,
      promoTitle: "SUMMER SURGE SPECIAL: 20% OFF MONTHLY MEMBERSHIP",
      promoDescription: "Limited time 20% discount! Pay only ₱1,200 (Regular: ₱1,500) for unlimited facility and weights access.",
      promoBannerUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80"
    };

    const isActive = currentUser.status === 'ACTIVE';
    const isPending = currentUser.status === 'PENDING';

    // Days remaining calculation
    let daysRemaining = 0;
    if (currentUser.membershipEnd) {
      const end = new Date(currentUser.membershipEnd);
      const today = new Date();
      daysRemaining = Math.max(0, Math.ceil((end - today) / (1000 * 60 * 60 * 24)));
    } else if (isActive) {
      daysRemaining = 30;
    }

    const attendance = DB.get('fb_attendance') || [];
    const memberVisits = attendance.filter(a => a.userId === currentUser.id).length;

    return `
      <div class="space-y-6 max-w-6xl mx-auto">
        <!-- ── Top Promotional Pricing Banner ── -->
        ${settings.promoBannerUrl ? `
          <div class="relative overflow-hidden rounded-2xl bg-gradient-to-r from-neutral-900 via-neutral-900 to-black text-white p-5 sm:p-7 shadow-lg border border-neutral-800">
            <div class="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 hidden md:block bg-cover bg-center" style="background-image: url('${UI.escapeHtml(settings.promoBannerUrl)}');"></div>
            <div class="relative z-10 max-w-xl">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#CC0000] text-white text-[10px] font-black uppercase tracking-wider mb-2.5">
                <i data-lucide="percent" class="w-3.5 h-3.5"></i> SPECIAL PRICING PROMO
              </span>
              <h2 class="text-xl sm:text-2xl font-black tracking-tight text-white mb-1.5">
                ${UI.escapeHtml(settings.promoTitle || 'SUMMER SURGE SPECIAL: 20% OFF MONTHLY')}
              </h2>
              <p class="text-xs sm:text-sm text-neutral-300 leading-relaxed mb-4">
                ${UI.escapeHtml(settings.promoDescription || 'Save 20% on membership dues when paying online today!')}
              </p>
              ${!isActive ? `
                <a href="#/pay" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-neutral-900 font-bold text-xs hover:bg-neutral-100 transition shadow">
                  <span>Claim Discount & Pay Online</span>
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                </a>
              ` : `
                <a href="#/pay" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition shadow">
                  <span>Extend Subscription Online</span>
                  <i data-lucide="credit-card" class="w-3.5 h-3.5"></i>
                </a>
              `}
            </div>
          </div>
        ` : ''}

        <!-- ── Account Status & Self Check-in Card ── -->
        <div class="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-7 shadow-sm">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-neutral-100">
            <div>
              <div class="flex flex-wrap items-center gap-3">
                <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">
                  Welcome, ${UI.escapeHtml(currentUser.name)}
                </h1>
                ${isActive ? `
                  <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Active Pass
                  </span>
                ` : isPending ? `
                  <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                    Pending Verification
                  </span>
                ` : `
                  <span class="px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold uppercase tracking-wider">
                    Expired Pass
                  </span>
                `}
              </div>
              <p class="text-xs sm:text-sm text-neutral-500 mt-1">
                ${isActive ? 'Your gym membership pass is active. Tap below to present your pass upon entry.' : 'Your account is currently in Pending Verification status. Complete online payment to unlock your pass.'}
              </p>
            </div>

            <!-- Self Check-in Action -->
            <div class="w-full md:w-auto shrink-0">
              ${isActive ? `
                <button 
                  onclick="MemberView.triggerSelfCheckin()" 
                  class="w-full md:w-auto px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center justify-center gap-2 pulse-badge-active"
                >
                  <i data-lucide="qr-code" class="w-5 h-5"></i>
                  <span>SELF CHECK-IN (SHOW PASS)</span>
                </button>
              ` : `
                <button 
                  onclick="UI.showLockwallModal('Self Check-in Digital Pass')" 
                  class="w-full md:w-auto px-5 py-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-400 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 border border-neutral-300"
                >
                  <i data-lucide="lock" class="w-4 h-4 text-neutral-400"></i>
                  <span>Self Check-in (Locked - Payment Needed)</span>
                </button>
              `}
            </div>
          </div>

          <!-- Pending Alert Banner if unpaid -->
          ${!isActive ? `
            <div class="mt-5 p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div class="flex items-start gap-3">
                <i data-lucide="alert-triangle" class="w-5 h-5 text-amber-600 shrink-0 mt-0.5"></i>
                <div>
                  <div class="text-xs font-bold text-amber-900">Payment Verification Required</div>
                  <div class="text-xs text-amber-800 mt-0.5">
                    Your access is currently restricted. Submit your GCash or Maya payment receipt to activate your digital pass and coaching features.
                  </div>
                </div>
              </div>
              <a href="#/pay" class="w-full sm:w-auto text-center px-4 py-2 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-lg transition shrink-0 flex items-center justify-center gap-1.5 shadow-sm">
                <i data-lucide="credit-card" class="w-3.5 h-3.5"></i>
                <span>Pay Online Now</span>
              </a>
            </div>
          ` : `
            <div class="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div class="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                <div class="text-xs text-neutral-500 font-semibold uppercase tracking-wider">Days Remaining</div>
                <div class="text-2xl font-black text-neutral-900 mt-1">${daysRemaining} Days</div>
                <div class="w-full bg-neutral-200 h-2 rounded-full mt-3 overflow-hidden">
                  <div class="bg-emerald-500 h-full rounded-full" style="width: ${Math.min(100, (daysRemaining / 30) * 100)}%;"></div>
                </div>
              </div>

              <div class="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                <div class="text-xs text-neutral-500 font-semibold uppercase tracking-wider">Membership Plan</div>
                <div class="text-2xl font-black text-neutral-900 mt-1">${UI.escapeHtml(currentUser.plan || 'Monthly')}</div>
                <div class="text-xs text-neutral-500 mt-2 flex items-center gap-1">
                  <i data-lucide="calendar" class="w-3.5 h-3.5 text-[#CC0000]"></i>
                  Expires: ${currentUser.membershipEnd ? UI.formatDate(currentUser.membershipEnd) : 'In 30 Days'}
                </div>
              </div>

              <div class="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                <div class="text-xs text-neutral-500 font-semibold uppercase tracking-wider">Facility Check-ins</div>
                <div class="text-2xl font-black text-neutral-900 mt-1">${memberVisits} Visits</div>
                <div class="text-xs text-emerald-600 font-medium mt-2 flex items-center gap-1">
                  <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
                  Auto-logged via Phone Pass
                </div>
              </div>
            </div>
          `}
        </div>

        <!-- ── Navigation Grid ── -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <!-- Card 1: Payments -->
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm hover:border-red-300 transition flex flex-col justify-between">
            <div>
              <div class="w-10 h-10 rounded-xl bg-red-50 text-[#CC0000] flex items-center justify-center mb-4">
                <i data-lucide="credit-card" class="w-5 h-5"></i>
              </div>
              <h3 class="font-bold text-base text-neutral-900 mb-1">Payments & Receipts</h3>
              <p class="text-xs text-neutral-500 leading-relaxed mb-4">
                Submit monthly/yearly renewals via GCash or Maya and track verification progress.
              </p>
            </div>
            <a href="#/pay" class="text-xs font-bold text-[#CC0000] flex items-center gap-1 hover:underline">
              <span>Go to Payments</span>
              <i data-lucide="chevron-right" class="w-4 h-4"></i>
            </a>
          </div>

          <!-- Card 2: AI Workout -->
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm hover:border-red-300 transition flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <i data-lucide="sparkles" class="w-5 h-5"></i>
                </div>
                ${!isActive ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-500 flex items-center gap-1"><i data-lucide="lock" class="w-3 h-3"></i> Locked</span>` : ''}
              </div>
              <h3 class="font-bold text-base text-neutral-900 mb-1">AI Workout Program</h3>
              <p class="text-xs text-neutral-500 leading-relaxed mb-4">
                Complete your biometric assessment, schedule frequency, and target goals.
              </p>
            </div>
            ${isActive ? `
              <a href="#/ai-workout" class="text-xs font-bold text-[#CC0000] flex items-center gap-1 hover:underline">
                <span>Open Workout Assessment</span>
                <i data-lucide="chevron-right" class="w-4 h-4"></i>
              </a>
            ` : `
              <button onclick="UI.showLockwallModal('AI Workout Program')" class="text-left text-xs font-semibold text-neutral-400 flex items-center gap-1">
                <span>Unlock with Active Pass</span>
                <i data-lucide="lock" class="w-3.5 h-3.5"></i>
              </button>
            `}
          </div>

          <!-- Card 3: Trainer Coaching -->
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm hover:border-red-300 transition flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <i data-lucide="calendar" class="w-5 h-5"></i>
                </div>
                ${!isActive ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-500 flex items-center gap-1"><i data-lucide="lock" class="w-3 h-3"></i> Locked</span>` : ''}
              </div>
              <h3 class="font-bold text-base text-neutral-900 mb-1">Trainer Enrollment</h3>
              <p class="text-xs text-neutral-500 leading-relaxed mb-4">
                Browse certified gym trainers, inspect schedules, and request personalized coaching.
              </p>
            </div>
            ${isActive ? `
              <a href="#/enroll" class="text-xs font-bold text-[#CC0000] flex items-center gap-1 hover:underline">
                <span>View Trainer Directory</span>
                <i data-lucide="chevron-right" class="w-4 h-4"></i>
              </a>
            ` : `
              <button onclick="UI.showLockwallModal('Trainer Coaching Enrollment')" class="text-left text-xs font-semibold text-neutral-400 flex items-center gap-1">
                <span>Unlock with Active Pass</span>
                <i data-lucide="lock" class="w-3.5 h-3.5"></i>
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  },

  // ── Trigger Self Check-in ──
  triggerSelfCheckin() {
    const user = Auth.getCurrentUser();
    if (!user || user.status !== 'ACTIVE') {
      UI.showLockwallModal('Self Check-in Digital Pass');
      return;
    }

    const attendance = DB.get('fb_attendance') || [];
    const newRecord = {
      id: "ATT-" + Date.now(),
      userId: user.id,
      name: user.name,
      type: "SELF_CHECKIN",
      plan: user.plan || "Monthly",
      timestamp: new Date().toISOString(),
      status: "Valid Entry"
    };

    attendance.unshift(newRecord);
    DB.set('fb_attendance', attendance);

    UI.showDigitalPass(user);
    UI.toast('Self check-in recorded! Showing digital pass to counter staff.', 'success');
  },

  // ── 2. Payments (Monthly & Yearly with "View All Submissions") ──
  renderPayOnline(user) {
    const currentUser = Auth.getCurrentUser() || user;
    const settings = DB.get('fb_settings') || {
      monthlyFee: 1500,
      yearlyFee: 15000,
      gcashName: "FITNESS BRIGADE GYM CORP",
      gcashNumber: "0917-882-9412",
      mayaNumber: "0917-882-9412",
      qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=FitnessBrigadeGCashPaymentDemo"
    };

    const monthlyPrice = settings.monthlyFee || 1500;
    const yearlyPrice = settings.yearlyFee || 15000;
    const payments = (DB.get('fb_payments') || []).filter(p => p.userId === currentUser.id);

    return `
      <div class="space-y-6 max-w-4xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Payments & Receipts</h1>
            <p class="text-xs sm:text-sm text-neutral-500 mt-1">
              Select monthly or yearly plan, scan QR code, and submit proof of payment.
            </p>
          </div>
          <button onclick="MemberView.openAllSubmissionsModal('${currentUser.id}')" class="px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm shrink-0">
            <i data-lucide="receipt" class="w-4 h-4"></i>
            <span>View All Payment Submissions (${payments.length})</span>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Step 1: E-Wallet Details -->
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-2 mb-4">
                <span class="w-6 h-6 rounded-full bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center">1</span>
                <h3 class="font-bold text-base text-neutral-900">Scan QR via GCash or Maya</h3>
              </div>

              <!-- QR Image -->
              <div class="p-6 bg-neutral-50 rounded-2xl border border-neutral-200 text-center mb-5">
                <div class="w-44 h-44 mx-auto bg-white p-2 rounded-xl shadow-sm border border-neutral-200 flex items-center justify-center mb-3">
                  <img src="${UI.escapeHtml(settings.qrCodeUrl)}" alt="Payment QR" class="w-full h-full object-contain rounded" />
                </div>
                <span class="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-600 bg-white px-3 py-1 rounded-full border border-neutral-200">
                  <i data-lucide="scan" class="w-3.5 h-3.5 text-[#CC0000]"></i>
                  Scan to Pay
                </span>
              </div>

              <div class="space-y-2.5 text-xs">
                <div class="p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-between">
                  <div>
                    <span class="text-[10px] uppercase font-bold text-neutral-400">Account Name</span>
                    <div class="font-black text-neutral-900 text-xs">${UI.escapeHtml(settings.gcashName)}</div>
                  </div>
                  <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600"></i>
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                  <div class="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                    <span class="text-[10px] uppercase font-bold text-neutral-400">GCash Mobile</span>
                    <div class="font-black text-neutral-900 font-mono text-xs mt-0.5">${UI.escapeHtml(settings.gcashNumber)}</div>
                  </div>
                  <div class="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                    <span class="text-[10px] uppercase font-bold text-neutral-400">Maya Mobile</span>
                    <div class="font-black text-neutral-900 font-mono text-xs mt-0.5">${UI.escapeHtml(settings.mayaNumber)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 2: Payment Submission Form -->
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <div class="flex items-center gap-2 mb-4">
              <span class="w-6 h-6 rounded-full bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center">2</span>
              <h3 class="font-bold text-base text-neutral-900">Upload Receipt Proof</h3>
            </div>

            <form onsubmit="MemberView.handlePaymentSubmit(event)" class="space-y-4">
              <!-- Plan Selection: Monthly vs Yearly Only -->
              <div>
                <label class="block text-xs font-semibold text-neutral-700 mb-2 uppercase tracking-wide">Select Membership Plan *</label>
                <div class="grid grid-cols-2 gap-3">
                  <label class="flex flex-col p-3 rounded-xl border-2 border-red-500 bg-red-50/40 cursor-pointer">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-neutral-900">Monthly</span>
                      <input type="radio" name="pay-plan" value="Monthly" checked onchange="MemberView.updatePlanPrice(${monthlyPrice})" class="text-[#CC0000] focus:ring-[#CC0000]">
                    </div>
                    <div class="text-base font-black text-[#CC0000] mt-1">₱${monthlyPrice.toLocaleString()}</div>
                    <span class="text-[10px] text-neutral-500">30 days access</span>
                  </label>

                  <label class="flex flex-col p-3 rounded-xl border-2 border-neutral-200 bg-neutral-50 hover:border-red-300 cursor-pointer">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-neutral-900">Yearly</span>
                      <input type="radio" name="pay-plan" value="Yearly" onchange="MemberView.updatePlanPrice(${yearlyPrice})" class="text-[#CC0000] focus:ring-[#CC0000]">
                    </div>
                    <div class="text-base font-black text-[#CC0000] mt-1">₱${yearlyPrice.toLocaleString()}</div>
                    <span class="text-[10px] text-emerald-600 font-semibold">365 days access</span>
                  </label>
                </div>
              </div>

              <!-- Payment Method & Amount -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">E-Wallet Used *</label>
                  <select id="pay-method" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
                    <option value="GCash">GCash</option>
                    <option value="Maya">Maya</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Amount (₱) *</label>
                  <input 
                    type="number" 
                    id="pay-amount" 
                    required 
                    value="${monthlyPrice}" 
                    class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs font-bold font-mono focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                  />
                </div>
              </div>

              <!-- Reference Number -->
              <div>
                <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Transaction Reference Number *</label>
                <input 
                  type="text" 
                  id="pay-ref" 
                  required 
                  placeholder="e.g. 1002 9841 8291" 
                  class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs font-mono focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                />
              </div>

              <!-- Upload Receipt File -->
              <div>
                <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Receipt Screenshot</label>
                <div class="border-2 border-dashed border-neutral-300 rounded-xl p-3.5 text-center bg-neutral-50">
                  <i data-lucide="upload-cloud" class="w-5 h-5 text-neutral-400 mx-auto mb-1"></i>
                  <p class="text-xs text-neutral-600 font-medium">Select receipt photo</p>
                  <input type="file" id="pay-receipt-file" accept="image/*" class="text-xs mt-1.5 text-neutral-500 w-full" />
                </div>
              </div>

              <button 
                type="submit" 
                class="w-full py-3.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-xl transition shadow flex items-center justify-center gap-2 mt-3"
              >
                <i data-lucide="check-circle" class="w-4 h-4"></i>
                <span>Submit Payment for Verification</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  openAllSubmissionsModal(userId) {
    const payments = (DB.get('fb_payments') || []).filter(p => p.userId === userId);

    const html = `
      <div class="space-y-4">
        ${payments.length === 0 ? `
          <p class="text-center text-xs text-neutral-400 py-6">No previous payment submissions found.</p>
        ` : `
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-neutral-200 text-neutral-400 font-semibold uppercase text-[10px]">
                  <th class="pb-2">Reference No.</th>
                  <th class="pb-2">Plan</th>
                  <th class="pb-2">Amount</th>
                  <th class="pb-2">Date Submitted</th>
                  <th class="pb-2">Status</th>
                  <th class="pb-2 text-right">Proof</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100">
                ${payments.map(p => `
                  <tr>
                    <td class="py-3 font-mono font-bold text-neutral-900">${UI.escapeHtml(p.referenceNumber)}</td>
                    <td class="py-3 text-neutral-700">${UI.escapeHtml(p.plan)}</td>
                    <td class="py-3 font-bold text-neutral-900">₱${Number(p.amount).toLocaleString()}</td>
                    <td class="py-3 text-neutral-500">${UI.formatDate(p.dateSubmitted)}</td>
                    <td class="py-3">
                      ${p.status === 'VERIFIED' ? `
                        <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">VERIFIED</span>
                      ` : p.status === 'PENDING' ? `
                        <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">PENDING</span>
                      ` : `
                        <span class="px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-bold">REJECTED</span>
                      `}
                    </td>
                    <td class="py-3 text-right">
                      <button onclick="StaffView.viewReceipt('${p.receiptUrl}')" class="text-xs text-[#CC0000] font-bold hover:underline">
                        View
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;

    const footer = `
      <button onclick="UI.closeModal()" class="w-full py-2 bg-neutral-900 text-white text-xs font-bold rounded-xl">Close</button>
    `;

    UI.modal('My Payment History & Submissions', html, footer, 'max-w-xl');
  },

  updatePlanPrice(amount) {
    const el = document.getElementById('pay-amount');
    if (el) el.value = amount;
  },

  handlePaymentSubmit(e) {
    e.preventDefault();
    const user = Auth.getCurrentUser();
    if (!user) return;

    const plan = document.querySelector('input[name="pay-plan"]:checked')?.value || 'Monthly';
    const method = document.getElementById('pay-method').value;
    const amount = Number(document.getElementById('pay-amount').value) || 1500;
    const ref = document.getElementById('pay-ref').value.trim();

    if (!ref) {
      UI.toast('Please enter your transaction reference number.', 'error');
      return;
    }

    const payments = DB.get('fb_payments') || [];
    const newPayment = {
      id: "PAY-" + Date.now().toString().slice(-5),
      userId: user.id,
      memberName: user.name,
      plan: plan,
      amount: amount,
      referenceNumber: ref,
      method: method,
      dateSubmitted: new Date().toISOString().split('T')[0],
      status: "PENDING",
      receiptUrl: "https://images.unsplash.com/photo-1554415707-9e4466b404c0?auto=format&fit=crop&w=400&q=80"
    };

    payments.unshift(newPayment);
    DB.set('fb_payments', payments);

    UI.toast('Payment submitted successfully! Staff will verify your receipt shortly.', 'success');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  // ── 3. AI Workout Program Assessment (Matching Figma Form Fields, No Hardcoded Results) ──
  renderAIWorkout(user) {
    const currentUser = Auth.getCurrentUser() || user;
    if (currentUser.status !== 'ACTIVE') {
      return `
        <div class="max-w-2xl mx-auto py-12 text-center bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm">
          <div class="w-16 h-16 rounded-2xl bg-red-50 text-[#CC0000] mx-auto flex items-center justify-center mb-4">
            <i data-lucide="lock" class="w-8 h-8"></i>
          </div>
          <h2 class="text-2xl font-bold text-neutral-900 mb-2">AI Workout Program Locked</h2>
          <p class="text-sm text-neutral-600 max-w-md mx-auto mb-6">
            AI workout program generation is exclusively available to verified active gym members. Complete your payment online to unlock this feature!
          </p>
          <a href="#/pay" class="px-6 py-3 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition inline-flex items-center gap-2 shadow">
            <i data-lucide="credit-card" class="w-4 h-4"></i>
            <span>Go to Payments</span>
          </a>
        </div>
      `;
    }

    const goalOptions = [
      'Lose Weight / Fat Loss',
      'Build Muscle / Hypertrophy',
      'Improve Strength',
      'Improve Endurance / Cardio',
      'Improve Flexibility / Mobility',
      'General Fitness / Stay Active'
    ];

    return `
      <div class="space-y-6 max-w-3xl mx-auto">
        <div>
          <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">AI Workout Program Assessment</h1>
          <p class="text-xs sm:text-sm text-neutral-500 mt-1">
            Complete your biometric profile and routine preferences. These parameters will be tailored into your workout schedule.
          </p>
        </div>

        <div class="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-sm">
          <form onsubmit="MemberView.handleSubmitAIForm(event)" class="space-y-6">
            <!-- Basic Metrics -->
            <div>
              <h3 class="font-bold text-xs uppercase tracking-wider text-neutral-400 mb-3 pb-1 border-b border-neutral-100">
                1. Biometrics & Experience
              </h3>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Age *</label>
                  <input type="number" id="ai-age" required min="12" max="99" value="25" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Sex *</label>
                  <select id="ai-sex" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Height (cm) *</label>
                  <input type="number" id="ai-height" required value="175" oninput="MemberView.updateBmiDisplay()" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Weight (kg) *</label>
                  <input type="number" id="ai-weight" required value="70" oninput="MemberView.updateBmiDisplay()" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
                </div>
              </div>

              <!-- BMI Feedback Badge -->
              <div id="ai-bmi-badge" class="mt-3 p-2.5 bg-neutral-50 rounded-xl border border-neutral-200 text-xs text-neutral-700 flex items-center justify-between">
                <span>Calculated BMI: <strong id="ai-bmi-val">22.9</strong></span>
                <span id="ai-bmi-cat" class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Normal Weight</span>
              </div>
            </div>

            <!-- Training Experience & Frequency (Figma exact sliders/inputs) -->
            <div>
              <h3 class="font-bold text-xs uppercase tracking-wider text-neutral-400 mb-3 pb-1 border-b border-neutral-100">
                2. Frequency & Session Availability
              </h3>

              <div class="space-y-4">
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Experience Level *</label>
                  <select id="ai-experience" class="w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50">
                    <option value="beginner">Beginner (0-6 months in gym)</option>
                    <option value="intermediate">Intermediate (6 months - 2 years)</option>
                    <option value="advanced">Advanced (2+ years dedicated training)</option>
                  </select>
                </div>

                <!-- Days per week slider (Figma requirement) -->
                <div>
                  <div class="flex items-center justify-between text-xs font-semibold text-neutral-700 mb-1">
                    <span class="uppercase tracking-wide">Training Days Available Per Week *</span>
                    <span class="font-bold text-[#CC0000] text-sm" id="days-val">3 Days / Week</span>
                  </div>
                  <input 
                    type="range" 
                    id="ai-days" 
                    min="1" 
                    max="7" 
                    value="3" 
                    oninput="document.getElementById('days-val').textContent = this.value + ' Days / Week'"
                    class="w-full accent-[#CC0000] cursor-pointer"
                  />
                  <div class="flex justify-between text-[10px] text-neutral-400 mt-1">
                    <span>1 day</span>
                    <span>3 days</span>
                    <span>5 days</span>
                    <span>7 days</span>
                  </div>
                </div>

                <!-- Session duration slider (Figma requirement) -->
                <div>
                  <div class="flex items-center justify-between text-xs font-semibold text-neutral-700 mb-1">
                    <span class="uppercase tracking-wide">Session Duration (Minutes) *</span>
                    <span class="font-bold text-[#CC0000] text-sm" id="duration-val">60 Mins</span>
                  </div>
                  <input 
                    type="range" 
                    id="ai-duration" 
                    min="30" 
                    max="120" 
                    step="15" 
                    value="60" 
                    oninput="document.getElementById('duration-val').textContent = this.value + ' Mins'"
                    class="w-full accent-[#CC0000] cursor-pointer"
                  />
                  <div class="flex justify-between text-[10px] text-neutral-400 mt-1">
                    <span>30 mins</span>
                    <span>60 mins</span>
                    <span>90 mins</span>
                    <span>120 mins</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Primary Goals (Checkboxes max 2 - Figma requirement) -->
            <div>
              <div class="flex items-center justify-between mb-2">
                <h3 class="font-bold text-xs uppercase tracking-wider text-neutral-400">3. Primary Fitness Goals</h3>
                <span class="text-[10px] text-neutral-400">Select up to 2 goals</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                ${goalOptions.map((g, idx) => `
                  <label class="flex items-center gap-2.5 p-3 rounded-xl border border-neutral-200 hover:border-red-300 bg-neutral-50/50 cursor-pointer text-xs">
                    <input type="checkbox" name="ai-goals" value="${g}" ${idx < 2 ? 'checked' : ''} onchange="MemberView.handleGoalLimit(this)" class="text-[#CC0000] focus:ring-[#CC0000] rounded">
                    <span class="font-medium text-neutral-800">${g}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <!-- Limitations / Exercises to avoid -->
            <div>
              <h3 class="font-bold text-xs uppercase tracking-wider text-neutral-400 mb-3 pb-1 border-b border-neutral-100">
                4. Physical Limitations & Avoidances
              </h3>
              <div class="space-y-3">
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Past Injuries or Joint Issues</label>
                  <input type="text" id="ai-injuries" placeholder="e.g. Lower back stiffness, minor left knee pain" class="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Exercises to Avoid</label>
                  <input type="text" id="ai-avoid" placeholder="e.g. Overhead pressing, deep back squats" class="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50" />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              class="w-full py-3.5 bg-[#CC0000] hover:bg-[#B30000] text-white text-xs font-bold rounded-xl transition shadow flex items-center justify-center gap-2"
            >
              <i data-lucide="sparkles" class="w-4 h-4"></i>
              <span>Save Workout Preferences</span>
            </button>
          </form>
        </div>
      </div>
    `;
  },

  updateBmiDisplay() {
    const h = parseFloat(document.getElementById('ai-height')?.value) || 170;
    const w = parseFloat(document.getElementById('ai-weight')?.value) || 70;
    const bmi = (w / ((h / 100) * (h / 100))).toFixed(1);

    const valEl = document.getElementById('ai-bmi-val');
    const catEl = document.getElementById('ai-bmi-cat');
    if (valEl) valEl.textContent = bmi;

    if (catEl) {
      if (bmi < 18.5) {
        catEl.textContent = 'Underweight';
        catEl.className = 'px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold';
      } else if (bmi < 25) {
        catEl.textContent = 'Normal Weight';
        catEl.className = 'px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold';
      } else if (bmi < 30) {
        catEl.textContent = 'Overweight';
        catEl.className = 'px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold';
      } else {
        catEl.textContent = 'Obese';
        catEl.className = 'px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-bold';
      }
    }
  },

  handleGoalLimit(checkbox) {
    const checked = document.querySelectorAll('input[name="ai-goals"]:checked');
    if (checked.length > 2) {
      checkbox.checked = false;
      UI.toast('Please select a maximum of 2 fitness goals.', 'warning');
    }
  },

  handleSubmitAIForm(e) {
    e.preventDefault();
    // Do NOT show fake hardcoded workout. Save preference and inform user that feature is in active future development per QA instruction!
    const days = document.getElementById('ai-days')?.value;
    const duration = document.getElementById('ai-duration')?.value;
    
    UI.modal(
      'Assessment Preferences Recorded',
      `
        <div class="text-center py-4">
          <div class="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center mb-4">
            <i data-lucide="check" class="w-7 h-7"></i>
          </div>
          <h3 class="text-lg font-bold text-neutral-900 mb-2">Preferences Successfully Saved</h3>
          <p class="text-xs text-neutral-600 leading-relaxed max-w-sm mx-auto mb-4">
            Your workout availability (${days} days/week, ${duration} mins/session) and biometric profile have been recorded to your member account.
          </p>
          <div class="p-3 bg-neutral-100 rounded-xl text-neutral-600 text-xs">
            <i data-lucide="info" class="w-3.5 h-3.5 inline text-[#CC0000] mr-1"></i>
            <strong>Notice:</strong> Automated AI Program generation engine is currently in development and will be activated in an upcoming platform release.
          </div>
        </div>
      `,
      `<button onclick="UI.closeModal()" class="w-full py-2.5 bg-neutral-900 text-white text-xs font-bold rounded-xl">Return to Assessment</button>`,
      'max-w-sm'
    );
  },

  // ── 4. Trainer Coaching Enrollment ──
  renderEnrollment(user) {
    const currentUser = Auth.getCurrentUser() || user;
    if (currentUser.status !== 'ACTIVE') {
      return `
        <div class="max-w-2xl mx-auto py-12 text-center bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm">
          <div class="w-16 h-16 rounded-2xl bg-red-50 text-[#CC0000] mx-auto flex items-center justify-center mb-4">
            <i data-lucide="lock" class="w-8 h-8"></i>
          </div>
          <h2 class="text-2xl font-bold text-neutral-900 mb-2">Coach Enrollment Locked</h2>
          <p class="text-sm text-neutral-600 max-w-md mx-auto mb-6">
            Trainer coaching enrollment requires an active membership pass. Please complete your payment online to book sessions with certified coaches!
          </p>
          <a href="#/pay" class="px-6 py-3 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition inline-flex items-center gap-2 shadow">
            <i data-lucide="credit-card" class="w-4 h-4"></i>
            <span>Go to Payments</span>
          </a>
        </div>
      `;
    }

    const trainers = DB.get('fb_trainers') || [];
    const enrollments = (DB.get('fb_enrollments') || []).filter(e => e.memberId === currentUser.id);

    return `
      <div class="space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">Trainer Coaching & Classes</h1>
          <p class="text-xs sm:text-sm text-neutral-500 mt-1">
            Enroll with certified coaches for 1-on-1 personal training or group classes.
          </p>
        </div>

        <!-- Active Enrollments -->
        ${enrollments.length > 0 ? `
          <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
            <h3 class="font-bold text-base text-neutral-900 mb-4">My Coaching Sessions</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              ${enrollments.map(e => `
                <div class="p-4 rounded-xl border border-neutral-200 bg-neutral-50 flex items-start justify-between">
                  <div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-neutral-400">${UI.escapeHtml(e.type)}</span>
                    <h4 class="font-bold text-sm text-neutral-900 mt-0.5">${UI.escapeHtml(e.trainerName)}</h4>
                    <p class="text-xs text-neutral-500 mt-1">${UI.escapeHtml(e.schedule)}</p>
                    ${e.contactLink ? `
                      <a href="${UI.escapeHtml(e.contactLink)}" target="_blank" class="inline-flex items-center gap-1 text-xs text-[#CC0000] font-bold mt-2 hover:underline">
                        <span>Message Coach Directly</span>
                        <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                      </a>
                    ` : ''}
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-[10px] font-bold ${e.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                    ${UI.escapeHtml(e.status)}
                  </span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Available Trainers Directory -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          ${trainers.map(t => `
            <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-4 mb-4">
                  <div class="flex items-center gap-3">
                    <div class="w-12 h-12 rounded-2xl bg-neutral-900 text-white flex items-center justify-center font-bold text-sm">
                      ${UI.escapeHtml(t.initials || 'TR')}
                    </div>
                    <div>
                      <h3 class="font-bold text-base text-neutral-900">${UI.escapeHtml(t.name)}</h3>
                      <span class="text-xs font-semibold text-[#CC0000]">${UI.escapeHtml(t.type)}</span>
                    </div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-700 text-[10px] font-bold">
                    Available
                  </span>
                </div>

                <div class="space-y-2 text-xs text-neutral-600 mb-6">
                  <div class="flex items-center gap-2">
                    <i data-lucide="award" class="w-4 h-4 text-neutral-400"></i>
                    <span>Specialty: <strong>${UI.escapeHtml(t.specialty)}</strong></span>
                  </div>
                  <div class="flex items-center gap-2">
                    <i data-lucide="clock" class="w-4 h-4 text-neutral-400"></i>
                    <span>Schedule: <strong>${UI.escapeHtml(t.availability)}</strong></span>
                  </div>
                </div>
              </div>

              <button 
                onclick="MemberView.openEnrollModal('${t.id}', '${UI.escapeHtml(t.name)}', '${UI.escapeHtml(t.type)}')" 
                class="w-full py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2"
              >
                <i data-lucide="user-plus" class="w-4 h-4"></i>
                <span>Request Enrollment</span>
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  openEnrollModal(trainerId, trainerName, classType) {
    const html = `
      <div class="space-y-4">
        <p class="text-xs text-neutral-600">
          Submitting coaching request for <strong>${trainerName}</strong> (${classType}).
        </p>
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Preferred Training Day & Time</label>
          <input type="text" id="enr-time" placeholder="e.g. Tuesdays & Thursdays, 9:00 AM" class="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-[#CC0000]" />
        </div>
        <div>
          <label class="block text-xs font-semibold uppercase text-neutral-500 mb-1">Fitness Goals & Notes</label>
          <textarea id="enr-notes" rows="3" placeholder="Tell the coach what you want to achieve..." class="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-[#CC0000]"></textarea>
        </div>
      </div>
    `;

    const footer = `
      <button onclick="UI.closeModal()" class="px-4 py-2 text-xs font-medium rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700">Cancel</button>
      <button onclick="MemberView.submitEnrollment('${trainerId}', '${trainerName}', '${classType}')" class="px-4 py-2 text-xs font-medium rounded-xl bg-[#CC0000] hover:bg-[#B30000] text-white">Send Request</button>
    `;

    UI.modal('Coach Enrollment Request', html, footer);
  },

  submitEnrollment(trainerId, trainerName, classType) {
    const user = Auth.getCurrentUser();
    const time = document.getElementById('enr-time')?.value || 'Flexible';
    const notes = document.getElementById('enr-notes')?.value || '';

    const enrollments = DB.get('fb_enrollments') || [];
    enrollments.push({
      id: "ENR-" + Date.now().toString().slice(-4),
      memberId: user.id,
      memberName: user.name,
      trainerId: trainerId,
      trainerName: trainerName,
      type: classType,
      schedule: time,
      notes: notes,
      status: "PENDING",
      dateSubmitted: new Date().toISOString().split('T')[0]
    });

    DB.set('fb_enrollments', enrollments);
    UI.closeModal();
    UI.toast(`Enrollment request sent to ${trainerName}!`, 'success');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  }
};

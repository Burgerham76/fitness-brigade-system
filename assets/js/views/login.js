/* Fitness Brigade — Login & Member Self-Registration View */
const LoginView = {
  activeTab: 'signin', // 'signin' or 'register'

  render() {
    const settings = DB.get('fb_settings') || { monthlyFee: 1500, yearlyFee: 15000 };

    return `
      <div class="min-h-screen flex flex-col md:flex-row bg-white">
        <!-- ── Left Brand Panel (Figma Pixel Parity) ── -->
        <div class="relative bg-[#111111] overflow-hidden flex flex-col justify-center md:w-[50%] lg:w-[45%] px-8 py-10 md:py-0 md:px-14 shrink-0">
          <!-- Geometric Accents -->
          <div class="absolute top-0 right-0 bg-[#CC0000] brand-polygon-top opacity-15" style="width: 320px; height: 320px;"></div>
          <div class="absolute bottom-0 left-0 bg-[#CC0000] brand-polygon-bottom opacity-10" style="width: 260px; height: 260px;"></div>
          <div class="absolute top-1/3 right-8 hidden md:block w-0.5 h-24 bg-[#CC0000] opacity-40 rounded-full"></div>

          <div class="relative z-10 max-w-md">
            <div class="mb-1">
              <span class="text-[#CC0000] text-xs font-black tracking-[0.35em] uppercase">FITNESS</span>
            </div>
            <h1 class="text-4xl lg:text-5xl font-black text-white tracking-tight leading-none mb-3">
              BRIGADE
            </h1>
            <p class="text-neutral-400 text-sm mb-10 leading-relaxed font-normal">
              Enterprise facility management & digital member experience platform.
            </p>

            <!-- Feature Points -->
            <div class="space-y-4">
              <div class="flex items-center gap-3.5">
                <div class="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#CC0000] shrink-0">
                  <i data-lucide="qr-code" class="w-4 h-4"></i>
                </div>
                <span class="text-xs text-neutral-300 font-medium">Instant Self Check-in with Digital Member Pass</span>
              </div>
              <div class="flex items-center gap-3.5">
                <div class="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#CC0000] shrink-0">
                  <i data-lucide="sparkles" class="w-4 h-4"></i>
                </div>
                <span class="text-xs text-neutral-300 font-medium">AI-driven personalized workout generation</span>
              </div>
              <div class="flex items-center gap-3.5">
                <div class="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#CC0000] shrink-0">
                  <i data-lucide="calendar" class="w-4 h-4"></i>
                </div>
                <span class="text-xs text-neutral-300 font-medium">Online coaching enrollment and trainer booking</span>
              </div>
              <div class="flex items-center gap-3.5">
                <div class="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#CC0000] shrink-0">
                  <i data-lucide="credit-card" class="w-4 h-4"></i>
                </div>
                <span class="text-xs text-neutral-300 font-medium">Seamless GCash & Maya online subscription verification</span>
              </div>
            </div>

            <!-- Demo Quick Access Panel -->
            <div class="mt-12 pt-6 border-t border-neutral-800/80">
              <div class="text-[10px] uppercase font-bold text-neutral-400 tracking-wider mb-2.5">
                Quick Demo Accounts (Click to Fill):
              </div>
              <div class="flex flex-wrap gap-1.5">
                <button type="button" onclick="LoginView.fillDemo('admin@gym.com', 'password')" class="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-300 hover:text-white hover:border-red-600 transition font-medium">Admin</button>
                <button type="button" onclick="LoginView.fillDemo('owner@gym.com', 'password')" class="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-300 hover:text-white hover:border-red-600 transition font-medium">Owner</button>
                <button type="button" onclick="LoginView.fillDemo('staff@gym.com', 'password')" class="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-300 hover:text-white hover:border-red-600 transition font-medium">Staff</button>
                <button type="button" onclick="LoginView.fillDemo('trainer@gym.com', 'password')" class="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-300 hover:text-white hover:border-red-600 transition font-medium">Trainer</button>
                <button type="button" onclick="LoginView.fillDemo('member@gym.com', 'password')" class="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800 text-[11px] text-emerald-300 hover:text-white transition font-medium">Member (Active)</button>
                <button type="button" onclick="LoginView.fillDemo('pending@gym.com', 'password')" class="px-2.5 py-1 rounded-lg bg-amber-950/60 border border-amber-800 text-[11px] text-amber-300 hover:text-white transition font-medium">Member (Pending)</button>
              </div>
            </div>
          </div>
        </div>

        <!-- ── Right Form Panel (Tabs: Sign In vs Register) ── -->
        <div class="flex-1 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-20 overflow-y-auto">
          <div class="max-w-md w-full mx-auto">
            <!-- Tabs Header -->
            <div class="flex border-b border-neutral-200 mb-8">
              <button 
                onclick="LoginView.switchTab('signin')" 
                class="flex-1 pb-3 text-sm font-bold text-center border-b-2 transition ${this.activeTab === 'signin' ? 'border-[#CC0000] text-[#CC0000]' : 'border-transparent text-neutral-400 hover:text-neutral-700'}"
              >
                Sign In
              </button>
              <button 
                onclick="LoginView.switchTab('register')" 
                class="flex-1 pb-3 text-sm font-bold text-center border-b-2 transition ${this.activeTab === 'register' ? 'border-[#CC0000] text-[#CC0000]' : 'border-transparent text-neutral-400 hover:text-neutral-700'}"
              >
                Register as Member
              </button>
            </div>

            ${this.activeTab === 'signin' ? this.renderSignInForm() : this.renderRegisterForm(settings)}
          </div>
        </div>
      </div>
    `;
  },

  renderSignInForm() {
    return `
      <div>
        <div class="mb-6">
          <h2 class="text-2xl font-bold text-[#111111]">Welcome Back</h2>
          <p class="text-xs text-neutral-500 mt-1">Sign in with your email address to access your account.</p>
        </div>

        <form id="signin-form" onsubmit="LoginView.handleSignIn(event)" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-neutral-700 mb-1.5 uppercase tracking-wide">Email Address</label>
            <input 
              type="email" 
              id="login-email" 
              required 
              placeholder="member@gym.com" 
              class="w-full px-4 py-3 rounded-xl border border-neutral-300 text-sm focus:ring-2 focus:ring-[#CC0000] focus:border-[#CC0000] outline-none transition bg-neutral-50 focus:bg-white"
            />
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-xs font-semibold text-neutral-700 uppercase tracking-wide">Password</label>
              <span class="text-[11px] text-neutral-400">Default demo: password</span>
            </div>
            <input 
              type="password" 
              id="login-password" 
              required 
              placeholder="••••••••" 
              class="w-full px-4 py-3 rounded-xl border border-neutral-300 text-sm focus:ring-2 focus:ring-[#CC0000] focus:border-[#CC0000] outline-none transition bg-neutral-50 focus:bg-white"
            />
          </div>

          <button 
            type="submit" 
            class="w-full py-3.5 px-4 bg-[#CC0000] hover:bg-[#B30000] text-white text-sm font-bold rounded-xl transition shadow-sm flex items-center justify-center gap-2 mt-2"
          >
            <span>Sign In to Dashboard</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </form>

        <div class="mt-8 pt-6 border-t border-neutral-200 text-center">
          <p class="text-xs text-neutral-600">
            Don't have a gym membership account yet? 
            <button onclick="LoginView.switchTab('register')" class="text-[#CC0000] font-bold hover:underline ml-1">
              Register now
            </button>
          </p>
        </div>
      </div>
    `;
  },

  renderRegisterForm(settings) {
    return `
      <div>
        <div class="mb-6">
          <h2 class="text-2xl font-bold text-[#111111]">Create Member Account</h2>
          <p class="text-xs text-neutral-500 mt-1">Register your profile to begin your fitness journey.</p>
        </div>

        <form id="register-form" onsubmit="LoginView.handleRegister(event)" class="space-y-4">
          <!-- Full Name -->
          <div>
            <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Full Name *</label>
            <input 
              type="text" 
              id="reg-fullname" 
              required 
              placeholder="e.g. Juan dela Cruz" 
              class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50 focus:bg-white"
            />
          </div>

          <!-- Email & Phone -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Email Address *</label>
              <input 
                type="email" 
                id="reg-email" 
                required 
                placeholder="juan@example.com" 
                class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50 focus:bg-white"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Contact Phone *</label>
              <input 
                type="text" 
                id="reg-phone" 
                required 
                placeholder="0917-123-4567" 
                class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50 focus:bg-white"
              />
            </div>
          </div>

          <!-- Home Address -->
          <div>
            <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Complete Home Address</label>
            <input 
              type="text" 
              id="reg-address" 
              placeholder="Unit #, Street, Barangay, City" 
              class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50 focus:bg-white"
            />
          </div>

          <!-- Emergency Contact Info -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Emergency Contact Name</label>
              <input 
                type="text" 
                id="reg-emg-name" 
                placeholder="Parent / Spouse / Sibling" 
                class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50 focus:bg-white"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Emergency Contact Phone</label>
              <input 
                type="text" 
                id="reg-emg-phone" 
                placeholder="0918-987-6543" 
                class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50 focus:bg-white"
              />
            </div>
          </div>

          <!-- Membership Plan Selection -->
          <div>
            <label class="block text-xs font-semibold text-neutral-700 mb-2 uppercase tracking-wide">Select Desired Membership Plan *</label>
            <div class="grid grid-cols-2 gap-3">
              <label class="relative flex flex-col p-3 rounded-xl border-2 border-red-500 bg-red-50/40 cursor-pointer">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-neutral-900">Monthly Plan</span>
                  <input type="radio" name="reg-plan" value="Monthly" checked class="text-[#CC0000] focus:ring-[#CC0000]">
                </div>
                <div class="text-lg font-black text-[#CC0000] mt-1">₱${(settings.monthlyFee || 1500).toLocaleString()}</div>
                <span class="text-[10px] text-neutral-500">Billed monthly</span>
              </label>

              <label class="relative flex flex-col p-3 rounded-xl border-2 border-neutral-200 bg-neutral-50 hover:border-red-300 cursor-pointer">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-neutral-900">Yearly Plan</span>
                  <input type="radio" name="reg-plan" value="Yearly" class="text-[#CC0000] focus:ring-[#CC0000]">
                </div>
                <div class="text-lg font-black text-[#CC0000] mt-1">₱${(settings.yearlyFee || 15000).toLocaleString()}</div>
                <span class="text-[10px] text-emerald-600 font-semibold">Save ₱3,000 / year</span>
              </label>
            </div>
          </div>

          <!-- Password & Confirm -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Account Password *</label>
              <input 
                type="password" 
                id="reg-pass" 
                required 
                placeholder="••••••••" 
                class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50 focus:bg-white"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Confirm Password *</label>
              <input 
                type="password" 
                id="reg-confirm-pass" 
                required 
                placeholder="••••••••" 
                class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50 focus:bg-white"
              />
            </div>
          </div>

          <div class="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-neutral-600 text-[11px] leading-relaxed">
            <i data-lucide="info" class="w-3.5 h-3.5 inline text-[#CC0000] mr-1 -mt-0.5"></i>
            Upon creating your account, your status will be set to <strong>Pending Verification</strong>. You can then log in and complete your payment online via GCash/Maya to activate full access.
          </div>

          <button 
            type="submit" 
            class="w-full py-3.5 px-4 bg-[#CC0000] hover:bg-[#B30000] text-white text-sm font-bold rounded-xl transition shadow-sm flex items-center justify-center gap-2"
          >
            <i data-lucide="user-plus" class="w-4 h-4"></i>
            <span>Register Member Account</span>
          </button>
        </form>

        <div class="mt-6 pt-4 border-t border-neutral-200 text-center">
          <p class="text-xs text-neutral-600">
            Already have an account? 
            <button onclick="LoginView.switchTab('signin')" class="text-[#CC0000] font-bold hover:underline ml-1">
              Sign In
            </button>
          </p>
        </div>
      </div>
    `;
  },

  switchTab(tab) {
    this.activeTab = tab;
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  fillDemo(email, pass) {
    this.switchTab('signin');
    setTimeout(() => {
      const emailEl = document.getElementById('login-email');
      const passEl = document.getElementById('login-password');
      if (emailEl) emailEl.value = email;
      if (passEl) passEl.value = pass;
    }, 50);
  },

  handleSignIn(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-password').value;

    const res = Auth.login(email, pass);
    if (res.success) {
      UI.toast(`Welcome back, ${res.user.name}!`, 'success');
      window.location.hash = '#/dashboard';
      if (typeof App !== 'undefined' && App.render) {
        App.render();
      }
    } else {
      UI.toast(res.message, 'error');
    }
  },

  handleRegister(e) {
    e.preventDefault();
    const fullName = document.getElementById('reg-fullname').value;
    const email = document.getElementById('reg-email').value;
    const phone = document.getElementById('reg-phone').value;
    const address = document.getElementById('reg-address').value;
    const emergencyContactName = document.getElementById('reg-emg-name').value;
    const emergencyContactPhone = document.getElementById('reg-emg-phone').value;
    const plan = document.querySelector('input[name="reg-plan"]:checked')?.value || 'Monthly';
    const password = document.getElementById('reg-pass').value;
    const confirmPass = document.getElementById('reg-confirm-pass').value;

    if (password !== confirmPass) {
      UI.toast('Passwords do not match. Please re-enter.', 'error');
      return;
    }

    if (password.length < 4) {
      UI.toast('Password must be at least 4 characters long.', 'warning');
      return;
    }

    const res = Auth.registerMember({
      fullName,
      email,
      phone,
      address,
      emergencyContactName,
      emergencyContactPhone,
      plan,
      password
    });

    if (res.success) {
      UI.toast(res.message, 'success');
      // Switch back to login and pre-fill email
      this.activeTab = 'signin';
      if (typeof App !== 'undefined' && App.render) {
        App.render();
      }
      setTimeout(() => {
        const emailEl = document.getElementById('login-email');
        if (emailEl) emailEl.value = email;
        const passEl = document.getElementById('login-password');
        if (passEl) passEl.focus();
      }, 50);
    } else {
      UI.toast(res.message, 'error');
    }
  }
};


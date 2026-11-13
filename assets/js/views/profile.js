/* Fitness Brigade — Profile & Account Settings View (Matching Figma ProfilePage.tsx) */
const ProfileView = {
  render(user) {
    const freshUser = Auth.getCurrentUser() || user;
    const isTrainer = freshUser.role === 'TRAINER';

    const roleLabels = {
      ADMIN: 'System Admin',
      OWNER: 'Gym Owner',
      STAFF: 'Staff',
      TRAINER: 'Trainer/Instructor',
      MEMBER: 'Member'
    };

    return `
      <div class="space-y-6 max-w-3xl mx-auto">
        <!-- Page Header -->
        <div>
          <h1 class="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">My Profile & Account Settings</h1>
          <p class="text-xs sm:text-sm text-neutral-500 mt-1">Manage your account information, update security credentials, and configure messaging channels.</p>
        </div>

        <!-- Profile Overview Card -->
        <div class="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
          <div class="flex items-center gap-5">
            <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#CC0000] text-white flex items-center justify-center font-black text-2xl shadow-md shrink-0">
              ${UI.escapeHtml(freshUser.avatar || 'FB')}
            </div>
            <div>
              <h2 class="text-xl font-bold text-[#111111]">${UI.escapeHtml(freshUser.name)}</h2>
              <div class="flex items-center gap-2 mt-1">
                <span class="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-800 text-xs font-semibold">
                  ${roleLabels[freshUser.role] || freshUser.role}
                </span>
                <span class="text-xs text-neutral-400 font-mono">${UI.escapeHtml(freshUser.email)}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Edit Profile & Password Form -->
        <div class="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-sm">
          <form onsubmit="ProfileView.handleSave(event)" class="space-y-6">
            <!-- Basic Details -->
            <div>
              <h3 class="font-bold text-sm text-neutral-900 uppercase tracking-wider mb-4 pb-2 border-b border-neutral-100">
                Personal Information
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Full Name *</label>
                  <input 
                    type="text" 
                    id="prof-name" 
                    required 
                    value="${UI.escapeHtml(freshUser.name)}" 
                    class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Email Address</label>
                  <input 
                    type="email" 
                    disabled 
                    value="${UI.escapeHtml(freshUser.email)}" 
                    class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-xs text-neutral-400 bg-neutral-100 cursor-not-allowed"
                  />
                  <span class="text-[10px] text-neutral-400 mt-0.5 block">Email cannot be changed directly</span>
                </div>
              </div>
            </div>

            <!-- Trainer Messaging Link (Figma Requirement) -->
            ${isTrainer ? `
              <div class="pt-2">
                <h3 class="font-bold text-sm text-neutral-900 uppercase tracking-wider mb-2 pb-2 border-b border-neutral-100 flex items-center gap-2">
                  <i data-lucide="link" class="w-4 h-4 text-[#CC0000]"></i>
                  Trainer Preferred Messaging Channel
                </h3>
                <p class="text-xs text-neutral-500 mb-3 leading-relaxed">
                  When clients are enrolled in your classes, they receive this direct link to contact you (Telegram, WhatsApp, Facebook Messenger, or Instagram).
                </p>
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Direct Chat Link URL *</label>
                  <input 
                    type="url" 
                    id="prof-contact-link" 
                    required 
                    placeholder="https://t.me/your_trainer_username or https://wa.me/..." 
                    value="${UI.escapeHtml(freshUser.contactLink || '')}" 
                    class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs font-mono focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                  />
                </div>
              </div>
            ` : ''}

            <!-- Change Password -->
            <div class="pt-2">
              <h3 class="font-bold text-sm text-neutral-900 uppercase tracking-wider mb-4 pb-2 border-b border-neutral-100">
                Security & Password
              </h3>
              <div class="space-y-4">
                <div>
                  <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Current Password</label>
                  <input 
                    type="password" 
                    id="prof-curr-pass" 
                    placeholder="Enter current password to verify" 
                    class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                  />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">New Password</label>
                    <input 
                      type="password" 
                      id="prof-new-pass" 
                      placeholder="Leave blank to keep unchanged" 
                      class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wide">Confirm New Password</label>
                    <input 
                      type="password" 
                      id="prof-confirm-pass" 
                      placeholder="Confirm new password" 
                      class="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs focus:ring-2 focus:ring-[#CC0000] outline-none bg-neutral-50"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Submit Button -->
            <div class="pt-4 flex items-center justify-end">
              <button 
                type="submit" 
                class="px-6 py-3 bg-[#CC0000] hover:bg-[#B30000] text-white font-bold text-xs rounded-xl transition shadow flex items-center gap-2"
              >
                <i data-lucide="check" class="w-4 h-4"></i>
                <span>Save Profile Changes</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  handleSave(e) {
    e.preventDefault();
    const user = Auth.getCurrentUser();
    if (!user) return;

    const name = document.getElementById('prof-name').value.trim();
    const currPass = document.getElementById('prof-curr-pass').value;
    const newPass = document.getElementById('prof-new-pass').value;
    const confirmPass = document.getElementById('prof-confirm-pass').value;
    const contactLinkEl = document.getElementById('prof-contact-link');

    if (!name) {
      UI.toast('Name cannot be empty.', 'error');
      return;
    }

    if (newPass) {
      if (currPass !== user.password) {
        UI.toast('Current password does not match.', 'error');
        return;
      }
      if (newPass !== confirmPass) {
        UI.toast('New passwords do not match.', 'error');
        return;
      }
      if (newPass.length < 4) {
        UI.toast('New password must be at least 4 characters.', 'warning');
        return;
      }
    }

    // Update DB
    const users = DB.get('fb_users') || [];
    const dbUser = users.find(u => u.id === user.id);
    if (dbUser) {
      dbUser.name = name;
      dbUser.avatar = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'FB';
      if (newPass) {
        dbUser.password = newPass;
      }
      if (contactLinkEl) {
        dbUser.contactLink = contactLinkEl.value.trim();
      }
      DB.set('fb_users', users);
      Auth.setSession(dbUser);
    }

    UI.toast('Profile and account credentials updated successfully!', 'success');
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  }
};


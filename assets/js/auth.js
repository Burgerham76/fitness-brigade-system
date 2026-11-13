/* Fitness Brigade — Authentication & Session Manager */
const Auth = {
  SESSION_KEY: 'fb_current_user',

  getSession() {
    try {
      const userStr = sessionStorage.getItem(this.SESSION_KEY) || localStorage.getItem(this.SESSION_KEY);
      return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
      return null;
    }
  },

  setSession(user) {
    sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
  },

  clearSession() {
    sessionStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem(this.SESSION_KEY);
  },

  // Refresh current user session from DB (e.g. after status update from PENDING to ACTIVE)
  getCurrentUser() {
    const session = this.getSession();
    if (!session) return null;
    const users = DB.get('fb_users') || [];
    const freshUser = users.find(u => u.id === session.id);
    if (freshUser) {
      this.setSession(freshUser);
      return freshUser;
    }
    return session;
  },

  login(email, password) {
    const users = DB.get('fb_users') || [];
    const found = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

    if (!found) {
      return { success: false, message: 'No account found with this email address.' };
    }

    if (found.password !== password) {
      return { success: false, message: 'Invalid password. Please check your credentials.' };
    }

    this.setSession(found);
    return { success: true, user: found };
  },

  registerMember(data) {
    const users = DB.get('fb_users') || [];
    const existing = users.find(u => u.email.toLowerCase() === data.email.trim().toLowerCase());

    if (existing) {
      return { success: false, message: 'An account with this email address already exists.' };
    }

    const initials = data.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'MB';
    const newId = 'usr_mem_' + Date.now().toString().slice(-5);

    const newMember = {
      id: newId,
      name: data.fullName.trim(),
      email: data.email.trim().toLowerCase(),
      password: data.password,
      role: 'MEMBER',
      status: 'PENDING', // Registered, requires online payment & staff verification
      plan: data.plan || 'Monthly',
      membershipEnd: null,
      avatar: initials,
      phone: data.phone.trim(),
      address: data.address ? data.address.trim() : '',
      emergencyContactName: data.emergencyContactName ? data.emergencyContactName.trim() : '',
      emergencyContactPhone: data.emergencyContactPhone ? data.emergencyContactPhone.trim() : '',
      registeredAt: new Date().toISOString()
    };

    users.push(newMember);
    DB.set('fb_users', users);

    // Add welcoming notification
    const notifications = DB.get('fb_notifications') || [];
    notifications.unshift({
      id: 'notif_' + Date.now(),
      userId: newId,
      title: 'Registration Successful!',
      message: `Welcome to Fitness Brigade, ${newMember.name}! Please proceed to Pay Online to activate your ${newMember.plan} membership pass.`,
      timestamp: new Date().toISOString(),
      read: false
    });
    DB.set('fb_notifications', notifications);

    return { success: true, message: 'Registration successful! You may now sign in with your credentials.' };
  },

  logout() {
    this.clearSession();
    window.location.hash = '#/login';
    if (typeof App !== 'undefined' && App.render) {
      App.render();
    }
  },

  quickLogin(userId) {
    const users = DB.get('fb_users') || [];
    const user = users.find(u => u.id === userId);
    if (user) {
      this.setSession(user);
      UI.toast(`Logged in as ${user.name} (${user.role})`, 'success');
      window.location.hash = '#/dashboard';
      if (typeof App !== 'undefined' && App.render) {
        App.render();
      }
    }
  },

  resetDemoState() {
    if (confirm('Are you sure you want to reset all data back to the demo baseline?')) {
      localStorage.clear();
      DB.seedAll();
      UI.toast('All system data reset to presentation baseline!', 'info');
      // Login as active member by default
      this.quickLogin('usr_member1');
    }
  }
};


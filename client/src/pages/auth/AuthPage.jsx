import { useState } from 'react';
import { ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../services/store';
import { Button, InputField, SelectField } from '../../components/ui/Primitives';

const DEMO_QUICK = [
  { label: 'Active Member', email: 'member@gym.com' },
  { label: 'Pending Member', email: 'pending@gym.com' },
  { label: 'Front Desk Staff', email: 'staff@gym.com' },
  { label: 'Coach / Trainer', email: 'trainer@gym.com' },
  { label: 'System Admin', email: 'admin@gym.com' },
  { label: 'Gym Owner', email: 'owner@gym.com' },
];

export default function AuthPage() {
  const { login, registerMember, switchDemoUser, state } = useStore();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [error, setError] = useState('');

  const [email, setEmail] = useState('member@gym.com');
  const [password, setPassword] = useState('password');

  const [reg, setReg] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    plan: 'Monthly',
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login(email, password);
    if (!res.ok) setError(res.error);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!reg.name.trim() || !reg.email.trim() || !reg.password.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    const res = await registerMember(reg);
    if (!res.ok) setError(res.error);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Brand Panel */}
      <div className="relative bg-[#0A0A0A] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between overflow-hidden">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#CC0000] flex items-center justify-center font-bold text-sm tracking-tight">
            FB
          </div>
          <span className="text-base font-bold tracking-tight">Fitness Brigade</span>
        </div>

        <div className="relative z-10 my-12 max-w-md">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#CC0000] mb-3">
            Gym Management Platform
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.12] text-white">
            Train with structure. Manage the floor in real time.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-zinc-400 leading-relaxed">
            Digital member passes, remote GCash & Maya verification, trainer assignments, and live facility tracking in one system.
          </p>

          <div className="mt-8 space-y-3 border-t border-zinc-800 pt-6">
            {[
              'Instant digital self check-in pass for active members',
              'Direct online receipt verification & stacked renewals',
              'Dedicated portals for Staff, Trainers, Admin, and Owner',
            ].map((line) => (
              <div key={line} className="flex items-center gap-2.5 text-sm text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-[#CC0000] shrink-0" />
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-zinc-500 border-t border-zinc-800 pt-5">
          <span>Monthly ₱{state.settings.monthlyFee.toLocaleString()} · Yearly ₱{state.settings.yearlyFee.toLocaleString()}</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
            Role-Protected Access
          </span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16 bg-[#F6F6F7]">
        <div className="w-full max-w-md mx-auto">
          <div className="inline-flex p-1 rounded-lg bg-zinc-200/70 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#0A0A0A] shadow-xs' : 'text-zinc-600 hover:text-[#0A0A0A]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                mode === 'register' ? 'bg-white text-[#0A0A0A] shadow-xs' : 'text-zinc-600 hover:text-[#0A0A0A]'
              }`}
            >
              Register as Member
            </button>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0A0A0A]">
              {mode === 'login' ? 'Welcome back' : 'Create member account'}
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              {mode === 'login'
                ? 'Sign in with your gym credentials or use a demo role below.'
                : 'Register your profile, then verify payment online to unlock your pass.'}
            </p>

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <InputField
                  label="Email Address"
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gym.com"
                />
                <InputField
                  label="Password"
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <Button type="submit" className="w-full" size="lg">
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="mt-6 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InputField
                    label="Full Name"
                    id="reg-name"
                    required
                    value={reg.name}
                    onChange={(e) => setReg({ ...reg, name: e.target.value })}
                    placeholder="Juan dela Cruz"
                  />
                  <InputField
                    label="Phone Number"
                    id="reg-phone"
                    required
                    value={reg.phone}
                    onChange={(e) => setReg({ ...reg, phone: e.target.value })}
                    placeholder="0917-000-0000"
                  />
                </div>
                <InputField
                  label="Email Address"
                  id="reg-email"
                  type="email"
                  required
                  value={reg.email}
                  onChange={(e) => setReg({ ...reg, email: e.target.value })}
                  placeholder="juan@email.com"
                />
                <InputField
                  label="Password"
                  id="reg-password"
                  type="password"
                  required
                  value={reg.password}
                  onChange={(e) => setReg({ ...reg, password: e.target.value })}
                  placeholder="Create a password"
                />
                <InputField
                  label="Home Address"
                  id="reg-address"
                  required
                  value={reg.address}
                  onChange={(e) => setReg({ ...reg, address: e.target.value })}
                  placeholder="Street, City"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InputField
                    label="Emergency Contact"
                    id="reg-ec-name"
                    required
                    value={reg.emergencyContactName}
                    onChange={(e) => setReg({ ...reg, emergencyContactName: e.target.value })}
                    placeholder="Contact name"
                  />
                  <InputField
                    label="Emergency Phone"
                    id="reg-ec-phone"
                    required
                    value={reg.emergencyContactPhone}
                    onChange={(e) => setReg({ ...reg, emergencyContactPhone: e.target.value })}
                    placeholder="0917-000-0000"
                  />
                </div>
                <SelectField
                  label="Preferred Plan"
                  id="reg-plan"
                  value={reg.plan}
                  onChange={(e) => setReg({ ...reg, plan: e.target.value })}
                >
                  <option value="Monthly">Monthly — ₱{state.settings.monthlyFee.toLocaleString()}</option>
                  <option value="Yearly">Yearly — ₱{state.settings.yearlyFee.toLocaleString()}</option>
                </SelectField>
                <Button type="submit" className="w-full" size="lg">
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            )}
          </div>

          {/* Quick Demo Access */}
          <div className="mt-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2.5">
              Quick Demo Access (Password: password)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DEMO_QUICK.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  onClick={() => switchDemoUser(d.email)}
                  className="px-3 py-2 text-left bg-white border border-zinc-200 hover:border-[#0A0A0A] rounded-lg text-xs font-medium text-[#0A0A0A] transition cursor-pointer"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

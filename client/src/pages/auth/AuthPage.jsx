import { useRef, useState } from 'react';
import { ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useStore } from '../../services/useStore';
import { Button, InputField, SelectField } from '../../components/ui/Primitives';
import {
  firstError,
  getPasswordChecks,
  validateEmail,
  validateMiddleName,
  validatePassword,
  validatePersonName,
  validatePhone,
} from '../../utils/validators';

const HAS_GOOGLE_OAUTH = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim());

function PasswordRulesHint({ password }) {
  const checks = getPasswordChecks(password);
  const rules = [
    { ok: checks.minLength, label: '8+ chars' },
    { ok: checks.hasUpper, label: '1 uppercase (A-Z)' },
    { ok: checks.hasSpecial, label: '1 special char (!@#$...)' },
  ];
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {rules.map((r) => (
        <span
          key={r.label}
          className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
            r.ok
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-zinc-50 text-zinc-500 border-zinc-200'
          }`}
        >
          {r.ok ? '✓ ' : '• '}
          {r.label}
        </span>
      ))}
    </div>
  );
}

export default function AuthPage() {
  const {
    login,
    loginWithGoogle,
    requestPasswordReset,
    confirmPasswordReset,
    registerMember,
    state,
  } = useStore();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotCode, setForgotCode] = useState('');
  const [forgotNewPw, setForgotNewPw] = useState('');
  const [forgotConfirmPw, setForgotConfirmPw] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const [reg, setReg] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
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
    if (submitLockRef.current) return;
    setError('');
    setInfoMsg('');
    const err = validateEmail(email);
    if (err) {
      setError(err);
      return;
    }
    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const res = await login(email, password);
      if (!res.ok) setError(res.error);
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    setError('');
    setInfoMsg('');
    const err = firstError(
      validatePersonName(reg.firstName, 'First name'),
      validateMiddleName(reg.middleName, 'Middle name'),
      validatePersonName(reg.lastName, 'Last name'),
      validatePhone(reg.phone, 'Phone number', { required: true }),
      validateEmail(reg.email),
      validatePassword(reg.password),
      !reg.address.trim() ? 'Home address is required.' : null,
      validatePersonName(reg.emergencyContactName, 'Emergency contact name', { required: true }),
      validatePhone(reg.emergencyContactPhone, 'Emergency contact phone', { required: true })
    );
    if (err) {
      setError(err);
      return;
    }
    const fullName = [reg.firstName, reg.middleName, reg.lastName]
      .map((p) => p.trim())
      .filter(Boolean)
      .join(' ');
    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const res = await registerMember({ ...reg, name: fullName });
      if (!res.ok) setError(res.error);
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handleForgotRequest = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    const err = validateEmail(forgotEmail);
    if (err) {
      setError(err);
      return;
    }
    setSubmitting(true);
    try {
      const res = await requestPasswordReset(forgotEmail);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setInfoMsg(res.message);
      setForgotStep(2);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotConfirm = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    const err = firstError(
      validateEmail(forgotEmail),
      !/^\d{6}$/.test(forgotCode.trim()) ? 'Enter the 6-digit verification code sent to your email.' : null,
      validatePassword(forgotNewPw, 'New password'),
      forgotNewPw !== forgotConfirmPw ? 'New password and confirmation do not match.' : null
    );
    if (err) {
      setError(err);
      return;
    }
    setSubmitting(true);
    try {
      const res = await confirmPasswordReset({
        email: forgotEmail,
        code: forgotCode.trim(),
        newPassword: forgotNewPw,
        confirmPassword: forgotConfirmPw,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setEmail(forgotEmail);
      setPassword('');
      setForgotStep(1);
      setForgotCode('');
      setForgotNewPw('');
      setForgotConfirmPw('');
      setMode('login');
      setInfoMsg(res.message || 'Password reset successful. Sign in with your new password.');
    } finally {
      setSubmitting(false);
    }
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
          <span>
            Monthly ₱{state.settings.monthlyFee.toLocaleString()} · Quarterly ₱{(state.settings.quarterlyFee ?? 4000).toLocaleString()} · Yearly ₱{state.settings.yearlyFee.toLocaleString()}
          </span>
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
                setInfoMsg('');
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
                setInfoMsg('');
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
              {mode === 'login'
                ? 'Welcome back'
                : mode === 'register'
                  ? 'Create member account'
                  : 'Reset password'}
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              {mode === 'login'
                ? 'Sign in with your gym account or continue with Google.'
                : mode === 'register'
                  ? 'Register your profile, then verify payment online to unlock your pass.'
                  : 'Verify your email with a 6-digit code to set a new password.'}
            </p>

            {infoMsg && (
              <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">
                {infoMsg}
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} noValidate className="mt-6 space-y-4">
                <InputField
                  label="Email Address"
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gym.com"
                />
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="block text-xs font-semibold text-zinc-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setForgotStep(1);
                        setForgotEmail(email);
                        setError('');
                        setInfoMsg('');
                      }}
                      className="text-xs font-semibold text-[#CC0000] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <InputField
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                  <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            ) : mode === 'forgot' ? (
              forgotStep === 1 ? (
                <form onSubmit={handleForgotRequest} noValidate className="mt-6 space-y-4">
                  <p className="text-xs text-zinc-500">
                    Enter your registered email address. If an active account matches, we will send a 6-digit verification code (check Spam/Junk if not in Inbox).
                  </p>
                  <InputField
                    label="Account Email Address"
                    id="forgot-email"
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="you@gym.com"
                  />
                  <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                    <span>{submitting ? 'Sending...' : 'Send 6-Digit Reset Code'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                      setInfoMsg('');
                    }}
                    className="w-full text-center text-xs font-semibold text-zinc-500 hover:text-[#0A0A0A] cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </form>
              ) : (
                <form onSubmit={handleForgotConfirm} noValidate className="mt-6 space-y-4">
                  <InputField
                    label="Email Address"
                    id="reset-email"
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                  />
                  <InputField
                    label="6-Digit Verification Code"
                    id="reset-code"
                    required
                    value={forgotCode}
                    onChange={(e) => setForgotCode(e.target.value)}
                    placeholder="123456"
                  />
                  <div>
                    <InputField
                      label="New Password (8+ chars, 1 uppercase, 1 special)"
                      id="reset-new-pw"
                      type="password"
                      required
                      value={forgotNewPw}
                      onChange={(e) => setForgotNewPw(e.target.value)}
                      placeholder="••••••••"
                    />
                    <PasswordRulesHint password={forgotNewPw} />
                  </div>
                  <InputField
                    label="Confirm New Password"
                    id="reset-confirm-pw"
                    type="password"
                    required
                    value={forgotConfirmPw}
                    onChange={(e) => setForgotConfirmPw(e.target.value)}
                    placeholder="••••••••"
                  />
                  <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                    <span>{submitting ? 'Resetting...' : 'Reset Password'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep(1);
                      setError('');
                    }}
                    className="w-full text-center text-xs font-semibold text-zinc-500 hover:text-[#0A0A0A] cursor-pointer"
                  >
                    Re-send code
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handleRegister} noValidate className="mt-6 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <InputField
                    label="First Name"
                    id="reg-first-name"
                    required
                    value={reg.firstName}
                    onChange={(e) => setReg({ ...reg, firstName: e.target.value })}
                    placeholder="Juan"
                  />
                  <InputField
                    label="Middle Name"
                    id="reg-middle-name"
                    value={reg.middleName}
                    onChange={(e) => setReg({ ...reg, middleName: e.target.value })}
                    placeholder="Optional"
                  />
                  <InputField
                    label="Last Name"
                    id="reg-last-name"
                    required
                    value={reg.lastName}
                    onChange={(e) => setReg({ ...reg, lastName: e.target.value })}
                    placeholder="Dela Cruz"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InputField
                    label="Phone Number"
                    id="reg-phone"
                    required
                    value={reg.phone}
                    onChange={(e) => setReg({ ...reg, phone: e.target.value })}
                    placeholder="0917-000-0000"
                  />
                  <InputField
                    label="Email Address"
                    id="reg-email"
                    type="email"
                    required
                    value={reg.email}
                    onChange={(e) => setReg({ ...reg, email: e.target.value })}
                    placeholder="juan@email.com"
                  />
                </div>
                <div>
                  <InputField
                    label="Password (8+ chars, 1 uppercase, 1 special)"
                    id="reg-password"
                    type="password"
                    required
                    value={reg.password}
                    onChange={(e) => setReg({ ...reg, password: e.target.value })}
                    placeholder="e.g. Brigade!2026"
                  />
                  <PasswordRulesHint password={reg.password} />
                </div>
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
                  <option value="Quarterly">Quarterly — ₱{(state.settings.quarterlyFee ?? 4000).toLocaleString()}</option>
                  <option value="Yearly">Yearly — ₱{state.settings.yearlyFee.toLocaleString()}</option>
                </SelectField>
                <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                  <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            )}

            {mode !== 'forgot' && HAS_GOOGLE_OAUTH && (
              <div className="mt-5 pt-5 border-t border-zinc-100 space-y-3">
                <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Or continue with Google
                </p>
                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={async (credRes) => {
                      setError('');
                      const res = await loginWithGoogle(credRes.credential);
                      if (!res.ok) setError(res.error);
                    }}
                    onError={() => setError('Google Sign-In failed or was cancelled.')}
                    text={mode === 'register' ? 'signup_with' : 'signin_with'}
                    shape="rectangular"
                    width="340"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

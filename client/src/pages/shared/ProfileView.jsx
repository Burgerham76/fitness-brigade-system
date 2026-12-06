import { useState } from 'react';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { useStore } from '../../services/useStore';
import { Button, Card, InputField, PageHeader, StatusBadge } from '../../components/ui/Primitives';
import {
  firstError,
  validateEmail,
  validateOptionalUrl,
  validatePassword,
  validatePersonName,
  validatePhone,
} from '../../utils/validators';

export default function ProfileView() {
  const { currentUser, updateProfile, changePassword } = useStore();
  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
    emergencyContactName: currentUser?.emergencyContactName || '',
    emergencyContactPhone: currentUser?.emergencyContactPhone || '',
    specialty: currentUser?.specialty || '',
    contactLink: currentUser?.contactLink || '',
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [pwError, setPwError] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    const err = firstError(
      validatePersonName(form.name, 'Full name'),
      currentUser?.role === 'MEMBER' ? validateEmail(form.email) : null,
      validatePhone(form.phone, 'Phone number', { required: false }),
      currentUser?.role === 'MEMBER'
        ? firstError(
            validatePersonName(form.emergencyContactName, 'Emergency contact name', { required: false }),
            validatePhone(form.emergencyContactPhone, 'Emergency contact phone', { required: false })
          )
        : null,
      currentUser?.role === 'TRAINER' ? validateOptionalUrl(form.contactLink, 'Direct contact link') : null
    );
    if (err) {
      setProfileError(err);
      return;
    }

    setSavingProfile(true);
    try {
      const res = await updateProfile({
        name: form.name.trim(),
        ...(currentUser?.role === 'MEMBER' ? { email: form.email.trim() } : {}),
        phone: form.phone.trim(),
        address: form.address.trim(),
        emergencyContactName: form.emergencyContactName.trim(),
        emergencyContactPhone: form.emergencyContactPhone.trim(),
        specialty: form.specialty.trim(),
        contactLink: form.contactLink.trim(),
      });
      if (res && !res.ok) setProfileError(res.error);
    } finally {
      setSavingProfile(false);
    }
  };

  const isGoogleOnly = currentUser?.authProvider === 'GOOGLE';

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError('');
    const err = firstError(
      validatePassword(pwForm.newPassword, 'New password'),
      pwForm.newPassword !== pwForm.confirmPassword ? 'New password and confirmation do not match.' : null
    );
    if (err) {
      setPwError(err);
      return;
    }
    setSavingPw(true);
    try {
      const res = await changePassword(pwForm);
      if (!res.ok) {
        setPwError(res.error);
        return;
      }
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } finally {
      setSavingPw(false);
    }
  };

  const mismatch =
    pwForm.confirmPassword.length > 0 && pwForm.newPassword !== pwForm.confirmPassword;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile Settings"
        subtitle="Update your account details, contact information, and security credentials."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 space-y-4 h-fit">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#0A0A0A] text-white flex items-center justify-center font-bold text-base">
              {currentUser?.avatar}
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0A0A0A]">{currentUser?.name}</h3>
              <p className="text-xs text-zinc-500">{currentUser?.email}</p>
            </div>
          </div>
          <div className="pt-4 border-t border-zinc-100 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-500">Role</span>
              <span className="font-semibold text-[#0A0A0A]">{currentUser?.role}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-500">Status</span>
              <StatusBadge status={currentUser?.status} />
            </div>
            {currentUser?.role === 'MEMBER' && (
              <div className="flex justify-between">
                <span className="text-zinc-500">Plan</span>
                <span className="font-semibold text-[#0A0A0A]">{currentUser?.plan || 'Monthly'}</span>
              </div>
            )}
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          {/* Personal Details Form */}
          <Card className="p-6">
            <h3 className="text-sm font-bold text-[#0A0A0A] mb-4">Personal Information</h3>
            {profileError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
                {profileError}
              </div>
            )}
            <form onSubmit={handleProfileSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Full Name"
                  id="prof-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <InputField
                  label="Phone Number"
                  id="prof-phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              {currentUser?.role === 'MEMBER' && (
                <>
                  <InputField
                    label="Email Address"
                    id="prof-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  <InputField
                    label="Home Address"
                    id="prof-address"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                      label="Emergency Contact Name"
                      id="prof-ec-name"
                      value={form.emergencyContactName}
                      onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
                    />
                    <InputField
                      label="Emergency Contact Phone"
                      id="prof-ec-phone"
                      value={form.emergencyContactPhone}
                      onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
                    />
                  </div>
                </>
              )}

              {currentUser?.role === 'TRAINER' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    label="Coaching Specialty"
                    id="prof-spec"
                    value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  />
                  <InputField
                    label="Direct Contact Link"
                    id="prof-link"
                    value={form.contactLink}
                    onChange={(e) => setForm({ ...form, contactLink: e.target.value })}
                  />
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? 'Saving...' : 'Save Profile Changes'}
                </Button>
              </div>
            </form>
          </Card>

          {/* Dedicated Change Password Form */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#CC0000]" />
                <h3 className="text-sm font-bold text-[#0A0A0A]">
                  {isGoogleOnly ? 'Set Local Password' : 'Change Password'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-[#0A0A0A] cursor-pointer"
              >
                {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPw ? 'Hide' : 'Show'}</span>
              </button>
            </div>

            {pwError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#CC0000]">
                {pwError}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4">
              {!isGoogleOnly && (
                <InputField
                  label="Current Password"
                  id="pw-current"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  placeholder="Enter current password"
                />
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="New Password (8+ chars, 1 uppercase, 1 special)"
                  id="pw-new"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  placeholder="Enter new password"
                />
                <InputField
                  label="Confirm New Password"
                  id="pw-confirm"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  placeholder="Re-type new password"
                />
              </div>
              {mismatch && (
                <p className="text-xs font-medium text-[#CC0000]">
                  Passwords do not match.
                </p>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="dark" disabled={mismatch || savingPw}>
                  {savingPw ? 'Saving...' : isGoogleOnly ? 'Save Local Password' : 'Update Password'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback } from '../../components/ui/avatar';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';
import { Link2 } from 'lucide-react';

const ROLE_LABELS: Record<string, string> = {
  staff: 'Staff',
  owner: 'Gym Owner',
  member: 'Member',
  trainer: 'Trainer/Instructor',
  admin: 'System Admin',
};

export function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [contactLink, setContactLink] = useState(user?.trainerContactLink ?? '');

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

  const roleLabel = ROLE_LABELS[user?.role ?? ''] ?? '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword && newPassword !== confirmPassword) {
      setPasswordError("Passwords don't match. Please re-enter.");
      return;
    }

    const updates: { name?: string; trainerContactLink?: string } = { name };
    if (user?.role === 'trainer') {
      updates.trainerContactLink = contactLink;
    }

    updateProfile(updates);
    toast.success('Profile updated successfully.');

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111111]">My Profile</h1>
        <p className="text-gray-600">Manage your account information and password</p>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Avatar header card */}
        <Card>
          <CardContent className="pt-6 pb-6">
            <div className="flex items-center gap-5">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-[#CC0000] text-white text-2xl font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-bold text-[#111111]">{name || user?.name}</h2>
                <p className="text-sm text-gray-500 mt-0.5">{user?.email}</p>
                <Badge className="mt-2 bg-[#111111] text-white text-xs">
                  {roleLabel}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Account Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Account Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  value={user?.email ?? ''}
                  readOnly
                  className="bg-gray-50 text-gray-400 cursor-not-allowed"
                />
                <p className="text-xs text-gray-400">Email address cannot be changed.</p>
              </div>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Change Password</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={e => {
                    setConfirmPassword(e.target.value);
                    if (passwordError) setPasswordError('');
                  }}
                  placeholder="••••••••"
                  className={passwordError ? 'border-[#CC0000] focus:ring-[#CC0000]/20' : ''}
                />
                {passwordError && (
                  <p className="text-sm text-[#CC0000]">{passwordError}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Trainer-only: Contact Link */}
          {user?.role === 'trainer' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Link2 className="h-4 w-4 text-[#CC0000]" />
                  Contact Link
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="contactLink">Social Media / Contact Link</Label>
                  <Input
                    id="contactLink"
                    value={contactLink}
                    onChange={e => setContactLink(e.target.value)}
                    placeholder="Paste your Facebook, Instagram, WhatsApp, or other contact link"
                  />
                  <p className="text-xs text-gray-500">
                    Members will see this link after their enrollment request is accepted.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          <Button type="submit" className="w-full bg-[#CC0000] hover:bg-[#AA0000]">
            Save Changes
          </Button>
        </form>
      </div>
    </div>
  );
}

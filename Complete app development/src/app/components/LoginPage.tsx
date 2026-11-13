import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { CreditCard, Calendar, Dumbbell } from 'lucide-react';

const features = [
  { icon: CreditCard, text: 'Track your membership and payments in one place' },
  { icon: Calendar, text: 'Book sessions with your trainer instantly' },
  { icon: Dumbbell, text: 'Get AI-generated workout plans built for you' },
];

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (login(email, password)) {
      navigate('/dashboard');
    } else {
      setError('Invalid email or password. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">

      {/* ── Left brand panel ── */}
      <div className="relative bg-[#111111] overflow-hidden flex flex-col justify-center
                      md:w-[55%]
                      px-10 py-10 md:py-0 md:px-16">

        {/* Geometric accents — pure CSS, no images */}
        <div
          className="absolute top-0 right-0 bg-[#CC0000]"
          style={{ width: '340px', height: '340px', clipPath: 'polygon(100% 0, 100% 55%, 45% 0)', opacity: 0.14 }}
        />
        <div
          className="absolute bottom-0 left-0 bg-[#CC0000]"
          style={{ width: '260px', height: '260px', clipPath: 'polygon(0 100%, 55% 100%, 0 45%)', opacity: 0.09 }}
        />
        <div className="absolute top-1/3 right-10 hidden md:block w-[2px] h-28 bg-[#CC0000] opacity-50 rounded-full" />

        <div className="relative z-10 max-w-md">
          <div className="mb-1">
            <span className="text-[#CC0000] text-xs font-bold tracking-[0.35em] uppercase">
              FITNESS
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-none mb-3">
            BRIGADE
          </h1>
          <p className="text-gray-400 text-base mb-10 md:mb-14 leading-relaxed">
            Manage your fitness journey, digitally.
          </p>

          {/* Feature callouts — hidden on mobile */}
          <div className="hidden md:flex flex-col gap-5">
            {features.map((feature, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="shrink-0 w-10 h-10 rounded-full border border-[#CC0000]/30 bg-[#CC0000]/10 flex items-center justify-center">
                  <feature.icon className="h-4 w-4 text-[#CC0000]" />
                </div>
                <span className="text-gray-300 text-sm leading-snug">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="absolute bottom-6 left-10 hidden md:block text-xs text-gray-700 tracking-wide">
          © 2026 Fitness Brigade
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 bg-white flex items-center justify-center px-8 py-12 md:px-16 lg:px-20">
        <div className="w-full max-w-sm">

          {/* Mobile-only compact logo */}
          <div className="md:hidden mb-8">
            <span className="text-xl font-black text-[#CC0000] tracking-widest">FITNESS BRIGADE</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[#111111]">Welcome back</h2>
            <p className="text-gray-400 text-sm mt-1">Log in to access your dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-semibold text-[#111111]">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="h-11 transition-colors focus:border-[#CC0000]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-semibold text-[#111111]">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="h-11 transition-colors focus:border-[#CC0000]"
              />
              <div className="flex justify-end pt-0.5">
                <a href="#" className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
                  Forgot password?
                </a>
              </div>
            </div>

            {error && (
              <p className="text-sm text-[#CC0000] font-medium">{error}</p>
            )}

            <Button
              type="submit"
              className="w-full h-11 bg-[#CC0000] hover:bg-[#AA0000] text-white font-semibold tracking-wide"
            >
              Log In
            </Button>

            <p className="text-xs text-center text-gray-400 leading-relaxed pt-1">
              Having trouble logging in?{' '}
              <span className="text-gray-500">Contact your gym administrator.</span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

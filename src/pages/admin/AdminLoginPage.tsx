import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Lock, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

export function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiFetch<{ user: unknown }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      queryClient.setQueryData(['auth', 'me'], { user: data.user });
      toast.success('Welcome back to Sacred Kingdom Command Center');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error((err as Error).message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wash-obsidian flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#C4A35A]/30 bg-[#121212] p-8 shadow-2xl">
        <Link to="/" className="inline-flex items-center gap-2 text-xs tracking-[0.18em] text-[#C4A35A] uppercase hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Public Site
        </Link>
        <div className="mt-6 flex items-center gap-3">
          <img src="/brand/logo-3d-quiet-luxury.png" alt="Sacred Kingdom Travel" className="h-10 w-auto" />
          <div>
            <p className="text-[10px] tracking-[0.24em] text-[#C4A35A] uppercase">Staff & Operations</p>
            <h1 className="font-accent text-3xl text-[#F4F1EA]">Command Center</h1>
          </div>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <div>
            <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@sacredkingdom.travel"
              className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F4F1EA] focus:border-[#C4A35A] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] tracking-[0.16em] text-[#C4B896] uppercase">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F4F1EA] focus:border-[#C4A35A] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#C4A35A] px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-[#0A0A0A] uppercase transition hover:bg-[#E8D5A3] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          <div className="pt-2 text-center">
            <Link to="/admin/forgot-password" className="text-xs text-[#C4B896] hover:text-[#E8D5A3] hover:underline">
              Forgot password?
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
      setSent(true);
      toast.success('Reset instructions sent if account exists');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };
  return (
    <div className="wash-obsidian flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#C4A35A]/30 bg-[#121212] p-8 shadow-2xl">
        <Link to="/admin/login" className="inline-flex items-center gap-2 text-xs tracking-[0.18em] text-[#C4A35A] uppercase hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>
        <h1 className="mt-6 font-accent text-3xl text-[#F4F1EA]">Reset Admin Password</h1>
        {sent ? (
          <p className="mt-4 text-sm text-[#C4B896]">Check your inbox for a password reset link.</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@sacredkingdom.travel" className="w-full rounded-xl border border-[#C4A35A]/25 bg-[#0A0A0A] px-4 py-3 text-sm text-[#F4F1EA]" />
            <button type="submit" className="w-full rounded-full bg-[#C4A35A] py-3 text-xs font-semibold tracking-[0.2em] text-[#0A0A0A] uppercase">Send Reset Link</button>
          </form>
        )}
      </div>
    </div>
  );
}

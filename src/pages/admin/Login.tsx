import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSettings } from '../../hooks/useSettings';
import { useToast } from '../../hooks/useToast';
import { isFirebaseConfigured } from '../../services/firebase';
import { ConsortiumLogo } from '../../components/common/ConsortiumLogo';
import { ConfigNotice } from '../../components/common/ConfigNotice';

export function AdminLogin() {
  const { user, adminProfile, login } = useAuth();
  const { settings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (user && adminProfile) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      toast.success('Welcome back', 'Signed in to CONSORTIUM 30 Admin Dashboard.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setError(msg);
      toast.error('Login Failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-editorial-grid flex min-h-screen flex-col justify-center bg-gradient-to-b from-[#541B2B] via-[#35101D] to-[#211A1C] px-4 py-12 text-[#E9DFC9]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <ConsortiumLogo
            size="md"
            logoUrl={settings.logoUrl}
            campaignName={settings.campaignName}
            organizationName={settings.organizationName}
          />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D8C49A]/80 transition hover:text-[#C6A15B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Public Site
          </Link>
        </div>

        <div className="rounded-3xl border border-[#C6A15B]/35 bg-[#211A1C]/90 p-8 shadow-2xl backdrop-blur-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/35 bg-[#35101D] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C6A15B]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Portal
          </div>

          <h1 className="mt-4 font-display text-4xl font-semibold text-[#D8C49A]">
            Campaign Control Sign In
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#E9DFC9]/70">
            Restricted to authorized CONSORTIUM 30 administrators registered in Firebase Auth &
            Firestore <code className="text-[#D8C49A]">adminUsers</code>.
          </p>

          {!isFirebaseConfigured && (
            <div className="mt-5">
              <ConfigNotice compact />
            </div>
          )}

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-950/60 p-3.5 text-xs text-rose-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#C6A15B]"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@consortium30.org"
                className="mt-2 w-full rounded-xl border border-[#92764B]/45 bg-[#35101D]/70 px-4 py-3 text-sm text-[#E9DFC9] placeholder:text-[#D8C49A]/40 focus:border-[#C6A15B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#C6A15B]"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-2 w-full rounded-xl border border-[#92764B]/45 bg-[#35101D]/70 px-4 py-3 text-sm text-[#E9DFC9] placeholder:text-[#D8C49A]/40 focus:border-[#C6A15B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !isFirebaseConfigured}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C6A15B] px-6 py-3.5 text-sm font-semibold text-[#211A1C] shadow-lg transition hover:bg-[#D8C49A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {submitting ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

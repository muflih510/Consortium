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
    <div className="bg-editorial-grid flex min-h-screen flex-col justify-center bg-canvas px-4 py-12 text-light-grey">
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
            className="inline-flex items-center gap-1.5 text-xs font-medium text-soft-grey transition hover:text-muted-blue"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Public Site
          </Link>
        </div>

        <div className="rounded-3xl border border-muted-blue/35 bg-card p-8 shadow-2xl backdrop-blur-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-muted-blue/35 bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-blue">
            <ShieldCheck className="h-3.5 w-3.5 text-brick-red" />
            Admin Portal
          </div>

          <h1 className="mt-4 font-display text-4xl font-semibold text-light-grey">
            Campaign Control Sign In
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-soft-grey">
            Restricted to authorized CONSORTIUM 30 administrators registered in Firebase Auth &
            Firestore <code className="text-light-grey">adminUsers</code>.
          </p>

          {!isFirebaseConfigured && (
            <div className="mt-5">
              <ConfigNotice compact />
            </div>
          )}

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-brick-red/50 bg-brick-red/15 p-3.5 text-xs text-light-grey">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brick-red" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wider text-muted-blue"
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
                className="mt-2 w-full rounded-xl border border-muted-blue/35 bg-surface px-4 py-3 text-sm text-light-grey placeholder:text-soft-grey/45 focus:border-muted-blue focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-muted-blue"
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
                className="mt-2 w-full rounded-xl border border-muted-blue/35 bg-surface px-4 py-3 text-sm text-light-grey placeholder:text-soft-grey/45 focus:border-muted-blue focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !isFirebaseConfigured}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brick-red px-6 py-3.5 text-sm font-semibold text-light-grey shadow-lg transition hover:bg-brick-red-hover disabled:cursor-not-allowed disabled:opacity-50"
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

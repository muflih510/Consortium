import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  Calendar,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSettings } from '../../hooks/useSettings';
import { ConsortiumLogo } from '../common/ConsortiumLogo';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
  { label: 'Registrations', to: '/admin/registrations', icon: Users },
  { label: 'Schedule', to: '/admin/schedule', icon: Calendar },
  { label: 'Live Gallery', to: '/admin/gallery', icon: ImageIcon },
  { label: 'Live Updates', to: '/admin/updates', icon: Bell },
  { label: 'Posters', to: '/admin/posters', icon: Sparkles },
  { label: 'Brochure', to: '/admin/brochure', icon: FileText },
  { label: 'Sponsors', to: '/admin/sponsors', icon: Award },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export function AdminLayout({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { adminProfile, logout } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between border-r border-muted-blue/20 bg-surface text-light-grey">
      <div>
        <div className="flex items-center justify-between border-b border-light-grey/10 px-5 py-5">
          <Link to="/admin/dashboard" onClick={() => setSidebarOpen(false)}>
            <ConsortiumLogo
              size="sm"
              logoUrl={settings.logoUrl}
              campaignName={settings.campaignName}
              organizationName="Admin Control"
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-soft-grey hover:bg-card lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-4 space-y-1 px-3" aria-label="Admin Navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brick-red font-semibold text-light-grey shadow-sm'
                      : 'text-soft-grey hover:bg-card hover:text-light-grey'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-light-grey/10 p-4">
        <div className="mb-3 rounded-xl border border-muted-blue/25 bg-card px-3.5 py-2.5">
          <p className="truncate text-xs font-semibold text-light-grey">
            {adminProfile?.name || 'Administrator'}
          </p>
          <p className="truncate text-[11px] text-soft-grey">{adminProfile?.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/"
            target="_blank"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-muted-blue px-3 py-2 text-xs font-semibold text-[#EAEAEA] transition hover:bg-muted-blue-hover"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-brick-red/50 bg-brick-red/20 px-3 py-2 text-xs font-medium text-light-grey transition hover:bg-brick-red"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-light-grey">
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{navContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{navContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-muted-blue/20 bg-surface/90 px-4 py-4 backdrop-blur-md sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-muted-blue/35 p-2 text-light-grey hover:bg-card lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-display text-2xl font-semibold text-light-grey sm:text-3xl">
                  {title}
                </h1>
                {subtitle && <p className="text-xs text-soft-grey sm:text-sm">{subtitle}</p>}
              </div>
            </div>

            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

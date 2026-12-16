import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Bell,
  CalendarPlus,
  FolderKanban,
  ImagePlus,
  Plus,
  Users,
} from 'lucide-react';
import type { Project, Registration } from '../../types';
import { getAllProjects, getProjectCounters } from '../../services/projects';
import {
  getRecentRegistrations,
  getTodayRegistrationsCount,
  getTotalRegistrationsCount,
} from '../../services/registrations';
import { getAdminContentCounts } from '../../services/content';
import { formatDateTime } from '../../utils/format';
import { AdminLayout } from '../../components/admin/AdminLayout';

export function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [counters, setCounters] = useState<Record<string, number>>({});
  const [recentRegs, setRecentRegs] = useState<Registration[]>([]);
  const [totalRegs, setTotalRegs] = useState(0);
  const [todayRegs, setTodayRegs] = useState(0);
  const [galleryCount, setGalleryCount] = useState(0);
  const [updatesCount, setUpdatesCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [proj, cnt, rec, tot, tod, contentCounts] = await Promise.all([
          getAllProjects().catch(() => []),
          getProjectCounters().catch(() => ({})),
          getRecentRegistrations(8).catch(() => []),
          getTotalRegistrationsCount().catch(() => 0),
          getTodayRegistrationsCount().catch(() => 0),
          getAdminContentCounts().catch(() => ({ galleryCount: 0, updatesCount: 0 })),
        ]);
        if (!active) return;
        setProjects(proj);
        setCounters(cnt);
        setRecentRegs(rec);
        setTotalRegs(tot);
        setTodayRegs(tod);
        setGalleryCount(contentCounts.galleryCount);
        setUpdatesCount(contentCounts.updatesCount);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const publishedCount = useMemo(
    () => projects.filter((p) => p.status === 'published').length,
    [projects]
  );
  const draftCount = projects.length - publishedCount;

  const chartData = useMemo(() => {
    return projects.slice(0, 8).map((p) => ({
      name: p.title.length > 16 ? `${p.title.slice(0, 14)}…` : p.title,
      registrations: counters[p.id] || 0,
    }));
  }, [projects, counters]);

  const statCards = [
    { label: 'Total Projects', value: projects.length, accent: 'text-[#D8C49A]' },
    { label: 'Published Projects', value: publishedCount, accent: 'text-[#C6A15B]' },
    { label: 'Draft Projects', value: draftCount, accent: 'text-[#D8C49A]/85' },
    { label: 'Total Registrations', value: totalRegs, accent: 'text-[#E9DFC9]' },
    { label: "Today's Registrations", value: todayRegs, accent: 'text-[#C6A15B]' },
    { label: 'Gallery Photos', value: galleryCount, accent: 'text-[#E9DFC9]' },
    { label: 'Live Updates', value: updatesCount, accent: 'text-[#E9DFC9]' },
  ];

  return (
    <AdminLayout
      title="Campaign Overview"
      subtitle="Live telemetry from Firestore for CONSORTIUM 30"
      actions={
        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-5 py-2.5 text-xs font-semibold text-[#211A1C] transition hover:bg-[#D8C49A]"
        >
          <Plus className="h-4 w-4" />
          New Project
        </Link>
      }
    >
      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/80 p-5 shadow-sm"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D8C49A]/70">
              {card.label}
            </p>
            <p className={`font-mono-num mt-2 text-3xl font-bold ${card.accent}`}>
              {loading ? '—' : card.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Create New Project',
            desc: 'Configure custom form & publish',
            to: '/admin/projects/new',
            icon: FolderKanban,
          },
          {
            label: 'Upload Live Photos',
            desc: 'Batch upload to Cloudinary',
            to: '/admin/gallery',
            icon: ImagePlus,
          },
          {
            label: 'Publish Live Update',
            desc: 'Post news or urgent notice',
            to: '/admin/updates',
            icon: Bell,
          },
          {
            label: 'Add Schedule Event',
            desc: 'Update campaign itinerary',
            to: '/admin/schedule',
            icon: CalendarPlus,
          },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group flex items-center justify-between rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/65 p-4 transition hover:border-[#C6A15B] hover:bg-[#541B2B]/65"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C6A15B]/40 bg-[#211A1C] text-[#C6A15B]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#D8C49A]">{action.label}</p>
                  <p className="text-xs text-[#E9DFC9]/65">{action.desc}</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#C6A15B]/60 transition group-hover:text-[#C6A15B]" />
            </Link>
          );
        })}
      </div>

      {/* Charts & Recent Activity */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/70 p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
                Registrations by Project
              </h2>
              <p className="text-xs text-[#E9DFC9]/70">
                Active participant counts tracked via projectCounters
              </p>
            </div>
            <Link
              to="/admin/registrations"
              className="text-xs font-semibold text-[#C6A15B] hover:underline"
            >
              Manage All →
            </Link>
          </div>

          <div className="mt-6 h-72 w-full">
            {chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-[#C6A15B]/15 bg-[#211A1C]/70 text-sm text-[#D8C49A]/65">
                Create projects to visualize registration counts.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(198,161,91,0.15)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#D8C49A' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#D8C49A' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#211A1C',
                      borderColor: '#C6A15B',
                      borderRadius: '12px',
                      color: '#E9DFC9',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="registrations" fill="#C6A15B" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Project Overview List */}
        <div className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/70 p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
              Recent Project Activity
            </h2>
            <Link
              to="/admin/projects"
              className="text-xs font-semibold text-[#C6A15B] hover:underline"
            >
              View All →
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[#C6A15B]/15">
            {projects.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#D8C49A]/65">
                No projects created yet.
              </p>
            ) : (
              projects.slice(0, 6).map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to={`/admin/projects/${p.id}/edit`}
                      className="block truncate text-sm font-semibold text-[#E9DFC9] hover:text-[#C6A15B]"
                    >
                      {p.title}
                    </Link>
                    <p className="text-xs text-[#D8C49A]/70">
                      {p.category} • {counters[p.id] || 0} registered
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      p.status === 'published'
                        ? 'border-[#C6A15B]/50 bg-[#211A1C] text-[#C6A15B]'
                        : 'border-[#92764B]/40 bg-[#541B2B] text-[#D8C49A]'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Registrations Table */}
      <div className="mt-6 rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/70 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#C6A15B]" />
            <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
              Recent Registrations
            </h2>
          </div>
          <Link
            to="/admin/registrations"
            className="text-xs font-semibold text-[#C6A15B] hover:underline"
          >
            Open Registration Manager →
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#C6A15B]/20 text-[11px] uppercase tracking-wider text-[#C6A15B]">
                <th className="py-3 pr-4">Reg ID</th>
                <th className="py-3 pr-4">Participant</th>
                <th className="py-3 pr-4">Project</th>
                <th className="py-3 pr-4">Mobile</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C6A15B]/15">
              {recentRegs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-[#D8C49A]/65">
                    No registrations recorded yet.
                  </td>
                </tr>
              ) : (
                recentRegs.map((reg) => (
                  <tr key={reg.id} className="hover:bg-[#541B2B]/40">
                    <td className="font-mono-num py-3 pr-4 text-xs font-semibold text-[#C6A15B]">
                      {reg.registrationNumber}
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#E9DFC9]">{reg.name}</td>
                    <td className="py-3 pr-4 text-[#D8C49A]/85">{reg.projectTitle}</td>
                    <td className="font-mono-num py-3 pr-4 text-xs text-[#D8C49A]/80">
                      {reg.mobile}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full border border-[#C6A15B]/35 bg-[#211A1C] px-2.5 py-0.5 text-[11px] font-semibold text-[#D8C49A]">
                        {reg.status}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-[#E9DFC9]/65">
                      {formatDateTime(reg.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

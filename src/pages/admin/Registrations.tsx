import { useEffect, useState } from 'react';
import type { DocumentSnapshot } from 'firebase/firestore';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { Project, Registration, RegistrationStatus } from '../../types';
import { getAllProjects, getProjectCounters } from '../../services/projects';
import {
  deleteRegistration,
  getAllRegistrationsForExport,
  getRegistrationsPage,
  searchRegistrations,
  updateRegistrationStatus,
} from '../../services/registrations';
import { downloadCsv, formatDateTime } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { AdminLayout } from '../../components/admin/AdminLayout';

const STATUS_OPTIONS: RegistrationStatus[] = ['Pending', 'Approved', 'Rejected', 'Cancelled'];

const STATUS_BADGE: Record<RegistrationStatus, string> = {
  Pending: 'border border-[#C6A15B]/50 bg-[#541B2B] text-[#D8C49A]',
  Approved: 'border border-[#C6A15B] bg-[#C6A15B] text-[#211A1C]',
  Rejected: 'border border-rose-400/50 bg-rose-950/70 text-rose-200',
  Cancelled: 'border border-[#92764B]/40 bg-[#211A1C] text-[#D8C49A]/65',
};

export function AdminRegistrations() {
  const toast = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [counters, setCounters] = useState<Record<string, number>>({});
  const [items, setItems] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  const [projectFilter, setProjectFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<RegistrationStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  const [cursorStack, setCursorStack] = useState<Array<DocumentSnapshot | null>>([null]);
  const [pageIndex, setPageIndex] = useState(0);
  const [nextCursor, setNextCursor] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const [selectedReg, setSelectedReg] = useState<Registration | null>(null);

  const loadMeta = async () => {
    const [proj, cnt] = await Promise.all([
      getAllProjects().catch(() => []),
      getProjectCounters().catch(() => ({})),
    ]);
    setProjects(proj);
    setCounters(cnt);
  };

  const loadPage = async (cursor: DocumentSnapshot | null, pIndex: number) => {
    setLoading(true);
    try {
      const res = await getRegistrationsPage({
        projectId: projectFilter,
        status: statusFilter,
        pageSize: 25,
        cursor,
      });
      setItems(res.items);
      setNextCursor(res.lastDoc);
      setHasMore(res.hasMore);
      setPageIndex(pIndex);
    } catch (err) {
      toast.error('Failed to load registrations', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMeta();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) return;
    setCursorStack([null]);
    void loadPage(null, 0);
  }, [projectFilter, statusFilter]);

  const handleSearch = async () => {
    const term = searchQuery.trim();
    if (!term) {
      setSearching(false);
      setCursorStack([null]);
      await loadPage(null, 0);
      return;
    }
    setSearching(true);
    setLoading(true);
    try {
      const results = await searchRegistrations(term);
      setItems(results);
      setHasMore(false);
    } catch (err) {
      toast.error('Search failed', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  const handleNextPage = () => {
    if (!hasMore || !nextCursor) return;
    const newStack = [...cursorStack.slice(0, pageIndex + 1), nextCursor];
    setCursorStack(newStack);
    void loadPage(nextCursor, pageIndex + 1);
  };

  const handlePrevPage = () => {
    if (pageIndex === 0) return;
    const prevIdx = pageIndex - 1;
    void loadPage(cursorStack[prevIdx] || null, prevIdx);
  };

  const handleStatusChange = async (reg: Registration, nextStatus: RegistrationStatus) => {
    try {
      await updateRegistrationStatus(reg, nextStatus);
      setItems((prev) =>
        prev.map((r) => (r.id === reg.id ? { ...r, status: nextStatus } : r))
      );
      if (selectedReg?.id === reg.id) {
        setSelectedReg({ ...reg, status: nextStatus });
      }
      await loadMeta();
      toast.success('Status updated', `${reg.registrationNumber} → ${nextStatus}`);
    } catch (err) {
      toast.error('Status update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (reg: Registration) => {
    if (!window.confirm(`Delete registration ${reg.registrationNumber} (${reg.name})?`)) return;
    try {
      await deleteRegistration(reg);
      setItems((prev) => prev.filter((r) => r.id !== reg.id));
      if (selectedReg?.id === reg.id) setSelectedReg(null);
      await loadMeta();
      toast.success('Registration deleted');
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleExportCsv = async () => {
    try {
      const all = await getAllRegistrationsForExport(projectFilter, statusFilter);
      if (all.length === 0) {
        toast.info('Nothing to export', 'No registrations match the current filters.');
        return;
      }
      const customKeys = Array.from(
        new Set(all.flatMap((r) => Object.keys(r.customFields || {})))
      );
      const headers = [
        'Registration ID',
        'Project',
        'Full Name',
        'Section / Department',
        'Mobile',
        'Email',
        'Status',
        'Submitted At',
        ...customKeys,
      ];
      const rows = all.map((r) => [
        r.registrationNumber,
        r.projectTitle,
        r.name,
        r.sectionOrDepartment,
        r.mobile,
        r.email,
        r.status,
        formatDateTime(r.createdAt),
        ...customKeys.map((k) => r.customFields?.[k] ?? ''),
      ]);
      downloadCsv(
        `consortium30-registrations-${new Date().toISOString().slice(0, 10)}.csv`,
        headers,
        rows
      );
      toast.success('CSV Exported', `${all.length} registration records exported.`);
    } catch (err) {
      toast.error('Export failed', err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <AdminLayout
      title="Registration Management"
      subtitle="Paginated participant roster, status review, CSV export, and printable sheets"
      actions={
        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/50 px-4 py-2 text-xs font-semibold text-[#D8C49A] hover:bg-[#541B2B]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-4 py-2 text-xs font-semibold text-[#211A1C] hover:bg-[#D8C49A]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print List
          </button>
        </div>
      }
    >
      {/* Project-wise quick counts */}
      <div className="no-print mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setSearching(false);
            setProjectFilter('ALL');
          }}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            projectFilter === 'ALL'
              ? 'bg-[#C6A15B] text-[#211A1C]'
              : 'border border-[#C6A15B]/30 bg-[#35101D] text-[#D8C49A]'
          }`}
        >
          All Projects ({Object.values(counters).reduce((a, b) => a + b, 0)})
        </button>
        {projects.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSearching(false);
              setProjectFilter(p.id);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              projectFilter === p.id
                ? 'bg-[#C6A15B] font-semibold text-[#211A1C]'
                : 'border border-[#C6A15B]/30 bg-[#35101D] text-[#D8C49A]'
            }`}
          >
            {p.title} ({counters[p.id] || 0})
          </button>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="no-print mb-6 flex flex-col gap-3 rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#C6A15B]/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleSearch()}
              placeholder="Search name, mobile, or C30-XXXXXX..."
              className="w-full rounded-full border border-[#92764B]/45 bg-[#211A1C] py-2 pr-4 pl-10 text-xs text-[#E9DFC9] placeholder:text-[#D8C49A]/45 focus:border-[#C6A15B] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => void handleSearch()}
            className="rounded-full bg-[#C6A15B] px-4 py-2 text-xs font-semibold text-[#211A1C]"
          >
            Search
          </button>
          {searching && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSearching(false);
                void loadPage(null, 0);
              }}
              className="text-xs font-medium text-[#D8C49A] underline"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#D8C49A]/75">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as RegistrationStatus | 'ALL')}
            className="rounded-full border border-[#92764B]/45 bg-[#211A1C] px-3.5 py-1.5 text-xs font-medium text-[#E9DFC9]"
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#C6A15B]/20 bg-[#211A1C]/80 text-[11px] uppercase tracking-wider text-[#C6A15B]">
                <th className="px-4 py-3.5">Reg ID</th>
                <th className="px-4 py-3.5">Participant</th>
                <th className="px-4 py-3.5">Project</th>
                <th className="px-4 py-3.5">Mobile / Email</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Submitted</th>
                <th className="no-print px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C6A15B]/15">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-[#D8C49A]/70">
                    Loading registrations...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-[#D8C49A]/70">
                    No matching registrations found.
                  </td>
                </tr>
              ) : (
                items.map((reg) => (
                  <tr key={reg.id} className="hover:bg-[#541B2B]/40">
                    <td className="font-mono-num px-4 py-3.5 text-xs font-semibold text-[#C6A15B]">
                      {reg.registrationNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#E9DFC9]">{reg.name}</p>
                      <p className="text-xs text-[#D8C49A]/75">{reg.sectionOrDepartment}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-[#D8C49A]">
                      {reg.projectTitle}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-mono-num text-[#E9DFC9]">{reg.mobile}</p>
                      <p className="text-[#D8C49A]/70">{reg.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={reg.status}
                        onChange={(e) =>
                          handleStatusChange(reg, e.target.value as RegistrationStatus)
                        }
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold focus:outline-none ${
                          STATUS_BADGE[reg.status]
                        }`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#211A1C] text-[#E9DFC9]">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#E9DFC9]/70">
                      {formatDateTime(reg.createdAt)}
                    </td>
                    <td className="no-print px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedReg(reg)}
                          className="rounded-lg border border-[#C6A15B]/30 p-1.5 text-[#D8C49A] hover:bg-[#541B2B]"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(reg)}
                          className="rounded-lg border border-rose-400/35 p-1.5 text-rose-300 hover:bg-rose-950/60"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {!searching && (
          <div className="no-print flex items-center justify-between border-t border-[#C6A15B]/20 px-4 py-3 text-xs text-[#D8C49A]">
            <span>Page {pageIndex + 1} (25 per page)</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pageIndex === 0 || loading}
                onClick={handlePrevPage}
                className="inline-flex items-center gap-1 rounded-full border border-[#C6A15B]/35 px-3 py-1.5 font-medium disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                type="button"
                disabled={!hasMore || loading}
                onClick={handleNextPage}
                className="inline-flex items-center gap-1 rounded-full border border-[#C6A15B]/35 px-3 py-1.5 font-medium disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Registration Detail Modal */}
      {selectedReg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setSelectedReg(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#C6A15B]/40 bg-[#35101D] p-6 text-[#E9DFC9] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#C6A15B]/20 pb-4">
              <div>
                <span className="font-mono-num text-xs font-semibold text-[#C6A15B]">
                  {selectedReg.registrationNumber}
                </span>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#D8C49A]">
                  {selectedReg.name}
                </h3>
                <p className="text-xs text-[#E9DFC9]/70">{selectedReg.projectTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReg(null)}
                className="rounded-lg p-1.5 text-[#D8C49A]/70 hover:bg-[#541B2B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-[#C6A15B]/15 pb-2">
                <dt className="text-xs text-[#D8C49A]/70">Section / Department</dt>
                <dd className="font-medium">{selectedReg.sectionOrDepartment || '—'}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#C6A15B]/15 pb-2">
                <dt className="text-xs text-[#D8C49A]/70">Mobile</dt>
                <dd className="font-mono-num font-medium">{selectedReg.mobile || '—'}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#C6A15B]/15 pb-2">
                <dt className="text-xs text-[#D8C49A]/70">Email</dt>
                <dd className="font-medium">{selectedReg.email || '—'}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#C6A15B]/15 pb-2">
                <dt className="text-xs text-[#D8C49A]/70">Submitted</dt>
                <dd className="font-medium">{formatDateTime(selectedReg.createdAt)}</dd>
              </div>
              {Object.entries(selectedReg.customFields || {}).map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between gap-4 border-b border-[#C6A15B]/15 pb-2"
                >
                  <dt className="text-xs text-[#D8C49A]/70">{k}</dt>
                  <dd className="text-right font-medium">{String(v)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

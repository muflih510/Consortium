import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Edit, Eye, Globe, GlobeLock, Plus, Trash2 } from 'lucide-react';
import type { Project } from '../../types';
import {
  deleteProject,
  duplicateProject,
  getAllProjects,
  getProjectCounters,
  updateProject,
} from '../../services/projects';
import { cloudinaryOptimize, formatDate } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { AdminLayout } from '../../components/admin/AdminLayout';

export function AdminProjects() {
  const toast = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [counters, setCounters] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');

  const loadData = async () => {
    setLoading(true);
    try {
      const [list, cnt] = await Promise.all([getAllProjects(), getProjectCounters()]);
      setProjects(list);
      setCounters(cnt);
    } catch (err) {
      toast.error('Failed to load projects', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleTogglePublish = async (project: Project) => {
    const nextStatus = project.status === 'published' ? 'draft' : 'published';
    try {
      await updateProject(project.id, { status: nextStatus });
      toast.success(
        nextStatus === 'published' ? 'Project Published' : 'Moved to Draft',
        project.title
      );
      await loadData();
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDuplicate = async (project: Project) => {
    try {
      await duplicateProject(project);
      toast.success('Project Duplicated', `${project.title} (Copy) created as draft.`);
      await loadData();
    } catch (err) {
      toast.error('Duplicate failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Delete "${project.title}" permanently? This cannot be undone.`)) {
      return;
    }
    try {
      await deleteProject(project.id);
      toast.success('Project Deleted', project.title);
      await loadData();
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : undefined);
    }
  };

  const filtered = projects.filter((p) =>
    filterStatus === 'all' ? true : p.status === filterStatus
  );

  return (
    <AdminLayout
      title="Projects & Programs"
      subtitle="Create, configure registration forms, duplicate, and publish campaign initiatives"
      actions={
        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-5 py-2.5 text-xs font-semibold text-[#211A1C] transition hover:bg-[#D8C49A]"
        >
          <Plus className="h-4 w-4" />
          Create Project
        </Link>
      }
    >
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {(['all', 'published', 'draft'] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilterStatus(status)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
              filterStatus === status
                ? 'bg-[#C6A15B] text-[#211A1C]'
                : 'border border-[#C6A15B]/30 bg-[#35101D] text-[#D8C49A]'
            }`}
          >
            {status} (
            {status === 'all'
              ? projects.length
              : projects.filter((p) => p.status === status).length}
            )
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl bg-[#35101D]/60" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C6A15B]/30 bg-[#35101D]/50 p-12 text-center">
          <p className="font-display text-2xl text-[#D8C49A]">No projects found</p>
          <p className="mt-1 text-sm text-[#E9DFC9]/70">
            Click "Create Project" to launch your first CONSORTIUM 30 initiative.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-[#C6A15B]/25 bg-[#211A1C]">
                  {project.coverImage ? (
                    <img
                      src={cloudinaryOptimize(project.coverImage, 400)}
                      alt={project.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center px-2 text-center text-xs font-semibold text-[#C6A15B]">
                      {project.category}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        project.status === 'published'
                          ? 'border-[#C6A15B]/55 bg-[#211A1C] text-[#C6A15B]'
                          : 'border-[#92764B]/40 bg-[#541B2B] text-[#D8C49A]'
                      }`}
                    >
                      {project.status}
                    </span>
                    <span className="rounded-full border border-[#C6A15B]/20 bg-[#211A1C]/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#D8C49A]">
                      {project.category}
                    </span>
                    <span className="font-mono-num text-[11px] text-[#D8C49A]/75">
                      {counters[project.id] || 0}
                      {project.maxParticipants > 0 ? ` / ${project.maxParticipants}` : ''} reg
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#D8C49A]">
                    {project.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#E9DFC9]/70">
                    Event: {formatDate(project.eventDate)} • Deadline:{' '}
                    {formatDate(project.registrationDeadline)} • Slug:{' '}
                    <code className="text-[#C6A15B]">/projects/{project.slug}</code>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {project.status === 'published' && (
                  <Link
                    to={`/projects/${project.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A15B]/35 px-3 py-2 text-xs font-medium text-[#D8C49A] hover:bg-[#541B2B]"
                    title="Preview public page"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </Link>
                )}

                <Link
                  to={`/admin/projects/${project.id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A15B]/35 px-3 py-2 text-xs font-medium text-[#D8C49A] hover:bg-[#541B2B]"
                >
                  <Edit className="h-3.5 w-3.5" />
                  Edit
                </Link>

                <button
                  type="button"
                  onClick={() => handleTogglePublish(project)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                    project.status === 'published'
                      ? 'border-[#92764B]/45 bg-[#211A1C] text-[#D8C49A] hover:bg-[#541B2B]'
                      : 'border-[#C6A15B] bg-[#C6A15B] text-[#211A1C] hover:bg-[#D8C49A]'
                  }`}
                >
                  {project.status === 'published' ? (
                    <>
                      <GlobeLock className="h-3.5 w-3.5" />
                      Unpublish
                    </>
                  ) : (
                    <>
                      <Globe className="h-3.5 w-3.5" />
                      Publish
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleDuplicate(project)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A15B]/30 px-3 py-2 text-xs font-medium text-[#D8C49A] hover:bg-[#541B2B]"
                  title="Duplicate project"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(project)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/35 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-950/60"
                  title="Delete project"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}

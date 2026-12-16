import { useEffect, useState, type FormEvent } from 'react';
import { Edit, Globe, GlobeLock, Plus, Trash2 } from 'lucide-react';
import type { Project, ScheduleItem } from '../../types';
import { PROJECT_CATEGORY_SUGGESTIONS } from '../../utils/defaults';
import { getAllProjects } from '../../services/projects';
import {
  createScheduleItem,
  deleteScheduleItem,
  getAllSchedule,
  updateScheduleItem,
} from '../../services/content';
import { formatDate, formatTime12h } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { AdminLayout } from '../../components/admin/AdminLayout';

export function AdminSchedule() {
  const toast = useToast();
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [category, setCategory] = useState('Academic');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('11:30');
  const [venue, setVenue] = useState('');
  const [description, setDescription] = useState('');
  const [published, setPublished] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sched, proj] = await Promise.all([getAllSchedule(), getAllProjects()]);
      setItems(sched);
      setProjects(proj);
    } catch (err) {
      toast.error('Failed to load schedule', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setProjectId('');
    setCategory('Academic');
    setDate('');
    setStartTime('09:30');
    setEndTime('11:30');
    setVenue('');
    setDescription('');
    setPublished(true);
  };

  const handleEdit = (item: ScheduleItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setProjectId(item.projectId || '');
    setCategory(item.category || 'Academic');
    setDate(item.date || '');
    setStartTime(item.startTime || '');
    setEndTime(item.endTime || '');
    setVenue(item.venue || '');
    setDescription(item.description || '');
    setPublished(item.published);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) {
      toast.error('Title and date are required');
      return;
    }

    setSaving(true);
    try {
      const linkedProj = projects.find((p) => p.id === projectId);
      const payload = {
        title: title.trim(),
        projectId,
        projectTitle: linkedProj?.title || '',
        category: category.trim() || 'General',
        date,
        startTime,
        endTime,
        venue: venue.trim(),
        description: description.trim(),
        published,
      };
      if (editingId) {
        await updateScheduleItem(editingId, payload);
        toast.success('Schedule event updated');
      } else {
        await createScheduleItem(payload);
        toast.success('Schedule event added');
      }
      resetForm();
      await loadData();
    } catch (err) {
      toast.error('Save failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item: ScheduleItem) => {
    try {
      await updateScheduleItem(item.id, { published: !item.published });
      await loadData();
      toast.success(item.published ? 'Event unpublished' : 'Event published');
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (item: ScheduleItem) => {
    if (!window.confirm(`Delete schedule entry "${item.title}"?`)) return;
    try {
      await deleteScheduleItem(item.id);
      await loadData();
      toast.success('Schedule entry deleted');
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : undefined);
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-muted-blue/35 bg-surface px-4 py-2.5 text-sm text-light-grey';
  const labelClass = 'text-xs font-semibold uppercase tracking-wider text-muted-blue';

  return (
    <AdminLayout
      title="Schedule Management"
      subtitle="Manage date-wise sessions, linked projects, times, and venues"
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-muted-blue/25 bg-card p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-light-grey">
            {editingId ? 'Edit Schedule Entry' : 'Add Schedule Entry'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-muted-blue underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className={labelClass}>Event Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Inaugural Keynote & Pearl Jubilee Lecture"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Link to Project</label>
            <select
              value={projectId}
              onChange={(e) => {
                const pid = e.target.value;
                setProjectId(pid);
                const found = projects.find((p) => p.id === pid);
                if (found) {
                  if (!date && found.eventDate) setDate(found.eventDate);
                  if (!venue && found.venue) setVenue(found.venue);
                  if (found.category) setCategory(found.category);
                }
              }}
              className={inputClass}
            >
              <option value="">Standalone Event</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Date *</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Start Time</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>End Time</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Category</label>
            <input
              list="sched-cats"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            />
            <datalist id="sched-cats">
              {PROJECT_CATEGORY_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Venue</label>
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g., Heritage Auditorium"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-3">
            <label className={labelClass}>Event Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Speakers, format, or key highlights..."
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-light-grey">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="accent-[#AB332E]"
            />
            Published to public schedule
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-brick-red px-6 py-2.5 text-xs font-semibold text-light-grey hover:bg-brick-red-hover"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Saving...' : editingId ? 'Update Event' : 'Add to Schedule'}
          </button>
        </div>
      </form>

      {/* Schedule List */}
      <div className="mt-8 space-y-3">
        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl bg-card" />
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-muted-blue/30 bg-surface p-10 text-center text-sm text-soft-grey">
            No schedule items created yet.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-muted-blue/25 bg-card p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-num rounded-full border border-muted-blue/40 bg-surface px-3 py-0.5 text-[11px] font-semibold text-muted-blue">
                    {formatDate(item.date)} • {formatTime12h(item.startTime)}
                    {item.endTime ? ` – ${formatTime12h(item.endTime)}` : ''}
                  </span>
                  <span className="rounded-full border border-light-grey/15 bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-light-grey">
                    {item.category}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      item.published
                        ? 'border-muted-blue/50 bg-muted-blue/20 text-light-grey'
                        : 'border-brick-red/45 bg-brick-red/15 text-soft-grey'
                    }`}
                  >
                    {item.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-light-grey">
                  {item.title}
                </h3>
                <p className="text-xs text-soft-grey">
                  {item.venue}
                  {item.projectTitle ? ` • Linked: ${item.projectTitle}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-muted-blue/35 px-3 py-2 text-xs font-medium text-light-grey hover:bg-surface"
                >
                  <Edit className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleTogglePublish(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-muted-blue/35 px-3 py-2 text-xs font-medium text-light-grey hover:bg-surface"
                >
                  {item.published ? (
                    <>
                      <GlobeLock className="h-3.5 w-3.5" /> Hide
                    </>
                  ) : (
                    <>
                      <Globe className="h-3.5 w-3.5" /> Publish
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item)}
                  className="rounded-lg border border-brick-red/40 p-2 text-brick-red hover:bg-brick-red hover:text-light-grey"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}

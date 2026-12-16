import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit, Globe, GlobeLock, Plus, Trash2, Upload } from 'lucide-react';
import type { LiveUpdate, UpdateCategory } from '../../types';
import {
  createLiveUpdate,
  deleteLiveUpdate,
  getAllUpdates,
  updateLiveUpdate,
} from '../../services/content';
import { uploadToCloudinary } from '../../services/cloudinary';
import { cloudinaryOptimize, formatDateTime } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { AdminLayout } from '../../components/admin/AdminLayout';

const CATEGORIES: UpdateCategory[] = [
  'Announcement',
  'Important Notice',
  'Event Update',
  'News',
];

export function AdminUpdates() {
  const toast = useToast();
  const [updates, setUpdates] = useState<LiveUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<UpdateCategory>('Announcement');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [published, setPublished] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const list = await getAllUpdates();
      setUpdates(list);
    } catch (err) {
      toast.error('Failed to load updates', err instanceof Error ? err.message : undefined);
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
    setCategory('Announcement');
    setContent('');
    setCoverImage('');
    setPublished(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadPct(0);
    try {
      const res = await uploadToCloudinary(file, {
        folder: 'consortium30/updates',
        resourceType: 'image',
        onProgress: setUploadPct,
      });
      setCoverImage(res.secureUrl);
      toast.success('Cover image uploaded');
    } catch (err) {
      toast.error('Upload failed', err instanceof Error ? err.message : undefined);
    } finally {
      setUploadPct(null);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        category,
        content: content.trim(),
        coverImage: coverImage.trim(),
        published,
      };
      if (editingId) {
        await updateLiveUpdate(editingId, payload);
        toast.success('Live update updated');
      } else {
        await createLiveUpdate(payload);
        toast.success('Live update published');
      }
      resetForm();
      await loadData();
    } catch (err) {
      toast.error('Save failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: LiveUpdate) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setContent(item.content);
    setCoverImage(item.coverImage || '');
    setPublished(item.published);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggle = async (item: LiveUpdate) => {
    try {
      await updateLiveUpdate(item.id, { published: !item.published });
      await loadData();
      toast.success(item.published ? 'Unpublished' : 'Published');
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (item: LiveUpdate) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await deleteLiveUpdate(item.id);
      await loadData();
      toast.success('Update deleted');
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <AdminLayout
      title="Live Updates & Announcements"
      subtitle="Publish real-time bulletins, notices, and news to the campaign feed"
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
            {editingId ? 'Edit Update' : 'Create Live Update'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-[#C6A15B] underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
              Headline *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Abstract Submission Deadline Extended"
              className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as UpdateCategory)}
              className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
              Update Details *
            </label>
            <textarea
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the official bulletin message..."
              className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:col-span-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C6A15B]/45 px-4 py-2 text-xs font-semibold text-[#D8C49A] hover:bg-[#541B2B]">
              <Upload className="h-3.5 w-3.5" />
              {uploadPct !== null ? `Uploading ${uploadPct}%` : 'Optional Cover Image'}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
            {coverImage && (
              <div className="flex items-center gap-2">
                <img
                  src={cloudinaryOptimize(coverImage, 200)}
                  alt="Cover"
                  className="h-10 w-16 rounded-lg border border-[#C6A15B]/30 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setCoverImage('')}
                  className="text-xs text-rose-300 underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#E9DFC9]">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="accent-[#C6A15B]"
            />
            Publish immediately
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-6 py-2.5 text-xs font-semibold text-[#211A1C] hover:bg-[#D8C49A]"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Update'}
          </button>
        </div>
      </form>

      <div className="mt-8 space-y-4">
        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl bg-[#35101D]/60" />
        ) : updates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C6A15B]/30 bg-[#35101D]/45 p-10 text-center text-sm text-[#D8C49A]/70">
            No live updates posted yet.
          </div>
        ) : (
          updates.map((u) => (
            <div
              key={u.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                {u.coverImage && (
                  <img
                    src={cloudinaryOptimize(u.coverImage, 300)}
                    alt={u.title}
                    className="h-16 w-24 shrink-0 rounded-xl border border-[#C6A15B]/25 object-cover"
                  />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#C6A15B]/45 bg-[#211A1C] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#C6A15B]">
                      {u.category}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                        u.published
                          ? 'border-[#C6A15B]/50 bg-[#211A1C] text-[#C6A15B]'
                          : 'border-[#92764B]/40 bg-[#541B2B] text-[#D8C49A]'
                      }`}
                    >
                      {u.published ? 'Published' : 'Draft'}
                    </span>
                    <span className="font-mono-num text-[11px] text-[#D8C49A]/70">
                      {formatDateTime(u.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#D8C49A]">
                    {u.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#E9DFC9]/75">{u.content}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(u)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C6A15B]/35 px-3 py-2 text-xs font-medium text-[#D8C49A] hover:bg-[#541B2B]"
                >
                  <Edit className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleToggle(u)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C6A15B]/35 px-3 py-2 text-xs font-medium text-[#D8C49A] hover:bg-[#541B2B]"
                >
                  {u.published ? (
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
                  onClick={() => void handleDelete(u)}
                  className="rounded-lg border border-rose-400/35 p-2 text-rose-300 hover:bg-rose-950/60"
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

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit, Globe, GlobeLock, Plus, Trash2, Upload } from 'lucide-react';
import type { Poster } from '../../types';
import {
  createPoster,
  deletePoster,
  getAllPosters,
  updatePoster,
} from '../../services/content';
import { uploadToCloudinary } from '../../services/cloudinary';
import { cloudinaryOptimize } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { AdminLayout } from '../../components/admin/AdminLayout';

export function AdminPosters() {
  const toast = useToast();
  const [posters, setPosters] = useState<Poster[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [published, setPublished] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      setPosters(await getAllPosters());
    } catch (err) {
      toast.error('Failed to load posters', err instanceof Error ? err.message : undefined);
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
    setDescription('');
    setImageUrl('');
    setDisplayOrder(posters.length + 1);
    setPublished(true);
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadPct(0);
    try {
      const res = await uploadToCloudinary(file, {
        folder: 'consortium30/posters',
        resourceType: 'image',
        onProgress: setUploadPct,
      });
      setImageUrl(res.secureUrl);
      toast.success('Poster image uploaded');
    } catch (err) {
      toast.error('Upload failed', err instanceof Error ? err.message : undefined);
    } finally {
      setUploadPct(null);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) {
      toast.error('Poster title and image are required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        displayOrder: Number(displayOrder) || 1,
        published,
      };
      if (editingId) {
        await updatePoster(editingId, payload);
        toast.success('Poster updated');
      } else {
        await createPoster(payload);
        toast.success('Poster added');
      }
      resetForm();
      await loadData();
    } catch (err) {
      toast.error('Save failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (poster: Poster) => {
    setEditingId(poster.id);
    setTitle(poster.title);
    setDescription(poster.description || '');
    setImageUrl(poster.imageUrl);
    setDisplayOrder(poster.displayOrder || 1);
    setPublished(poster.published);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggle = async (poster: Poster) => {
    try {
      await updatePoster(poster.id, { published: !poster.published });
      await loadData();
      toast.success(poster.published ? 'Poster hidden' : 'Poster published');
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (poster: Poster) => {
    if (!window.confirm(`Delete poster "${poster.title}"?`)) return;
    try {
      await deletePoster(poster.id);
      await loadData();
      toast.success('Poster deleted');
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <AdminLayout
      title="Posters & Creatives"
      subtitle="Upload and order promotional posters displayed on the public campaign page"
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
            {editingId ? 'Edit Poster' : 'Add Promotional Poster'}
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

        <div className="mt-5 grid gap-5 sm:grid-cols-12">
          <div className="space-y-4 sm:col-span-8">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                  Poster Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Pearl Jubilee Keynote Announcement"
                  className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                  Display Order
                </label>
                <input
                  type="number"
                  min={1}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short editorial caption..."
                className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C6A15B] px-5 py-2.5 text-xs font-semibold text-[#211A1C] hover:bg-[#D8C49A]">
                <Upload className="h-4 w-4" />
                {uploadPct !== null ? `Uploading ${uploadPct}%` : 'Upload Poster Image'}
                <input type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Or paste Cloudinary URL..."
                className="flex-1 rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-3.5 py-2 text-xs text-[#E9DFC9]"
              />
            </div>
          </div>

          <div className="sm:col-span-4">
            {imageUrl ? (
              <img
                src={cloudinaryOptimize(imageUrl, 500)}
                alt="Poster preview"
                className="aspect-[3/4] w-full rounded-xl border border-[#C6A15B]/30 object-cover"
              />
            ) : (
              <div className="flex aspect-[3/4] items-center justify-center rounded-xl border border-dashed border-[#C6A15B]/30 bg-[#211A1C] text-xs text-[#D8C49A]/50">
                Poster preview (3:4)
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
            Publish to public poster gallery
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-6 py-2.5 text-xs font-semibold text-[#211A1C] hover:bg-[#D8C49A]"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Saving...' : editingId ? 'Update Poster' : 'Save Poster'}
          </button>
        </div>
      </form>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl bg-[#35101D]/60" />
        ) : posters.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-[#C6A15B]/30 bg-[#35101D]/45 p-10 text-center text-sm text-[#D8C49A]/70">
            No posters uploaded yet.
          </div>
        ) : (
          posters.map((poster) => (
            <div
              key={poster.id}
              className="overflow-hidden rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 shadow-sm"
            >
              <div className="relative aspect-[3/4] bg-[#211A1C]">
                <img
                  src={cloudinaryOptimize(poster.imageUrl, 600)}
                  alt={poster.title}
                  className="h-full w-full object-cover"
                />
                <span className="font-mono-num absolute top-2.5 left-2.5 rounded-full border border-[#C6A15B]/50 bg-[#211A1C]/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#C6A15B]">
                  Order #{poster.displayOrder}
                </span>
                <span
                  className={`absolute top-2.5 right-2.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                    poster.published
                      ? 'border-[#C6A15B]/60 bg-[#211A1C]/90 text-[#C6A15B]'
                      : 'border-[#92764B]/50 bg-[#541B2B]/90 text-[#D8C49A]'
                  }`}
                >
                  {poster.published ? 'Published' : 'Hidden'}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-display text-xl font-semibold text-[#D8C49A]">
                  {poster.title}
                </h3>
                {poster.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-[#E9DFC9]/70">
                    {poster.description}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-between border-t border-[#C6A15B]/15 pt-3">
                  <button
                    type="button"
                    onClick={() => void handleToggle(poster)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#D8C49A] hover:text-[#C6A15B]"
                  >
                    {poster.published ? (
                      <>
                        <GlobeLock className="h-3.5 w-3.5" /> Unpublish
                      </>
                    ) : (
                      <>
                        <Globe className="h-3.5 w-3.5" /> Publish
                      </>
                    )}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(poster)}
                      className="rounded p-1.5 text-[#D8C49A] hover:bg-[#541B2B]"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(poster)}
                      className="rounded p-1.5 text-rose-300 hover:bg-rose-950/60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}

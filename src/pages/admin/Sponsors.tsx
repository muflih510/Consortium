import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit, Globe, GlobeLock, Plus, Trash2, Upload } from 'lucide-react';
import type { Sponsor } from '../../types';
import {
  createSponsor,
  deleteSponsor,
  getAllSponsors,
  updateSponsor,
} from '../../services/content';
import { uploadToCloudinary } from '../../services/cloudinary';
import { cloudinaryOptimize } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { AdminLayout } from '../../components/admin/AdminLayout';

export function AdminSponsors() {
  const toast = useToast();
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Title Partner');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [published, setPublished] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      setSponsors(await getAllSponsors());
    } catch (err) {
      toast.error('Failed to load sponsors', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Title Partner');
    setWebsiteUrl('');
    setLogoUrl('');
    setDisplayOrder(sponsors.length + 1);
    setPublished(true);
  };

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadPct(0);
    try {
      const res = await uploadToCloudinary(file, {
        folder: 'consortium30/sponsors',
        resourceType: 'image',
        onProgress: setUploadPct,
      });
      setLogoUrl(res.secureUrl);
      toast.success('Sponsor logo uploaded');
    } catch (err) {
      toast.error('Upload failed', err instanceof Error ? err.message : undefined);
    } finally {
      setUploadPct(null);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Sponsor name is required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        category: category.trim() || 'Partner',
        websiteUrl: websiteUrl.trim(),
        logoUrl: logoUrl.trim(),
        displayOrder: Number(displayOrder) || 1,
        published,
      };
      if (editingId) {
        await updateSponsor(editingId, payload);
        toast.success('Sponsor updated');
      } else {
        await createSponsor(payload);
        toast.success('Sponsor added');
      }
      resetForm();
      await loadData();
    } catch (err) {
      toast.error('Save failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (s: Sponsor) => {
    setEditingId(s.id);
    setName(s.name);
    setCategory(s.category);
    setWebsiteUrl(s.websiteUrl || '');
    setLogoUrl(s.logoUrl || '');
    setDisplayOrder(s.displayOrder || 1);
    setPublished(s.published);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggle = async (s: Sponsor) => {
    try {
      await updateSponsor(s.id, { published: !s.published });
      await loadData();
      toast.success(s.published ? 'Sponsor hidden' : 'Sponsor published');
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (s: Sponsor) => {
    if (!window.confirm(`Delete sponsor "${s.name}"?`)) return;
    try {
      await deleteSponsor(s.id);
      await loadData();
      toast.success('Sponsor deleted');
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <AdminLayout
      title="Sponsors & Partners"
      subtitle="Manage campaign sponsors, partner logos, categories, and display ordering"
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
            {editingId ? 'Edit Sponsor' : 'Add Sponsor or Partner'}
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

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
              Sponsor Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Title Sponsor, Knowledge Partner"
              className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
              Website URL
            </label>
            <input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://..."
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

          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C6A15B] px-5 py-2.5 text-xs font-semibold text-[#211A1C] hover:bg-[#D8C49A]">
              <Upload className="h-4 w-4" />
              {uploadPct !== null ? `Uploading ${uploadPct}%` : 'Upload Logo'}
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="sr-only"
              />
            </label>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="Or paste logo image URL..."
              className="flex-1 rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2 text-xs text-[#E9DFC9]"
            />
            {logoUrl && (
              <img
                src={cloudinaryOptimize(logoUrl, 200)}
                alt="Logo preview"
                className="h-10 rounded border border-[#C6A15B]/30 bg-[#211A1C] p-1 object-contain"
              />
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
            Published on public website
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-6 py-2.5 text-xs font-semibold text-[#211A1C] hover:bg-[#D8C49A]"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Saving...' : editingId ? 'Update Sponsor' : 'Add Sponsor'}
          </button>
        </div>
      </form>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl bg-[#35101D]/60" />
        ) : sponsors.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-[#C6A15B]/30 bg-[#35101D]/45 p-10 text-center text-sm text-[#D8C49A]/70">
            No sponsors added yet.
          </div>
        ) : (
          sponsors.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-[#C6A15B]/25 bg-[#211A1C] px-2.5 py-0.5 text-[10px] font-semibold text-[#D8C49A]">
                    #{s.displayOrder} • {s.category}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      s.published
                        ? 'border-[#C6A15B]/55 bg-[#211A1C] text-[#C6A15B]'
                        : 'border-[#92764B]/40 bg-[#541B2B] text-[#D8C49A]'
                    }`}
                  >
                    {s.published ? 'Published' : 'Hidden'}
                  </span>
                </div>
                <div className="my-4 flex h-16 items-center justify-center rounded-xl border border-[#C6A15B]/15 bg-[#211A1C] p-2">
                  {s.logoUrl ? (
                    <img
                      src={cloudinaryOptimize(s.logoUrl, 300)}
                      alt={s.name}
                      className="max-h-12 object-contain"
                    />
                  ) : (
                    <span className="font-display text-xl font-semibold text-[#D8C49A]">
                      {s.name}
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-[#E9DFC9]">{s.name}</h3>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#C6A15B]/15 pt-3">
                <button
                  type="button"
                  onClick={() => void handleToggle(s)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#D8C49A] hover:text-[#C6A15B]"
                >
                  {s.published ? (
                    <>
                      <GlobeLock className="h-3.5 w-3.5" /> Hide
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
                    onClick={() => handleEdit(s)}
                    className="rounded p-1.5 text-[#D8C49A] hover:bg-[#541B2B]"
                  >
                    <Edit className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(s)}
                    className="rounded p-1.5 text-rose-300 hover:bg-rose-950/60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}

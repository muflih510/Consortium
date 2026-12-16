import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ExternalLink, FileText, Globe, GlobeLock, Plus, Trash2, Upload } from 'lucide-react';
import type { Brochure } from '../../types';
import {
  createBrochure,
  deleteBrochure,
  getAllBrochures,
  updateBrochure,
} from '../../services/content';
import { uploadToCloudinary } from '../../services/cloudinary';
import { formatDateTime } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { AdminLayout } from '../../components/admin/AdminLayout';

export function AdminBrochure() {
  const toast = useToast();
  const [brochures, setBrochures] = useState<Brochure[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);

  const [title, setTitle] = useState('CONSORTIUM 30 Official Campaign Brochure');
  const [description, setDescription] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileName, setFileName] = useState('CONSORTIUM-30-Brochure.pdf');
  const [published, setPublished] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      setBrochures(await getAllBrochures());
    } catch (err) {
      toast.error('Failed to load brochures', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handlePdfUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadPct(0);
    try {
      const res = await uploadToCloudinary(file, {
        folder: 'consortium30/brochures',
        resourceType: 'auto',
        onProgress: setUploadPct,
      });
      setFileUrl(res.secureUrl);
      setFileName(file.name);
      toast.success('Brochure PDF uploaded to Cloudinary');
    } catch (err) {
      toast.error(
        'PDF upload failed',
        err instanceof Error
          ? `${err.message} (Ensure your Cloudinary unsigned preset allows raw/PDF delivery, or paste a public PDF URL.)`
          : undefined
      );
    } finally {
      setUploadPct(null);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !fileUrl.trim()) {
      toast.error('Brochure title and PDF URL are required');
      return;
    }

    setSaving(true);
    try {
      if (published) {
        await Promise.all(
          brochures
            .filter((b) => b.published)
            .map((b) => updateBrochure(b.id, { published: false }))
        );
      }

      await createBrochure({
        title: title.trim(),
        description: description.trim(),
        fileUrl: fileUrl.trim(),
        fileName: fileName.trim() || 'CONSORTIUM-30-Brochure.pdf',
        published,
      });

      setDescription('');
      setFileUrl('');
      toast.success('Brochure saved');
      await loadData();
    } catch (err) {
      toast.error('Save failed', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item: Brochure) => {
    try {
      if (!item.published) {
        await Promise.all(
          brochures
            .filter((b) => b.published && b.id !== item.id)
            .map((b) => updateBrochure(b.id, { published: false }))
        );
      }
      await updateBrochure(item.id, { published: !item.published });
      await loadData();
      toast.success(item.published ? 'Brochure unpublished' : 'Brochure set as active');
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (item: Brochure) => {
    if (!window.confirm(`Delete brochure "${item.title}"?`)) return;
    try {
      await deleteBrochure(item.id);
      await loadData();
      toast.success('Brochure deleted');
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <AdminLayout
      title="Brochure Management"
      subtitle="Upload or replace the downloadable CONSORTIUM 30 PDF prospectus"
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-6 shadow-sm"
      >
        <h2 className="font-display text-2xl font-semibold text-[#D8C49A]">
          Upload New Campaign Brochure
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
              Brochure Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
              Download Filename
            </label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Overview of what is included in this edition..."
              className="mt-1.5 w-full rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2.5 text-sm text-[#E9DFC9]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C6A15B] px-5 py-2.5 text-xs font-semibold text-[#211A1C] hover:bg-[#D8C49A]">
              <Upload className="h-4 w-4" />
              {uploadPct !== null ? `Uploading PDF ${uploadPct}%` : 'Upload PDF to Cloudinary'}
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handlePdfUpload}
                className="sr-only"
              />
            </label>
            <input
              type="url"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="Or paste public PDF URL..."
              className="flex-1 rounded-xl border border-[#92764B]/45 bg-[#211A1C] px-4 py-2 text-xs text-[#E9DFC9]"
            />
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
            Publish immediately as active public brochure
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-6 py-2.5 text-xs font-semibold text-[#211A1C] hover:bg-[#D8C49A]"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Brochure'}
          </button>
        </div>
      </form>

      <div className="mt-8 space-y-3">
        {loading ? (
          <div className="h-28 animate-pulse rounded-2xl bg-[#35101D]/60" />
        ) : brochures.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C6A15B]/30 bg-[#35101D]/45 p-10 text-center text-sm text-[#D8C49A]/70">
            No brochure editions uploaded yet.
          </div>
        ) : (
          brochures.map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/75 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C6A15B]/40 bg-[#211A1C] text-[#C6A15B]">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                        b.published
                          ? 'border-[#C6A15B]/55 bg-[#211A1C] text-[#C6A15B]'
                          : 'border-[#92764B]/40 bg-[#541B2B] text-[#D8C49A]'
                      }`}
                    >
                      {b.published ? 'Active Public Brochure' : 'Archived'}
                    </span>
                    <span className="font-mono-num text-[11px] text-[#D8C49A]/70">
                      {formatDateTime(b.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-[#D8C49A]">
                    {b.title}
                  </h3>
                  {b.description && (
                    <p className="mt-0.5 text-xs text-[#E9DFC9]/70">{b.description}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={b.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C6A15B]/35 px-3 py-2 text-xs font-medium text-[#D8C49A] hover:bg-[#541B2B]"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> View PDF
                </a>
                <button
                  type="button"
                  onClick={() => void handleToggle(b)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C6A15B]/35 px-3 py-2 text-xs font-medium text-[#D8C49A] hover:bg-[#541B2B]"
                >
                  {b.published ? (
                    <>
                      <GlobeLock className="h-3.5 w-3.5" /> Unpublish
                    </>
                  ) : (
                    <>
                      <Globe className="h-3.5 w-3.5" /> Set Active
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(b)}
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

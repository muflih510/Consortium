import { useEffect, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  Edit3,
  Globe,
  GlobeLock,
  ImagePlus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { GalleryPhoto, Project } from '../../types';
import { GALLERY_CATEGORY_SUGGESTIONS } from '../../utils/defaults';
import { getAllProjects } from '../../services/projects';
import {
  createGalleryPhoto,
  deleteGalleryPhoto,
  getAllGallery,
  updateGalleryPhoto,
} from '../../services/content';
import { isCloudinaryConfigured, uploadToCloudinary } from '../../services/cloudinary';
import { cloudinaryOptimize } from '../../utils/format';
import { useToast } from '../../hooks/useToast';
import { AdminLayout } from '../../components/admin/AdminLayout';

interface QueuedImage {
  localId: string;
  file: File;
  previewUrl: string;
  caption: string;
  projectId: string;
  category: string;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
}

export function AdminGallery() {
  const toast = useToast();
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterProjectId, setFilterProjectId] = useState('ALL');

  const [queue, setQueue] = useState<QueuedImage[]>([]);
  const [defaultProjectId, setDefaultProjectId] = useState('');
  const [defaultCategory, setDefaultCategory] = useState('Academic Forums');
  const [autoPublish, setAutoPublish] = useState(true);
  const [uploadingBatch, setUploadingBatch] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCaption, setEditingCaption] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [gal, proj] = await Promise.all([getAllGallery(), getAllProjects()]);
      setPhotos(gal);
      setProjects(proj);
    } catch (err) {
      toast.error('Failed to load gallery', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleSelectFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const added: QueuedImage[] = files.map((file) => ({
      localId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      caption: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
      projectId: defaultProjectId,
      category: defaultCategory,
      progress: 0,
      status: 'pending',
    }));
    setQueue((prev) => [...prev, ...added]);
    e.target.value = '';
  };

  const removeQueueItem = (localId: string) => {
    setQueue((prev) => {
      const found = prev.find((q) => q.localId === localId);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((q) => q.localId !== localId);
    });
  };

  const updateQueueItem = (localId: string, patch: Partial<QueuedImage>) => {
    setQueue((prev) => prev.map((q) => (q.localId === localId ? { ...q, ...patch } : q)));
  };

  const handleUploadAll = async () => {
    const pendingItems = queue.filter((q) => q.status === 'pending' || q.status === 'error');
    if (pendingItems.length === 0) return;

    if (!isCloudinaryConfigured) {
      toast.error(
        'Cloudinary Not Configured',
        'Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in .env.'
      );
      return;
    }

    setUploadingBatch(true);
    let successCount = 0;

    for (const item of pendingItems) {
      updateQueueItem(item.localId, { status: 'uploading', progress: 0, error: undefined });
      try {
        const res = await uploadToCloudinary(item.file, {
          folder: 'consortium30/gallery',
          resourceType: 'image',
          onProgress: (pct) => updateQueueItem(item.localId, { progress: pct }),
        });

        const matchedProject = projects.find((p) => p.id === item.projectId);
        await createGalleryPhoto({
          imageUrl: res.secureUrl,
          publicId: res.publicId,
          caption: item.caption.trim(),
          projectId: item.projectId,
          projectTitle: matchedProject?.title || '',
          category: item.category.trim() || 'Campaign',
          published: autoPublish,
        });

        updateQueueItem(item.localId, { status: 'done', progress: 100 });
        successCount++;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        updateQueueItem(item.localId, { status: 'error', error: message });
      }
    }

    setUploadingBatch(false);
    if (successCount > 0) {
      toast.success(
        `Uploaded ${successCount} photo${successCount === 1 ? '' : 's'}`,
        autoPublish ? 'Published directly to Live Gallery.' : 'Saved as unpublished.'
      );
      await loadAll();
    }
  };

  const handleTogglePublish = async (photo: GalleryPhoto) => {
    try {
      await updateGalleryPhoto(photo.id, { published: !photo.published });
      setPhotos((prev) =>
        prev.map((p) => (p.id === photo.id ? { ...p, published: !p.published } : p))
      );
      toast.success(photo.published ? 'Photo Unpublished' : 'Photo Published');
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleSaveCaption = async (photoId: string) => {
    try {
      await updateGalleryPhoto(photoId, { caption: editingCaption.trim() });
      setPhotos((prev) =>
        prev.map((p) => (p.id === photoId ? { ...p, caption: editingCaption.trim() } : p))
      );
      setEditingId(null);
      toast.success('Caption updated');
    } catch (err) {
      toast.error('Failed to save caption', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (photo: GalleryPhoto) => {
    if (!window.confirm('Remove this photograph from the gallery?')) return;
    try {
      await deleteGalleryPhoto(photo.id);
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      toast.success('Photo removed');
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : undefined);
    }
  };

  const visiblePhotos = photos.filter((p) =>
    filterProjectId === 'ALL' ? true : p.projectId === filterProjectId
  );

  return (
    <AdminLayout
      title="Live Photo Gallery"
      subtitle="Upload multiple live campaign photos via Cloudinary and publish to the public gallery"
    >
      {/* Multi-Photo Upload Panel */}
      <section className="rounded-2xl border border-muted-blue/25 bg-card p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold text-light-grey">
              Upload Multiple Photographs
            </h2>
            <p className="text-xs text-soft-grey">
              Select multiple images, preview, tag project & captions, then upload directly to
              Cloudinary.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brick-red px-5 py-2.5 text-xs font-semibold text-light-grey transition hover:bg-brick-red-hover">
            <ImagePlus className="h-4 w-4" />
            Select Photos
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleSelectFiles}
              className="sr-only"
            />
          </label>
        </div>

        {/* Batch defaults */}
        <div className="mt-5 grid gap-4 rounded-xl border border-light-grey/10 bg-surface p-4 sm:grid-cols-3">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-blue">
              Default Project Tag
            </label>
            <select
              value={defaultProjectId}
              onChange={(e) => setDefaultProjectId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-muted-blue/35 bg-canvas px-3 py-2 text-xs text-light-grey"
            >
              <option value="">General Campaign</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-blue">
              Default Category
            </label>
            <input
              list="gallery-cat-list"
              value={defaultCategory}
              onChange={(e) => setDefaultCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-muted-blue/35 bg-canvas px-3 py-2 text-xs text-light-grey"
            />
            <datalist id="gallery-cat-list">
              {GALLERY_CATEGORY_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div className="flex items-end">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-muted-blue/35 bg-canvas px-3.5 py-2 text-xs font-medium text-light-grey">
              <input
                type="checkbox"
                checked={autoPublish}
                onChange={(e) => setAutoPublish(e.target.checked)}
                className="accent-[#AB332E]"
              />
              Publish immediately after upload
            </label>
          </div>
        </div>

        {/* Queued Previews */}
        {queue.length > 0 && (
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {queue.map((item) => (
                <div
                  key={item.localId}
                  className="overflow-hidden rounded-xl border border-muted-blue/30 bg-surface"
                >
                  <div className="relative aspect-[16/10] bg-canvas">
                    <img
                      src={item.previewUrl}
                      alt={item.caption}
                      className="h-full w-full object-cover"
                    />
                    {item.status !== 'uploading' && (
                      <button
                        type="button"
                        onClick={() => removeQueueItem(item.localId)}
                        className="absolute top-2 right-2 rounded-full bg-black/75 p-1 text-light-grey hover:bg-black"
                        aria-label="Remove queued photo"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {item.status === 'done' && (
                      <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-muted-blue px-2.5 py-0.5 text-[10px] font-semibold text-[#EAEAEA]">
                        <CheckCircle2 className="h-3 w-3" />
                        Uploaded
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 p-3">
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) => updateQueueItem(item.localId, { caption: e.target.value })}
                      placeholder="Photo caption..."
                      className="w-full rounded-lg border border-muted-blue/30 bg-canvas px-2.5 py-1.5 text-xs text-light-grey"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={item.projectId}
                        onChange={(e) =>
                          updateQueueItem(item.localId, { projectId: e.target.value })
                        }
                        className="rounded-lg border border-muted-blue/30 bg-canvas px-2 py-1 text-[11px] text-light-grey"
                      >
                        <option value="">General</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) =>
                          updateQueueItem(item.localId, { category: e.target.value })
                        }
                        placeholder="Category"
                        className="rounded-lg border border-muted-blue/30 bg-canvas px-2 py-1 text-[11px] text-light-grey"
                      />
                    </div>

                    {item.status === 'uploading' && (
                      <div className="pt-1">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                          <div
                            className="h-full bg-brick-red transition-all"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <p className="font-mono-num mt-1 text-[10px] text-soft-grey">
                          Uploading {item.progress}%
                        </p>
                      </div>
                    )}

                    {item.error && (
                      <p className="text-[11px] font-medium text-brick-red">{item.error}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={uploadingBatch}
                onClick={() => {
                  queue.forEach((q) => URL.revokeObjectURL(q.previewUrl));
                  setQueue([]);
                }}
                className="rounded-full bg-muted-blue px-4 py-2 text-xs font-semibold text-[#EAEAEA]"
              >
                Clear Queue
              </button>
              <button
                type="button"
                disabled={uploadingBatch}
                onClick={() => void handleUploadAll()}
                className="inline-flex items-center gap-2 rounded-full bg-brick-red px-6 py-2.5 text-xs font-semibold text-light-grey shadow-sm hover:bg-brick-red-hover disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                {uploadingBatch ? 'Uploading Batch...' : 'Upload to Cloudinary & Save'}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Published & Saved Photos */}
      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-light-grey">
            Uploaded Photographs ({visiblePhotos.length})
          </h2>
          <select
            value={filterProjectId}
            onChange={(e) => setFilterProjectId(e.target.value)}
            className="rounded-full border border-muted-blue/35 bg-card px-4 py-2 text-xs font-medium text-light-grey"
          >
            <option value="ALL">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-square animate-pulse rounded-2xl bg-card" />
            ))}
          </div>
        ) : visiblePhotos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-muted-blue/30 bg-surface p-12 text-center text-sm text-soft-grey">
            No gallery photos found. Use "Select Photos" above to upload.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visiblePhotos.map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-2xl border border-muted-blue/25 bg-card shadow-sm"
              >
                <div className="relative aspect-[4/3] bg-surface">
                  <img
                    src={cloudinaryOptimize(photo.imageUrl, 600)}
                    alt={photo.caption}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      photo.published
                        ? 'border-muted-blue/60 bg-canvas/90 text-muted-blue'
                        : 'border-brick-red/55 bg-canvas/90 text-brick-red'
                    }`}
                  >
                    {photo.published ? 'Published' : 'Hidden'}
                  </span>
                </div>

                <div className="p-4">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-blue">
                    {photo.category}
                  </span>
                  {photo.projectTitle && (
                    <p className="truncate text-[11px] text-soft-grey">{photo.projectTitle}</p>
                  )}

                  {editingId === photo.id ? (
                    <div className="mt-2 flex gap-1.5">
                      <input
                        type="text"
                        value={editingCaption}
                        onChange={(e) => setEditingCaption(e.target.value)}
                        className="flex-1 rounded-lg border border-muted-blue/35 bg-surface px-2 py-1 text-xs text-light-grey"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSaveCaption(photo.id)}
                        className="rounded-lg bg-brick-red px-2.5 py-1 text-xs font-semibold text-light-grey"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <p className="mt-1.5 line-clamp-2 text-xs font-medium text-light-grey">
                      {photo.caption || 'Untitled photograph'}
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-light-grey/10 pt-3">
                    <button
                      type="button"
                      onClick={() => void handleTogglePublish(photo)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-muted-blue hover:text-light-grey"
                    >
                      {photo.published ? (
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
                        onClick={() => {
                          setEditingId(photo.id);
                          setEditingCaption(photo.caption || '');
                        }}
                        className="rounded p-1 text-soft-grey hover:bg-surface"
                        title="Edit caption"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(photo)}
                        className="rounded p-1 text-brick-red hover:bg-brick-red hover:text-light-grey"
                        title="Delete photo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}

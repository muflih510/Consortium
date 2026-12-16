import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { GalleryPhoto, Project } from '../../types';
import { cloudinaryOptimize, formatDate } from '../../utils/format';

interface GallerySectionProps {
  photos: GalleryPhoto[];
  projects: Project[];
  loading: boolean;
}

export function GallerySection({ photos, projects, loading }: GallerySectionProps) {
  const [selectedProjectId, setSelectedProjectId] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const projectOptions = useMemo(() => {
    const usedIds = new Set(photos.map((p) => p.projectId).filter(Boolean));
    return projects.filter((proj) => usedIds.has(proj.id));
  }, [photos, projects]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    photos.forEach((p) => p.category && set.add(p.category));
    return ['All', ...Array.from(set)];
  }, [photos]);

  const filtered = useMemo(() => {
    return photos.filter((photo) => {
      const projOk = selectedProjectId === 'ALL' || photo.projectId === selectedProjectId;
      const catOk = selectedCategory === 'All' || photo.category === selectedCategory;
      return projOk && catOk;
    });
  }, [photos, selectedProjectId, selectedCategory]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filtered.length]);

  const activePhoto = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <section
      id="gallery"
      className="bg-gradient-to-b from-[#35101D] to-[#461626] py-24 text-[#E9DFC9]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A15B]">
              Visual Archive
            </span>
            <h2 className="mt-3 font-display text-4xl font-semibold text-[#D8C49A] sm:text-5xl">
              Live Photo Gallery
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[#E9DFC9]/75">
              Moments captured across sessions, workshops, and celebrations of CONSORTIUM 30.
            </p>
          </div>

          {projectOptions.length > 0 && (
            <div className="flex items-center gap-2">
              <label htmlFor="gallery-project-filter" className="text-xs font-medium text-[#D8C49A]">
                Project:
              </label>
              <select
                id="gallery-project-filter"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="rounded-full border border-[#C6A15B]/35 bg-[#211A1C] px-4 py-2 text-xs font-medium text-[#E9DFC9] focus:border-[#C6A15B] focus:outline-none"
              >
                <option value="ALL">All Projects</option>
                {projectOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {categories.length > 1 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-[#C6A15B] text-[#211A1C]'
                    : 'border border-[#C6A15B]/30 bg-[#211A1C]/60 text-[#D8C49A] hover:border-[#C6A15B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] animate-pulse rounded-2xl bg-[#211A1C]/70" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[#C6A15B]/30 bg-[#211A1C]/50 p-12 text-center">
            <Camera className="mx-auto h-8 w-8 text-[#C6A15B]/60" />
            <p className="mt-3 font-display text-2xl text-[#D8C49A]">Gallery Awaits Moments</p>
            <p className="mt-1 text-sm text-[#E9DFC9]/70">
              Photographs uploaded and published from the Admin Live Gallery module will appear
              here.
            </p>
          </div>
        ) : (
          <div className="mt-10 columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
            {filtered.map((photo, index) => (
              <motion.figure
                key={photo.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                onClick={() => setActiveIndex(index)}
                className="group relative cursor-pointer break-inside-avoid overflow-hidden rounded-2xl border border-[#C6A15B]/25 bg-[#211A1C]"
              >
                <img
                  src={cloudinaryOptimize(photo.imageUrl, 900)}
                  alt={photo.caption || 'CONSORTIUM 30 Gallery Photo'}
                  loading="lazy"
                  className="w-full object-cover transition duration-500 group-hover:scale-105 group-hover:opacity-85"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#35101D]/90 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-[#E9DFC9] opacity-0 transition duration-300 group-hover:opacity-100">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-[#C6A15B]">
                      {photo.category || 'Campaign'}
                    </span>
                    {photo.caption && (
                      <p className="mt-0.5 text-sm font-medium leading-snug">{photo.caption}</p>
                    )}
                    <p className="font-mono-num mt-1 text-[10px] text-[#D8C49A]/75">
                      {formatDate(photo.createdAt, '')}
                    </p>
                  </div>
                  <Maximize2 className="h-4 w-4 shrink-0 text-[#C6A15B]" />
                </div>
              </motion.figure>
            ))}
          </div>
        )}
      </div>

      {/* Full-screen Lightbox */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#211A1C]/95 p-4 backdrop-blur-md"
            onClick={() => setActiveIndex(null)}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="absolute top-5 right-5 rounded-full border border-[#C6A15B]/40 bg-[#35101D]/80 p-2.5 text-[#E9DFC9] transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length);
                  }}
                  className="absolute left-4 rounded-full border border-[#C6A15B]/40 bg-[#35101D]/80 p-3 text-[#E9DFC9] transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex((activeIndex + 1) % filtered.length);
                  }}
                  className="absolute right-4 rounded-full border border-[#C6A15B]/40 bg-[#35101D]/80 p-3 text-[#E9DFC9] transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
                  aria-label="Next photo"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <div
              className="max-h-[90vh] max-w-5xl overflow-hidden text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={cloudinaryOptimize(activePhoto.imageUrl, 1600)}
                alt={activePhoto.caption || 'Gallery preview'}
                className="mx-auto max-h-[78vh] rounded-xl border border-[#C6A15B]/25 object-contain shadow-2xl"
              />
              <div className="mt-4 text-[#E9DFC9]">
                {activePhoto.caption && (
                  <p className="text-base font-medium text-[#D8C49A]">{activePhoto.caption}</p>
                )}
                <p className="mt-1 text-xs text-[#E9DFC9]/70">
                  {activePhoto.category}
                  {activePhoto.projectTitle ? ` • ${activePhoto.projectTitle}` : ''}
                  {activePhoto.createdAt ? ` • ${formatDate(activePhoto.createdAt)}` : ''}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

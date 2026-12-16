import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Sparkles, X } from 'lucide-react';
import type { Poster } from '../../types';
import { cloudinaryOptimize } from '../../utils/format';

interface PostersSectionProps {
  posters: Poster[];
  loading: boolean;
}

export function PostersSection({ posters, loading }: PostersSectionProps) {
  const [activePoster, setActivePoster] = useState<Poster | null>(null);

  if (!loading && posters.length === 0) {
    return null;
  }

  return (
    <section id="posters" className="bg-[#211A1C] py-24 text-[#E9DFC9]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A15B]">
              <Sparkles className="h-3.5 w-3.5 text-[#C6A15B]" />
              Campaign Visuals
            </span>
            <h2 className="mt-3 font-display text-4xl font-semibold text-[#D8C49A] sm:text-5xl">
              Posters & Promotional Creatives
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#E9DFC9]/75">
            Official campaign posters, speaker announcements, and visual editions designed for
            CONSORTIUM 30.
          </p>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-[3/4] animate-pulse rounded-2xl bg-[#35101D]" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posters.map((poster, idx) => (
              <motion.div
                key={poster.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24) }}
                className="group overflow-hidden rounded-2xl border border-[#C6A15B]/25 bg-gradient-to-b from-[#35101D] to-[#261219] shadow-lg transition hover:-translate-y-1 hover:border-[#C6A15B]/65"
              >
                <div
                  onClick={() => setActivePoster(poster)}
                  className="relative aspect-[3/4] cursor-pointer overflow-hidden bg-[#541B2B]"
                >
                  <img
                    src={cloudinaryOptimize(poster.imageUrl, 900)}
                    alt={poster.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-[#35101D]/55 opacity-0 transition group-hover:opacity-100">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-4 py-2 text-xs font-semibold text-[#211A1C]">
                      <Eye className="h-4 w-4" />
                      Inspect Creative
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-2xl font-semibold text-[#D8C49A]">
                    {poster.title}
                  </h3>
                  {poster.description && (
                    <p className="mt-1.5 text-sm leading-relaxed text-[#E9DFC9]/75">
                      {poster.description}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {activePoster && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePoster(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#211A1C]/95 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setActivePoster(null)}
              className="absolute top-5 right-5 rounded-full border border-[#C6A15B]/40 bg-[#35101D]/80 p-2.5 text-[#E9DFC9] hover:border-[#C6A15B] hover:text-[#C6A15B]"
              aria-label="Close poster"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="max-h-[90vh] max-w-3xl text-center" onClick={(e) => e.stopPropagation()}>
              <img
                src={cloudinaryOptimize(activePoster.imageUrl, 1400)}
                alt={activePoster.title}
                className="mx-auto max-h-[78vh] rounded-xl border border-[#C6A15B]/30 object-contain shadow-2xl"
              />
              <h3 className="mt-4 font-display text-2xl text-[#D8C49A]">{activePoster.title}</h3>
              {activePoster.description && (
                <p className="mt-1 text-sm text-[#E9DFC9]/75">{activePoster.description}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

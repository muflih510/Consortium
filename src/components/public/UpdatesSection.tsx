import { motion } from 'framer-motion';
import { Bell, Clock } from 'lucide-react';
import type { LiveUpdate } from '../../types';
import { cloudinaryOptimize, formatDateTime } from '../../utils/format';

interface UpdatesSectionProps {
  updates: LiveUpdate[];
  loading: boolean;
}

const CATEGORY_STYLES: Record<string, string> = {
  Announcement: 'border-muted-blue/50 bg-muted-blue/20 text-light-grey',
  'Important Notice': 'border-brick-red bg-brick-red text-light-grey',
  'Event Update': 'border-muted-blue/40 bg-surface text-soft-grey',
  News: 'border-light-grey/25 bg-canvas text-light-grey',
};

export function UpdatesSection({ updates, loading }: UpdatesSectionProps) {
  return (
    <section id="updates" className="bg-canvas py-24 text-light-grey">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-brick-red">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brick-red" />
              Live Dispatch
            </div>
            <h2 className="mt-3 font-display text-4xl font-semibold text-light-grey sm:text-5xl">
              Live Updates & Notices
            </h2>
          </div>
          <p className="max-w-md text-sm text-soft-grey">
            Official announcements, registration alerts, and schedule bulletins directly from the
            campaign desk.
          </p>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 animate-pulse rounded-2xl bg-card p-6" />
            ))}
          </div>
        ) : updates.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-muted-blue/30 bg-surface p-12 text-center">
            <Bell className="mx-auto h-8 w-8 text-muted-blue/70" />
            <p className="mt-3 font-display text-2xl text-light-grey">No live updates yet</p>
            <p className="mt-1 text-sm text-soft-grey">
              Campaign announcements published by the secretariat will appear here in real time.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {updates.map((update, idx) => (
              <motion.article
                key={update.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.2) }}
                className="flex flex-col overflow-hidden rounded-2xl border border-muted-blue/25 bg-card shadow-lg transition hover:border-brick-red/60"
              >
                {update.coverImage && (
                  <div className="aspect-[16/9] overflow-hidden bg-surface">
                    <img
                      src={cloudinaryOptimize(update.coverImage, 700)}
                      alt={update.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                        CATEGORY_STYLES[update.category] ||
                        'border-muted-blue/40 bg-surface text-light-grey'
                      }`}
                    >
                      {update.category}
                    </span>
                    <span className="font-mono-num inline-flex items-center gap-1 text-[11px] text-soft-grey">
                      <Clock className="h-3 w-3 text-muted-blue" />
                      {formatDateTime(update.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-2xl leading-snug font-semibold text-light-grey">
                    {update.title}
                  </h3>
                  <p className="mt-2.5 flex-1 whitespace-pre-line text-sm leading-relaxed text-soft-grey">
                    {update.content}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

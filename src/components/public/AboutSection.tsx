import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { cloudinaryOptimize } from '../../utils/format';

export function AboutSection() {
  const { settings } = useSettings();
  const images = (settings.aboutImages || []).filter(Boolean);

  return (
    <section
      id="about"
      className="bg-surface py-24 text-light-grey"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
          {/* Left editorial column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-brick-red">
              About The Campaign
            </span>
            <h2 className="mt-3 font-display text-4xl leading-[1.08] font-semibold text-light-grey sm:text-5xl">
              {settings.aboutHeading}
            </h2>
            <p className="mt-6 text-lg leading-relaxed font-medium text-light-grey">
              {settings.aboutIntro}
            </p>
            <p className="mt-4 text-base leading-relaxed text-soft-grey">
              {settings.aboutJourney}
            </p>

            {/* Objectives */}
            {settings.aboutObjectives.length > 0 && (
              <div className="mt-10 border-t border-muted-blue/20 pt-8">
                <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-blue">
                  Campaign Objectives
                </h3>
                <div className="mt-5 space-y-4">
                  {settings.aboutObjectives.map((obj, idx) => (
                    <div key={`${idx}-${obj.slice(0, 12)}`} className="flex items-start gap-4">
                      <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-muted-blue/45 bg-card text-xs font-semibold text-muted-blue">
                        0{idx + 1}
                      </span>
                      <p className="pt-0.5 text-sm leading-relaxed text-soft-grey">{obj}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Right visual composition & anniversary message */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="space-y-6 lg:col-span-6"
          >
            {images.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {images.slice(0, 4).map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className={`overflow-hidden rounded-2xl border border-muted-blue/30 bg-card shadow-lg ${
                      idx === 0 && images.length >= 3 ? 'col-span-2 aspect-[16/9]' : 'aspect-[4/3]'
                    }`}
                  >
                    <img
                      src={cloudinaryOptimize(url, 900)}
                      alt={`${settings.organizationName} milestone ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-3xl border border-muted-blue/30 bg-gradient-to-br from-card to-canvas p-8 text-light-grey shadow-xl sm:p-10">
                <div className="bg-editorial-grid pointer-events-none absolute inset-0 opacity-45" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs uppercase tracking-[0.24em] text-muted-blue">
                      1997 — 2027
                    </span>
                    <span className="rounded-full border border-brick-red/50 bg-brick-red/20 px-3 py-1 text-[11px] uppercase tracking-widest text-light-grey">
                      Pearl Jubilee
                    </span>
                  </div>
                  <div className="my-10 font-display text-7xl font-bold tracking-tight text-light-grey sm:text-8xl">
                    30 <span className="text-4xl font-normal text-brick-red">Years</span>
                  </div>
                  <p className="max-w-md text-sm leading-relaxed text-soft-grey">
                    Add supporting campus & archive photographs in Admin Dashboard → Settings to
                    display a custom visual story mosaic here.
                  </p>
                </div>
              </div>
            )}

            {/* Anniversary Message card */}
            <div className="rounded-2xl border border-brick-red/35 bg-card p-7 shadow-lg">
              <Quote className="h-6 w-6 text-brick-red" />
              <p className="mt-3 font-display text-2xl leading-snug font-medium text-light-grey">
                “{settings.aboutMessage}”
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-blue">
                {settings.organizationName} • {settings.campaignName}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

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
      className="bg-gradient-to-b from-[#35101D] via-[#451524] to-[#35101D] py-24 text-[#E9DFC9]"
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
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A15B]">
              About The Campaign
            </span>
            <h2 className="mt-3 font-display text-4xl leading-[1.08] font-semibold text-[#D8C49A] sm:text-5xl">
              {settings.aboutHeading}
            </h2>
            <p className="mt-6 text-lg leading-relaxed font-medium text-[#E9DFC9]">
              {settings.aboutIntro}
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#E9DFC9]/75">
              {settings.aboutJourney}
            </p>

            {/* Objectives */}
            {settings.aboutObjectives.length > 0 && (
              <div className="mt-10 border-t border-[#C6A15B]/20 pt-8">
                <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
                  Campaign Objectives
                </h3>
                <div className="mt-5 space-y-4">
                  {settings.aboutObjectives.map((obj, idx) => (
                    <div key={`${idx}-${obj.slice(0, 12)}`} className="flex items-start gap-4">
                      <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C6A15B]/40 bg-[#211A1C] text-xs font-semibold text-[#C6A15B]">
                        0{idx + 1}
                      </span>
                      <p className="pt-0.5 text-sm leading-relaxed text-[#E9DFC9]/85">{obj}</p>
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
                    className={`overflow-hidden rounded-2xl border border-[#C6A15B]/25 bg-[#211A1C] shadow-lg ${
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
              <div className="relative overflow-hidden rounded-3xl border border-[#C6A15B]/30 bg-gradient-to-br from-[#541B2B] to-[#211A1C] p-8 text-[#E9DFC9] shadow-xl sm:p-10">
                <div className="bg-editorial-grid pointer-events-none absolute inset-0 opacity-50" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs uppercase tracking-[0.24em] text-[#C6A15B]">
                      1997 — 2027
                    </span>
                    <span className="rounded-full border border-[#C6A15B]/45 bg-[#35101D]/80 px-3 py-1 text-[11px] uppercase tracking-widest text-[#D8C49A]">
                      Pearl Jubilee
                    </span>
                  </div>
                  <div className="my-10 font-display text-7xl font-bold tracking-tight text-[#D8C49A] sm:text-8xl">
                    30 <span className="text-4xl font-normal text-[#C6A15B]">Years</span>
                  </div>
                  <p className="max-w-md text-sm leading-relaxed text-[#E9DFC9]/75">
                    Add supporting campus & archive photographs in Admin Dashboard → Settings to
                    display a custom visual story mosaic here.
                  </p>
                </div>
              </div>
            )}

            {/* Anniversary Message card */}
            <div className="rounded-2xl border border-[#C6A15B]/35 bg-[#211A1C]/90 p-7 shadow-lg">
              <Quote className="h-6 w-6 text-[#C6A15B]" />
              <p className="mt-3 font-display text-2xl leading-snug font-medium text-[#D8C49A]">
                “{settings.aboutMessage}”
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#C6A15B]">
                {settings.organizationName} • {settings.campaignName}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

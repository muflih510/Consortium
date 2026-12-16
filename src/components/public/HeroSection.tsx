import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { cloudinaryOptimize, formatDate } from '../../utils/format';

interface HeroSectionProps {
  showcaseImages?: Array<{ url: string; label?: string }>;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  ended: boolean;
}

function getCountdown(targetIso: string): CountdownParts {
  const target = new Date(targetIso).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: false };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    ended: false,
  };
}

const FALLBACK_TILES = [
  { label: 'Academic Conclave', tag: '01 · Legacy', bg: 'from-[#541B2B] to-[#35101D]' },
  { label: 'Literary & Debate', tag: '02 · Dialogue', bg: 'from-[#35101D] to-[#211A1C]' },
  { label: 'CONSORTIUM 30', tag: 'Pearl Jubilee', bg: 'from-[#541B2B] via-[#35101D] to-[#211A1C]' },
  { label: 'Workshops & Expo', tag: '04 · Future', bg: 'from-[#211A1C] to-[#541B2B]' },
  { label: 'Grand Conference', tag: '05 · Vision', bg: 'from-[#541B2B] to-[#35101D]' },
];

export function HeroSection({ showcaseImages = [] }: HeroSectionProps) {
  const { settings } = useSettings();
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdown(settings.conferenceDate)
  );

  useEffect(() => {
    setCountdown(getCountdown(settings.conferenceDate));
    const timer = window.setInterval(() => {
      setCountdown(getCountdown(settings.conferenceDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [settings.conferenceDate]);

  const scrollTo = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const panels = useMemo(() => {
    const valid = showcaseImages.filter((item) => Boolean(item.url));
    if (valid.length >= 5) {
      return valid.map((item, idx) => ({
        tag: `0${idx + 1} · Showcase`,
        bg: FALLBACK_TILES[idx % FALLBACK_TILES.length].bg,
        url: item.url,
        label: item.label || settings.campaignName,
      }));
    }
    return FALLBACK_TILES.map((tile, idx) => ({
      ...tile,
      url: valid[idx]?.url || '',
      label: valid[idx]?.label || tile.label,
    }));
  }, [showcaseImages, settings.campaignName]);

  const marqueePanels = useMemo(() => [...panels, ...panels], [panels]);

  const titleParts = useMemo(() => {
    const raw = (settings.campaignName || 'CONSORTIUM 30').trim();
    const parts = raw.split(/\s+/);
    if (parts.length <= 1) return { main: raw, accent: '' };
    const accent = parts.pop() || '';
    return { main: parts.join(' '), accent };
  }, [settings.campaignName]);

  const heroBgUrl = settings.heroImageUrl
    ? cloudinaryOptimize(settings.heroImageUrl, 1600)
    : '/hero-campus.webp';

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#35101D] pt-28 pb-16 text-[#E9DFC9] sm:pt-32 sm:pb-20"
    >
      {/* Preserved Campus Background Image with Subtle Ken Burns Motion + Burgundy Overlay */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.img
          src={heroBgUrl}
          alt={settings.campaignName}
          initial={{ scale: 1.02 }}
          animate={{ scale: [1.02, 1.08, 1.02] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#35101D]/40" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#35101D]/75 via-[#541B2B]/20 to-[#35101D]/90" />
      </div>

      <div className="bg-editorial-grid pointer-events-none absolute inset-0 opacity-35" />

      {/* Subtle floating antique gold ambient accents */}
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -14, 0], opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-24 left-[6%] hidden h-36 w-36 rounded-full border border-[#C6A15B]/30 lg:block"
      />
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, 14, 0], rotate: [45, 52, 45] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-32 right-[7%] hidden h-28 w-28 rotate-45 border border-[#C6A15B]/25 lg:block"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Top Monumental Heading */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="mx-auto max-w-4xl text-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="inline-flex items-center justify-center gap-3 rounded-full border border-[#C6A15B]/40 bg-[#211A1C]/70 px-4 py-1.5 backdrop-blur-sm"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg border border-[#C6A15B]/60 bg-[#E9DFC9]/95 p-0.5">
              <img
                src={settings.logoUrl || '/consortium-logo.png'}
                alt="Consortium emblem"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.26em] text-[#D8C49A] sm:text-sm">
              {settings.heroEyebrow}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14 }}
            className="mt-6 flex flex-col items-center justify-center"
          >
            <span className="sr-only">{settings.campaignName}</span>
            <img
              src="/consortium-typo.png"
              alt={settings.campaignName}
              className="mx-auto h-10 w-auto max-w-full object-contain drop-shadow-[0_6px_28px_rgba(33,26,28,0.8)] sm:h-14 md:h-16 lg:h-[4.5rem]"
            />
            {titleParts.accent && (
              <span className="font-mono-num mt-3 inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/45 bg-[#211A1C]/75 px-4 py-1 text-xs font-bold tracking-[0.28em] text-[#C6A15B] uppercase backdrop-blur-sm">
                <span>1997 — 2027</span>
                <span className="text-[#D8C49A]/50">•</span>
                <span>Edition {titleParts.accent}</span>
              </span>
            )}
          </motion.h1>

          {/* Date & Venue inline strip */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-medium text-[#E9DFC9] drop-shadow-sm"
          >
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#C6A15B]" />
              {formatDate(settings.campaignStartDate)} – {formatDate(settings.campaignEndDate)}
            </span>
            <span className="hidden text-[#C6A15B]/60 sm:inline">•</span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#C6A15B]" />
              {settings.venue}
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-3 text-base font-semibold tracking-tight text-[#D8C49A] drop-shadow-sm sm:text-lg"
          >
            {settings.tagline}
          </motion.p>
        </motion.div>
      </div>

      {/* Continuous Animated Panoramic Visual Strip (Pauses on Hover) */}
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25 }}
        className="marquee-wrapper relative z-10 mx-auto mt-10 max-w-[1600px] overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
      >
        <div className="animate-marquee gap-4 px-2 sm:gap-5">
          {marqueePanels.map((panel, idx) => {
            const tiltClass =
              idx % 4 === 0
                ? '-rotate-1 translate-y-1'
                : idx % 4 === 1
                  ? 'rotate-1 -translate-y-1'
                  : idx % 4 === 2
                    ? '-rotate-1 translate-y-0.5'
                    : 'rotate-1 translate-y-1';

            return (
              <div
                key={`${panel.tag}-${idx}`}
                className={`group relative aspect-[16/10] w-[260px] shrink-0 overflow-hidden rounded-xl border border-[#C6A15B]/40 bg-[#211A1C] shadow-xl transition duration-300 hover:z-20 hover:scale-[1.04] hover:rotate-0 hover:border-[#C6A15B] hover:shadow-2xl sm:w-[300px] lg:w-[320px] ${tiltClass}`}
              >
                {panel.url ? (
                  <>
                    <img
                      src={cloudinaryOptimize(panel.url, 800)}
                      alt={panel.label}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#35101D]/85 via-transparent to-transparent" />
                    <span className="absolute right-3 bottom-2.5 left-3 truncate text-xs font-semibold text-[#E9DFC9]">
                      {panel.label}
                    </span>
                  </>
                ) : (
                  <div
                    className={`bg-editorial-grid flex h-full w-full flex-col justify-between bg-gradient-to-br ${panel.bg} p-4 text-[#E9DFC9]`}
                  >
                    <span className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C6A15B]">
                      {panel.tag}
                    </span>
                    <div>
                      <p className="font-display text-xl leading-tight font-bold tracking-tight text-[#D8C49A] sm:text-2xl">
                        {panel.label}
                      </p>
                      <p className="mt-1 text-[11px] text-[#E9DFC9]/70">
                        {settings.organizationName}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Centered Countdown Card + Bottom Pill CTAs */}
      <div className="relative z-10 mx-auto mt-10 max-w-4xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32 }}
          className="mx-auto flex max-w-2xl flex-col items-center justify-between gap-5 rounded-3xl border border-[#C6A15B]/35 bg-[#211A1C]/90 px-6 py-5 shadow-2xl backdrop-blur-md sm:flex-row sm:px-8"
        >
          <div className="text-center sm:text-left">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6A15B]">
              {countdown.ended ? 'Anniversary Summit' : '30th Anniversary'}
            </p>
            <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#D8C49A]">
              {countdown.ended ? 'Is Live Now' : 'Begins In'}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
            {[
              { label: 'Days', value: countdown.days },
              { label: 'Hours', value: countdown.hours },
              { label: 'Minutes', value: countdown.minutes },
              { label: 'Seconds', value: countdown.seconds },
            ].map((unit) => {
              const formatted = String(unit.value).padStart(2, '0');
              return (
                <div
                  key={unit.label}
                  className="flex min-w-[62px] flex-col items-center overflow-hidden rounded-xl border border-[#C6A15B]/25 bg-[#35101D]/85 px-3 py-2.5 sm:min-w-[74px]"
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={formatted}
                      initial={{ y: -8, opacity: 0.4 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 8, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="font-mono-num text-2xl font-bold text-[#E9DFC9] sm:text-3xl"
                    >
                      {formatted}
                    </motion.span>
                  </AnimatePresence>
                  <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D8C49A]/75">
                    {unit.label}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Bottom Centered Pill CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.38 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => scrollTo('#projects')}
            className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-6 py-3 text-sm font-semibold text-[#211A1C] shadow-md transition hover:bg-[#D8C49A]"
          >
            Register Now
            <ArrowRight className="h-4 w-4" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => scrollTo('#projects')}
            className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/55 bg-[#211A1C]/50 px-6 py-3 text-sm font-semibold text-[#D8C49A] backdrop-blur-sm transition hover:border-[#C6A15B] hover:bg-[#541B2B]/60"
          >
            Explore Projects
            <ArrowRight className="h-4 w-4 text-[#C6A15B]" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => scrollTo('#schedule')}
            className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/55 bg-[#211A1C]/50 px-6 py-3 text-sm font-semibold text-[#D8C49A] backdrop-blur-sm transition hover:border-[#C6A15B] hover:bg-[#541B2B]/60"
          >
            Event Schedule
            <ArrowRight className="h-4 w-4 text-[#C6A15B]" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => scrollTo('#brochure')}
            className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-6 py-3 text-sm font-semibold text-[#211A1C] shadow-md transition hover:bg-[#D8C49A]"
          >
            Get Brochure
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}

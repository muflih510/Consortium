import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

interface StatsSectionProps {
  totalProjects: number;
  totalRegistrations: number;
  totalParticipants: number;
  totalEvents: number;
}

function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  useEffect(() => {
    if (!inView) return;
    if (value === 0) {
      setDisplay(0);
      return;
    }
    const duration = 900;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return (
    <span ref={ref} className="font-mono-num">
      {display.toLocaleString()}
    </span>
  );
}

export function StatsSection({
  totalProjects,
  totalRegistrations,
  totalParticipants,
  totalEvents,
}: StatsSectionProps) {
  const items = [
    {
      label: 'Published Projects',
      value: totalProjects,
      sub: 'Flagship initiatives & programs',
      accent: 'text-brick-red',
      border: 'border-brick-red/50',
    },
    {
      label: 'Total Registrations',
      value: totalRegistrations,
      sub: 'Verified campaign sign-ups',
      accent: 'text-muted-blue',
      border: 'border-muted-blue/50',
    },
    {
      label: 'Total Participants',
      value: totalParticipants,
      sub: 'Across all active programs',
      accent: 'text-brick-red',
      border: 'border-brick-red/50',
    },
    {
      label: 'Scheduled Events',
      value: totalEvents,
      sub: 'Sessions, forums & showcases',
      accent: 'text-muted-blue',
      border: 'border-muted-blue/50',
    },
  ];

  return (
    <section className="border-y border-muted-blue/25 bg-card py-16 text-light-grey">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className={`relative border-l-2 ${item.border} pl-6`}
            >
              <div className={`text-4xl font-semibold tracking-tight sm:text-5xl ${item.accent}`}>
                <AnimatedCounter value={item.value} />
              </div>
              <p className="mt-2 text-sm font-semibold tracking-wide text-light-grey">
                {item.label}
              </p>
              <p className="mt-0.5 text-xs text-soft-grey">{item.sub}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

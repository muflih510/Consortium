import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Clock, MapPin, Search, Users } from 'lucide-react';
import type { Project } from '../../types';
import {
  cloudinaryOptimize,
  formatDate,
  isBeforeStartDate,
  isDeadlinePassed,
} from '../../utils/format';
import { CardSkeleton } from '../common/LoadingSkeleton';

interface ProjectsSectionProps {
  projects: Project[];
  counters: Record<string, number>;
  loading: boolean;
}

export function getRegistrationAvailability(project: Project, currentCount: number) {
  if (!project.registrationEnabled) {
    return { open: false, label: 'Registration Closed', tone: 'closed' as const };
  }
  if (isBeforeStartDate(project.registrationStartDate)) {
    return {
      open: false,
      label: `Opens ${formatDate(project.registrationStartDate)}`,
      tone: 'upcoming' as const,
    };
  }
  if (isDeadlinePassed(project.registrationDeadline)) {
    return { open: false, label: 'Deadline Passed', tone: 'closed' as const };
  }
  if (project.maxParticipants > 0 && currentCount >= project.maxParticipants) {
    return { open: false, label: 'Slots Full', tone: 'closed' as const };
  }
  if (project.maxParticipants > 0) {
    const remaining = project.maxParticipants - currentCount;
    return {
      open: true,
      label: `${remaining} spot${remaining === 1 ? '' : 's'} left`,
      tone: 'open' as const,
    };
  }
  return { open: true, label: 'Open for Registration', tone: 'open' as const };
}

export function ProjectsSection({ projects, counters, loading }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return projects.filter((p) => {
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const searchOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.venue.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [projects, selectedCategory, searchTerm]);

  return (
    <section
      id="projects"
      className="bg-editorial-grid-subtle bg-canvas py-24 text-light-grey"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-brick-red">
              Flagship Initiatives
            </span>
            <h2 className="mt-3 font-display text-4xl font-semibold text-light-grey sm:text-5xl">
              Projects & Programs
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-soft-grey sm:text-base">
              Explore curated academic forums, competitions, workshops, cultural nights, and
              community programs crafted for CONSORTIUM 30.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-blue" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-full border border-muted-blue/35 bg-surface py-2.5 pr-4 pl-10 text-sm text-light-grey placeholder:text-soft-grey/60 focus:border-muted-blue focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 1 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition ${selectedCategory === cat
                  ? 'bg-brick-red text-light-grey shadow-sm'
                  : 'border border-muted-blue/30 bg-surface text-soft-grey hover:border-muted-blue hover:text-light-grey'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Projects Grid */}
        {loading ? (
          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <CardSkeleton key={n} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-muted-blue/35 bg-surface p-12 text-center">
            <p className="font-display text-2xl text-light-grey">No published projects found</p>
            <p className="mt-2 text-sm text-soft-grey">
              {projects.length === 0
                ? 'Published projects created in the Admin Dashboard will appear here automatically.'
                : 'Try adjusting your category filter or search query.'}
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, idx) => {
              const count = counters[project.id] || 0;
              const availability = getRegistrationAvailability(project, count);

              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-muted-blue/25 bg-card shadow-lg transition duration-300 hover:-translate-y-1 hover:border-brick-red/65 hover:shadow-2xl"
                >
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-light-grey/10 bg-surface p-2">
                    {project.coverImage ? (
                      <>
                        <img
                          src={cloudinaryOptimize(project.coverImage, 400)}
                          alt=""
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-xl"
                        />
                        <img
                          src={cloudinaryOptimize(project.coverImage, 900)}
                          alt={project.title}
                          loading="lazy"
                          className="relative z-10 h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                        />
                      </>
                    ) : (
                      <div className="bg-editorial-grid flex h-full w-full items-center justify-center p-6 text-center">
                        <span className="font-display text-3xl text-muted-blue">
                          {project.category || 'CONSORTIUM 30'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full border border-muted-blue/45 bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-blue">
                        {project.category}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          availability.tone === 'open'
                            ? 'border border-muted-blue/50 bg-surface text-light-grey'
                            : availability.tone === 'upcoming'
                              ? 'border border-muted-blue/40 bg-surface text-soft-grey'
                              : 'border border-brick-red/40 bg-surface text-soft-grey'
                        }`}
                      >
                        {availability.label}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl leading-snug font-semibold text-light-grey transition group-hover:text-muted-blue">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-soft-grey">
                      {project.shortDescription}
                    </p>

                    <div className="mt-5 space-y-2 border-t border-light-grey/10 pt-4 text-xs text-soft-grey">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-brick-red" />
                        <span>Event: {formatDate(project.eventDate)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-muted-blue" />
                        <span>Deadline: {formatDate(project.registrationDeadline)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-brick-red" />
                        <span className="truncate">{project.venue || 'TBA'}</span>
                      </div>
                      {project.maxParticipants > 0 && (
                        <div className="flex items-center gap-2">
                          <Users className="h-3.5 w-3.5 text-muted-blue" />
                          <span className="font-mono-num">
                            {count} / {project.maxParticipants} registered
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex items-center gap-3 pt-2">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="flex-1 rounded-full bg-muted-blue px-4 py-2.5 text-center text-xs font-semibold text-[#EAEAEA] transition hover:bg-muted-blue-hover"
                      >
                        View Details
                      </Link>
                      {availability.open ? (
                        <Link
                          to={`/projects/${project.slug}/register`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-brick-red px-4 py-2.5 text-xs font-semibold text-light-grey transition hover:bg-brick-red-hover"
                        >
                          Register Now
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <Link
                          to={`/projects/${project.slug}`}
                          className="inline-flex flex-1 items-center justify-center rounded-full border border-light-grey/20 bg-surface px-4 py-2.5 text-xs font-semibold text-soft-grey"
                        >
                          {availability.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

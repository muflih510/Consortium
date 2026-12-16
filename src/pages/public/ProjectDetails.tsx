import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  MapPin,
  Users,
} from 'lucide-react';
import type { Project } from '../../types';
import { getProjectCounter, getPublishedProjectBySlug } from '../../services/projects';
import { cloudinaryOptimize, formatDate, formatTime12h } from '../../utils/format';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicFooter } from '../../components/layout/PublicFooter';
import { PageLoader } from '../../components/common/LoadingSkeleton';
import { getRegistrationAvailability } from '../../components/public/ProjectsSection';

export function ProjectDetails() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const found = await getPublishedProjectBySlug(slug);
        if (!active) return;
        setProject(found);
        if (found) {
          const c = await getProjectCounter(found.id);
          if (active) setCount(c);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#35101D]">
        <PublicNavbar forceSolid />
        <div className="pt-24">
          <PageLoader label="Loading Project Details..." />
        </div>
        <PublicFooter />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-[#35101D] text-[#E9DFC9]">
        <PublicNavbar forceSolid />
        <main className="mx-auto max-w-3xl px-4 pt-36 pb-24 text-center">
          <span className="font-mono-num text-xs uppercase tracking-[0.25em] text-[#C6A15B]">
            Project Unavailable
          </span>
          <h1 className="mt-3 font-display text-5xl font-semibold text-[#D8C49A]">
            Project Not Found
          </h1>
          <p className="mt-4 text-sm text-[#E9DFC9]/75">
            This project may still be in draft mode or the link may have changed.
          </p>
          <Link
            to="/#projects"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-6 py-3 text-sm font-semibold text-[#211A1C]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Projects
          </Link>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const availability = getRegistrationAvailability(project, count);

  return (
    <div className="min-h-screen bg-[#211A1C] text-[#E9DFC9]">
      <PublicNavbar forceSolid />

      <main className="pt-20 pb-24">
        {/* Hero Banner */}
        <section className="border-b border-[#C6A15B]/20 bg-gradient-to-b from-[#541B2B] to-[#35101D] py-14 text-[#E9DFC9]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Link
              to="/#projects"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#D8C49A]/80 transition hover:text-[#C6A15B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Projects
            </Link>

            <div className="mt-6 grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-[#C6A15B]/45 bg-[#211A1C]/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                    {project.category}
                  </span>
                  <span
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                      availability.tone === 'open'
                        ? 'border border-[#C6A15B]/50 bg-[#211A1C]/80 text-[#D8C49A]'
                        : 'border border-[#92764B]/40 bg-[#211A1C]/60 text-[#E9DFC9]/70'
                    }`}
                  >
                    {availability.label}
                  </span>
                </div>

                <h1 className="mt-5 font-display text-4xl leading-tight font-semibold text-[#D8C49A] sm:text-6xl">
                  {project.title}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#E9DFC9]/80">
                  {project.shortDescription}
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  {availability.open ? (
                    <Link
                      to={`/projects/${project.slug}/register`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-7 py-3.5 text-sm font-semibold text-[#211A1C] shadow-lg transition hover:bg-[#D8C49A]"
                    >
                      Register for this Project
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/30 bg-[#211A1C]/60 px-6 py-3 text-sm font-medium text-[#D8C49A]/70">
                      {availability.label}
                    </span>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-[#C6A15B]/35 bg-[#211A1C] shadow-2xl">
                  {project.coverImage ? (
                    <img
                      src={cloudinaryOptimize(project.coverImage, 1000)}
                      alt={project.title}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  ) : (
                    <div className="bg-editorial-grid flex aspect-[16/10] items-center justify-center p-8 text-center">
                      <span className="font-display text-4xl text-[#C6A15B]/80">
                        {project.title}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Body Content */}
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-10 lg:col-span-8">
              <div className="rounded-2xl border border-[#C6A15B]/25 bg-[#35101D]/65 p-8 shadow-lg">
                <h2 className="font-display text-3xl font-semibold text-[#D8C49A]">
                  Overview & Program Details
                </h2>
                <div className="mt-5 whitespace-pre-line text-base leading-relaxed text-[#E9DFC9]/85">
                  {project.fullDescription || project.shortDescription}
                </div>
              </div>

              {project.instructions && (
                <div className="rounded-2xl border border-[#C6A15B]/35 bg-[#35101D]/65 p-8 shadow-lg">
                  <div className="flex items-center gap-2.5 text-[#C6A15B]">
                    <FileCheck2 className="h-5 w-5" />
                    <h2 className="font-display text-3xl font-semibold text-[#D8C49A]">
                      Guidelines & Instructions
                    </h2>
                  </div>
                  <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#E9DFC9]/80">
                    {project.instructions}
                  </div>
                </div>
              )}
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-2xl border border-[#C6A15B]/30 bg-gradient-to-b from-[#35101D] to-[#261219] p-6 shadow-lg">
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6A15B]">
                  Event Logistics
                </h3>
                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                    <div>
                      <dt className="text-xs text-[#D8C49A]/65">Event Date</dt>
                      <dd className="font-semibold text-[#E9DFC9]">
                        {formatDate(project.eventDate)}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                    <div>
                      <dt className="text-xs text-[#D8C49A]/65">Time</dt>
                      <dd className="font-semibold text-[#E9DFC9]">
                        {formatTime12h(project.startTime) || 'TBA'}
                        {project.endTime ? ` – ${formatTime12h(project.endTime)}` : ''}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                    <div>
                      <dt className="text-xs text-[#D8C49A]/65">Venue</dt>
                      <dd className="font-semibold text-[#E9DFC9]">{project.venue || 'TBA'}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                    <div>
                      <dt className="text-xs text-[#D8C49A]/65">Registration Deadline</dt>
                      <dd className="font-semibold text-[#E9DFC9]">
                        {formatDate(project.registrationDeadline)}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                    <div>
                      <dt className="text-xs text-[#D8C49A]/65">Capacity & Participation</dt>
                      <dd className="font-mono-num font-semibold text-[#E9DFC9]">
                        {project.maxParticipants > 0
                          ? `${count} / ${project.maxParticipants} registered`
                          : `${count} registered (Open capacity)`}
                      </dd>
                    </div>
                  </div>
                </dl>

                {availability.open && (
                  <Link
                    to={`/projects/${project.slug}/register`}
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#C6A15B] px-5 py-3 text-sm font-semibold text-[#211A1C] transition hover:bg-[#D8C49A]"
                  >
                    Proceed to Registration
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </aside>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

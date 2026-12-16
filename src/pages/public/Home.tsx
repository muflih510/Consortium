import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../../hooks/useSettings';
import type {
  Brochure,
  GalleryPhoto,
  LiveUpdate,
  Poster,
  Project,
  ScheduleItem,
  Sponsor,
} from '../../types';
import { getProjectCounters, getPublishedProjects } from '../../services/projects';
import {
  getPublishedBrochure,
  getPublishedGallery,
  getPublishedPosters,
  getPublishedSchedule,
  getPublishedSponsors,
  getPublishedUpdates,
} from '../../services/content';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicFooter } from '../../components/layout/PublicFooter';
import { ConfigNotice } from '../../components/common/ConfigNotice';
import { HeroSection } from '../../components/public/HeroSection';
import { AboutSection } from '../../components/public/AboutSection';
import { StatsSection } from '../../components/public/StatsSection';
import { ProjectsSection } from '../../components/public/ProjectsSection';
import { ScheduleSection } from '../../components/public/ScheduleSection';
import { UpdatesSection } from '../../components/public/UpdatesSection';
import { GallerySection } from '../../components/public/GallerySection';
import { PostersSection } from '../../components/public/PostersSection';
import { BrochureSection } from '../../components/public/BrochureSection';
import { SponsorsSection } from '../../components/public/SponsorsSection';

export function Home() {
  const { settings } = useSettings();
  const location = useLocation();
  const [projects, setProjects] = useState<Project[]>([]);
  const [counters, setCounters] = useState<Record<string, number>>({});
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [updates, setUpdates] = useState<LiveUpdate[]>([]);
  const [gallery, setGallery] = useState<GalleryPhoto[]>([]);
  const [posters, setPosters] = useState<Poster[]>([]);
  const [brochure, setBrochure] = useState<Brochure | null>(null);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [proj, cnt, sched, upd, gal, pos, bro, spo] = await Promise.all([
          getPublishedProjects().catch(() => []),
          getProjectCounters().catch(() => ({})),
          getPublishedSchedule().catch(() => []),
          getPublishedUpdates().catch(() => []),
          getPublishedGallery().catch(() => []),
          getPublishedPosters().catch(() => []),
          getPublishedBrochure().catch(() => null),
          getPublishedSponsors().catch(() => []),
        ]);
        if (!active) return;
        setProjects(proj);
        setCounters(cnt);
        setSchedule(sched);
        setUpdates(upd);
        setGallery(gal);
        setPosters(pos);
        setBrochure(bro);
        setSponsors(spo);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) {
        window.setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
    }
  }, [location.hash]);

  const totalRegistrations = useMemo(
    () => Object.values(counters).reduce((sum, n) => sum + (Number.isFinite(n) ? n : 0), 0),
    [counters]
  );

  const heroShowcaseImages = useMemo(() => {
    const items: Array<{ url: string; label?: string }> = [];
    gallery.forEach((g) => {
      if (g.imageUrl) items.push({ url: g.imageUrl, label: g.caption || g.category });
    });
    projects.forEach((p) => {
      if (p.coverImage && items.length < 5) {
        items.push({ url: p.coverImage, label: p.title });
      }
    });
    (settings.aboutImages || []).forEach((url, i) => {
      if (url && items.length < 5) {
        items.push({ url, label: `${settings.campaignName} · 0${i + 1}` });
      }
    });
    if (settings.heroImageUrl && items.length < 5) {
      items.push({ url: settings.heroImageUrl, label: settings.campaignName });
    }
    return items.slice(0, 5);
  }, [gallery, projects, settings.aboutImages, settings.heroImageUrl, settings.campaignName]);

  return (
    <div className="min-h-screen bg-[#35101D]">
      <PublicNavbar />

      <main>
        <HeroSection showcaseImages={heroShowcaseImages} />
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <ConfigNotice />
        </div>
        <AboutSection />
        <StatsSection
          totalProjects={projects.length}
          totalRegistrations={totalRegistrations}
          totalParticipants={totalRegistrations}
          totalEvents={schedule.length}
        />
        <ProjectsSection projects={projects} counters={counters} loading={loading} />
        <ScheduleSection schedule={schedule} projects={projects} loading={loading} />
        <UpdatesSection updates={updates} loading={loading} />
        <GallerySection photos={gallery} projects={projects} loading={loading} />
        <PostersSection posters={posters} loading={loading} />
        <BrochureSection brochure={brochure} loading={loading} />
        <SponsorsSection sponsors={sponsors} loading={loading} />
      </main>

      <PublicFooter />
    </div>
  );
}

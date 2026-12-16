import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { ConsortiumLogo } from '../common/ConsortiumLogo';

export function PublicFooter() {
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const goSection = (hash: string) => {
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      return;
    }
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#C6A15B]/25 bg-[#35101D] text-[#E9DFC9]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <ConsortiumLogo
              size="lg"
              logoUrl={settings.logoUrl}
              campaignName={settings.campaignName}
              organizationName={settings.organizationName}
            />
            <p className="mt-5 max-w-md font-display text-2xl font-medium text-[#D8C49A]">
              “{settings.tagline}”
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#E9DFC9]/75">
              {settings.secondaryTagline} — Celebrating three decades of scholarship, community,
              and purposeful leadership at {settings.organizationName}.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A15B]/35 text-[#D8C49A] transition hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#211A1C]"
                  aria-label="Instagram"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
              )}
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A15B]/35 text-[#D8C49A] transition hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#211A1C]"
                  aria-label="Facebook"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
              )}
              {settings.youtubeUrl && (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A15B]/35 text-[#D8C49A] transition hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#211A1C]"
                  aria-label="YouTube"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                    <path d="m10 15 5-3-5-3v6Z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6A15B]">
              Explore Campaign
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D8C49A]/80">
              {[
                ['About Campaign', '#about'],
                ['Projects & Programs', '#projects'],
                ['Event Schedule', '#schedule'],
                ['Live Updates', '#updates'],
                ['Photo Gallery', '#gallery'],
                ['Official Brochure', '#brochure'],
              ].map(([label, hash]) => (
                <li key={hash}>
                  <button
                    type="button"
                    onClick={() => goSection(hash)}
                    className="transition hover:text-[#C6A15B]"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6A15B]">
              Campaign Secretariat
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-[#D8C49A]/85">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#C6A15B]" />
                <a href={`mailto:${settings.contactEmail}`} className="hover:text-[#E9DFC9]">
                  {settings.contactEmail}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#C6A15B]" />
                <a href={`tel:${settings.contactPhone}`} className="hover:text-[#E9DFC9]">
                  {settings.contactPhone}
                </a>
              </li>
            </ul>

            <div className="mt-6 border-t border-[#C6A15B]/15 pt-5">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#D8C49A]/70 transition hover:text-[#C6A15B]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Campaign Admin Portal
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#C6A15B]/15 pt-8 text-xs text-[#D8C49A]/75 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.organizationName}. All rights reserved.
          </p>
          <p className="font-mono-num tracking-wider text-[#C6A15B]">
            {settings.campaignName} • EST. 1997 — 2027
          </p>
        </div>
      </div>
    </footer>
  );
}

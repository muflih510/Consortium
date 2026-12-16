import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { ConsortiumLogo } from '../common/ConsortiumLogo';

const NAV_ITEMS = [
  { label: 'Home', hash: '#home' },
  { label: 'About', hash: '#about' },
  { label: 'Projects', hash: '#projects' },
  { label: 'Schedule', hash: '#schedule' },
  { label: 'Live Updates', hash: '#updates' },
  { label: 'Gallery', hash: '#gallery' },
  { label: 'Brochure', hash: '#brochure' },
];

export function PublicNavbar({ forceSolid = false }: { forceSolid?: boolean }) {
  const { settings } = useSettings();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('#home');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = forceSolid || scrolled;

  const handleNavClick = (hash: string) => {
    setActiveHash(hash);
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      return;
    }
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solid
          ? 'border-b border-[#C6A15B]/25 bg-[#35101D]/95 py-3 shadow-xl backdrop-blur-md'
          : 'border-b border-[#C6A15B]/15 bg-[#35101D]/55 py-4 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => handleNavClick('#home')} className="focus:outline-none">
          <ConsortiumLogo
            size="sm"
            logoUrl={settings.logoUrl}
            campaignName={settings.campaignName}
            organizationName={settings.organizationName}
            showSubtext={false}
          />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === '/' && activeHash === item.hash;
            return (
              <button
                key={item.hash}
                type="button"
                onClick={() => handleNavClick(item.hash)}
                className={`relative px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'text-[#D8C49A]'
                    : 'text-[#E9DFC9]/85 hover:text-[#C6A15B]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute right-3.5 bottom-0.5 left-3.5 h-0.5 rounded-full bg-[#C6A15B]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleNavClick('#projects')}
            className="hidden items-center gap-1.5 rounded-full bg-[#C6A15B] px-5 py-2.5 text-sm font-semibold text-[#211A1C] shadow-sm transition hover:bg-[#D8C49A] sm:inline-flex"
          >
            Register Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A15B]/35 text-[#E9DFC9] transition hover:bg-[#541B2B]/60 lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[#C6A15B]/20 bg-[#35101D] lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.hash}
                  type="button"
                  onClick={() => handleNavClick(item.hash)}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#E9DFC9] transition hover:bg-[#541B2B] hover:text-[#C6A15B]"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNavClick('#projects')}
                className="mt-2 flex items-center justify-center rounded-full bg-[#C6A15B] px-4 py-3 text-sm font-semibold text-[#211A1C]"
              >
                Register Now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

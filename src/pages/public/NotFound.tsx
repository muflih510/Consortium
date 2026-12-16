import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicFooter } from '../../components/layout/PublicFooter';

export function NotFound() {
  return (
    <div className="min-h-screen bg-[#35101D] text-[#E9DFC9]">
      <PublicNavbar forceSolid />
      <main className="mx-auto flex min-h-[78vh] max-w-3xl flex-col items-center justify-center px-6 pt-24 text-center">
        <span className="font-mono-num text-xs uppercase tracking-[0.28em] text-[#C6A15B]">
          Error 404
        </span>
        <h1 className="mt-4 font-display text-6xl font-semibold text-[#D8C49A] sm:text-8xl">
          Page Not Found
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#E9DFC9]/75">
          The CONSORTIUM 30 page you are looking for could not be located or has moved.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-7 py-3 text-sm font-semibold text-[#211A1C] transition hover:bg-[#D8C49A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Campaign Home
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}

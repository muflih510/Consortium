import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicFooter } from '../../components/layout/PublicFooter';

export function NotFound() {
  return (
    <div className="min-h-screen bg-canvas text-light-grey">
      <PublicNavbar forceSolid />
      <main className="mx-auto flex min-h-[78vh] max-w-3xl flex-col items-center justify-center px-6 pt-24 text-center">
        <span className="font-mono-num text-xs uppercase tracking-[0.28em] text-brick-red">
          Error 404
        </span>
        <h1 className="mt-4 font-display text-6xl font-semibold text-light-grey sm:text-8xl">
          Page Not Found
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-soft-grey">
          The CONSORTIUM 30 page you are looking for could not be located or has moved.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-brick-red px-7 py-3 text-sm font-semibold text-light-grey transition hover:bg-brick-red-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Campaign Home
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}

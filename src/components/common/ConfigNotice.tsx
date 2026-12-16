import { DatabaseZap } from 'lucide-react';
import { isFirebaseConfigured } from '../../services/firebase';

export function ConfigNotice({ compact = false }: { compact?: boolean }) {
  if (isFirebaseConfigured) return null;

  return (
    <div
      className={`rounded-xl border border-brick-red/45 bg-card text-light-grey ${
        compact ? 'px-4 py-3 text-xs' : 'p-5 text-sm'
      }`}
    >
      <div className="flex items-start gap-3">
        <DatabaseZap className="mt-0.5 h-5 w-5 shrink-0 text-brick-red" />
        <div>
          <p className="font-semibold text-light-grey">
            Firebase & Cloudinary Environment Variables Not Configured
          </p>
          <p className="mt-1 leading-relaxed text-soft-grey">
            Add <code className="text-light-grey">VITE_FIREBASE_*</code> and{' '}
            <code className="text-light-grey">VITE_CLOUDINARY_*</code> keys in{' '}
            <code className="text-light-grey">.env</code> (or Vercel Environment Variables) to
            connect live Firestore data, Admin Auth, and Cloudinary uploads.
          </p>
        </div>
      </div>
    </div>
  );
}

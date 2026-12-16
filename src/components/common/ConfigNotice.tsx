import { DatabaseZap } from 'lucide-react';
import { isFirebaseConfigured } from '../../services/firebase';

export function ConfigNotice({ compact = false }: { compact?: boolean }) {
  if (isFirebaseConfigured) return null;

  return (
    <div
      className={`rounded-xl border border-[#C6A15B]/45 bg-[#211A1C] text-[#E9DFC9] ${
        compact ? 'px-4 py-3 text-xs' : 'p-5 text-sm'
      }`}
    >
      <div className="flex items-start gap-3">
        <DatabaseZap className="mt-0.5 h-5 w-5 shrink-0 text-[#C6A15B]" />
        <div>
          <p className="font-semibold text-[#C6A15B]">
            Firebase & Cloudinary Environment Variables Not Configured
          </p>
          <p className="mt-1 leading-relaxed text-[#D8C49A]/80">
            Add <code className="text-[#E9DFC9]">VITE_FIREBASE_*</code> and{' '}
            <code className="text-[#E9DFC9]">VITE_CLOUDINARY_*</code> keys in{' '}
            <code className="text-[#E9DFC9]">.env</code> (see{' '}
            <code className="text-[#E9DFC9]">.env.example</code> and{' '}
            <code className="text-[#E9DFC9]">README.md</code>) to connect live Firestore data, Admin
            Auth, and Cloudinary uploads.
          </p>
        </div>
      </div>
    </div>
  );
}

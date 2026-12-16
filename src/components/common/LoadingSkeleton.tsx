export function CardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-[#C6A15B]/20 bg-[#211A1C] p-5">
      <div className="h-48 w-full rounded-xl bg-[#541B2B]/50" />
      <div className="mt-4 h-4 w-24 rounded bg-[#C6A15B]/25" />
      <div className="mt-3 h-6 w-3/4 rounded bg-[#D8C49A]/20" />
      <div className="mt-2 h-4 w-full rounded bg-[#E9DFC9]/10" />
      <div className="mt-1.5 h-4 w-2/3 rounded bg-[#E9DFC9]/10" />
    </div>
  );
}

export function PageLoader({ label = 'Loading CONSORTIUM 30...' }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C6A15B]/25 border-t-[#C6A15B]" />
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D8C49A]/80">{label}</p>
    </div>
  );
}

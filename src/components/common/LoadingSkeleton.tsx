export function CardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-muted-blue/20 bg-card p-5">
      <div className="h-48 w-full rounded-xl bg-surface" />
      <div className="mt-4 h-4 w-24 rounded bg-muted-blue/25" />
      <div className="mt-3 h-6 w-3/4 rounded bg-light-grey/20" />
      <div className="mt-2 h-4 w-full rounded bg-light-grey/10" />
      <div className="mt-1.5 h-4 w-2/3 rounded bg-light-grey/10" />
    </div>
  );
}

export function PageLoader({ label = 'Loading CONSORTIUM 30...' }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-muted-blue/25 border-t-brick-red" />
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-soft-grey">{label}</p>
    </div>
  );
}

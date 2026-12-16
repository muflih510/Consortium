interface ConsortiumLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  logoUrl?: string;
  campaignName?: string;
  organizationName?: string;
  showSubtext?: boolean;
}

export function ConsortiumLogo({
  size = 'md',
  logoUrl,
  campaignName = 'CONSORTIUM 30',
  organizationName = 'Consortium',
  showSubtext = true,
}: ConsortiumLogoProps) {
  const iconBox =
    size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const typoHeight =
    size === 'sm' ? 'h-4' : size === 'lg' ? 'h-6' : 'h-5';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconBox} flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C6A15B]/60 bg-[#E9DFC9]/95 p-1 shadow-sm`}
      >
        <img
          src={logoUrl || '/consortium-logo.png'}
          alt={campaignName}
          className="h-full w-full object-contain"
        />
      </div>

      <div className="leading-none">
        <div className="flex items-center gap-2">
          <img
            src="/consortium-typo.png"
            alt={campaignName}
            className={`${typoHeight} w-auto object-contain drop-shadow-sm`}
          />
          <span className="font-mono-num rounded border border-[#C6A15B]/45 bg-[#211A1C]/70 px-1.5 py-0.5 text-[10px] font-bold text-[#C6A15B]">
            30
          </span>
        </div>
        {showSubtext && (
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#D8C49A]/75">
            {organizationName}
          </p>
        )}
      </div>
    </div>
  );
}

import { ExternalLink } from 'lucide-react';
import type { Sponsor } from '../../types';
import { cloudinaryOptimize } from '../../utils/format';

interface SponsorsSectionProps {
  sponsors: Sponsor[];
  loading: boolean;
}

export function SponsorsSection({ sponsors, loading }: SponsorsSectionProps) {
  if (!loading && sponsors.length === 0) {
    return null;
  }

  return (
    <section
      id="sponsors"
      className="border-t border-muted-blue/20 bg-canvas py-20 text-light-grey"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-blue">
            Institutional & Community Support
          </span>
          <h2 className="mt-3 font-display text-4xl font-semibold text-light-grey sm:text-5xl">
            Sponsors & Partners
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {sponsors.map((sponsor) => {
            const cardInner = (
              <div className="group flex h-full flex-col items-center justify-between rounded-2xl border border-muted-blue/25 bg-card p-6 text-center transition hover:border-brick-red hover:shadow-xl">
                <span className="rounded-full border border-muted-blue/35 bg-surface px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-muted-blue">
                  {sponsor.category || 'Partner'}
                </span>
                <div className="my-5 flex h-20 w-full items-center justify-center rounded-xl bg-surface px-3">
                  {sponsor.logoUrl ? (
                    <img
                      src={cloudinaryOptimize(sponsor.logoUrl, 400)}
                      alt={sponsor.name}
                      loading="lazy"
                      className="max-h-14 max-w-[160px] object-contain transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="font-display text-2xl font-semibold text-light-grey">
                      {sponsor.name}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-light-grey">
                  <span>{sponsor.name}</span>
                  {sponsor.websiteUrl && (
                    <ExternalLink className="h-3.5 w-3.5 text-muted-blue" />
                  )}
                </div>
              </div>
            );

            return sponsor.websiteUrl ? (
              <a
                key={sponsor.id}
                href={sponsor.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                {cardInner}
              </a>
            ) : (
              <div key={sponsor.id}>{cardInner}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { Download, ExternalLink, FileText } from 'lucide-react';
import type { Brochure } from '../../types';
import { useSettings } from '../../hooks/useSettings';

interface BrochureSectionProps {
  brochure: Brochure | null;
  loading: boolean;
}

export function BrochureSection({ brochure, loading }: BrochureSectionProps) {
  const { settings } = useSettings();

  return (
    <section id="brochure" className="bg-surface py-20 text-light-grey">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-muted-blue/35 bg-card p-8 shadow-2xl sm:p-12 lg:p-16">
          <div className="bg-editorial-grid pointer-events-none absolute inset-0 opacity-45" />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-muted-blue">
                <FileText className="h-4 w-4 text-brick-red" />
                Official Publication
              </span>
              <h2 className="mt-3 font-display text-4xl font-semibold text-light-grey sm:text-5xl">
                {brochure?.title || `${settings.campaignName} Official Brochure`}
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-soft-grey sm:text-base">
                {brochure?.description ||
                  `Download the complete ${settings.campaignName} prospectus featuring program tracks, competition guidelines, keynote themes, and anniversary conference details.`}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 lg:col-span-4 lg:items-end">
              {loading ? (
                <div className="h-12 w-52 animate-pulse rounded-full bg-surface" />
              ) : brochure?.fileUrl ? (
                <div className="flex flex-wrap gap-3">
                  <a
                    href={brochure.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    download={brochure.fileName || 'CONSORTIUM-30-Brochure.pdf'}
                    className="inline-flex items-center gap-2.5 rounded-full bg-brick-red px-7 py-3.5 text-sm font-semibold text-light-grey shadow-lg transition hover:bg-brick-red-hover"
                  >
                    <Download className="h-4 w-4" />
                    Download Brochure
                  </a>
                  <a
                    href={brochure.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-muted-blue px-5 py-3.5 text-sm font-semibold text-[#EAEAEA] transition hover:bg-muted-blue-hover"
                  >
                    Open PDF
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : (
                <div className="rounded-xl border border-muted-blue/30 bg-surface px-5 py-3.5 text-xs text-soft-grey">
                  Campaign brochure PDF will be available for download shortly.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

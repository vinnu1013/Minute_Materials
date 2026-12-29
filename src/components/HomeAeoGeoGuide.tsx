import React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { CompanyPageId } from './CompanyPages';
import { TIER_1_LOCATIONS, TIER_2_LOCATIONS } from '../data/locations';
import { CANONICAL_NAP } from '../data/seoContent';
import { ScrollReveal } from './ScrollReveal';
import { CountUpNumber } from './CountUpNumber';

interface HomeAeoGeoGuideProps {
  onNavigatePage: (page: CompanyPageId) => void;
  onNavigateZone?: (slug: string) => void;
  onNavigateLocation?: (slug: string) => void;
  onSelectCategory?: (category: string) => void;
}

export const HomeAeoGeoGuide: React.FC<HomeAeoGeoGuideProps> = ({
  onNavigatePage,
  onNavigateZone,
  onNavigateLocation,
}) => {
  const handlePageLink = (e: React.MouseEvent<HTMLAnchorElement>, page: CompanyPageId) => {
    e.preventDefault();
    onNavigatePage(page);
  };

  return (
    <section
      aria-label="Hyderabad Plumbing and Electrical Supply Overview"
      className="bg-slate-50/60 border-t border-slate-200/80 py-10 sm:py-12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        {/* Editorial Definition & Dispatch Summary Band */}
        <ScrollReveal className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-8 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
              <span className="font-bold text-amber-700">Hyderabad Trade &amp; Homeowner Guide</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>
                Updated <time dateTime="2026-12-19">December 19, 2026</time>
              </span>
            </div>

            <h2
              id="buying-guide"
              className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight [text-wrap:balance]"
            >
              What is Minute Materials and How Fast is Express Delivery?
            </h2>

            <p id="buying-guide-answer" className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-3xl">
              Minute Materials is an express plumbing, electrical, and hardware supply store in
              Hyderabad. Operating from {CANONICAL_NAP.fullAddress}, our riders deliver Ashirvad CPVC
              pipes, Sudhakar UPVC fittings, Polycab FRLS wires, Anchor modular switches, Cera
              sanitaryware, and trade tools in 15 to 30 minutes across LB Nagar, Vanasthalipuram,
              Hastinapuram, Nagole, Kothapet, and Uppal.
            </p>

            {/* Crawlable Hyperlocal Location Links — Tier 1 Express & Tier 2 Bulk */}
            <div className="space-y-2 pt-1 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700 mr-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  15–30 Min Express:
                </span>
                {TIER_1_LOCATIONS.map((loc) => (
                  <a
                    key={loc.slug}
                    href={`/locations/${loc.slug}`}
                    onClick={(e) => {
                      if (onNavigateLocation) {
                        e.preventDefault();
                        onNavigateLocation(loc.slug);
                      }
                    }}
                    className="px-2 py-0.5 rounded-md bg-[#F2F9F5] hover:bg-amber-50 border border-[#CFE4D7] hover:border-amber-300 text-slate-800 hover:text-amber-800 font-semibold transition-colors"
                  >
                    {loc.name}
                  </a>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-bold text-amber-800 mr-1">
                  Same-Day Bulk (All Hyd):
                </span>
                {TIER_2_LOCATIONS.map((loc) => (
                  <a
                    key={loc.slug}
                    href={`/locations/${loc.slug}`}
                    onClick={(e) => {
                      if (onNavigateLocation) {
                        e.preventDefault();
                        onNavigateLocation(loc.slug);
                      }
                    }}
                    className="px-2 py-0.5 rounded-md bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 text-slate-700 hover:text-amber-800 font-medium transition-colors"
                  >
                    {loc.name}
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-slate-100 text-xs font-semibold text-slate-600">
              <a
                href="/categories"
                onClick={(e) => handlePageLink(e, 'categories')}
                className="text-slate-900 hover:text-amber-700 inline-flex items-center gap-1 transition-colors"
              >
                <span>Browse All Categories</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
              </a>
              <a
                href="/blog"
                onClick={(e) => handlePageLink(e, 'blog')}
                className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors"
              >
                Pipe &amp; Wire Sizing Guides
              </a>
              <a
                href="/faqs"
                onClick={(e) => handlePageLink(e, 'faqs')}
                className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors"
              >
                Delivery &amp; Sizing FAQs
              </a>
              <a
                href="/about"
                onClick={(e) => handlePageLink(e, 'about')}
                className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors"
              >
                About Our LB Nagar Hub
              </a>
              <a
                href="/contact"
                onClick={(e) => handlePageLink(e, 'contact')}
                className="hover:text-slate-950 hover:underline underline-offset-4 transition-colors"
              >
                Contractor Bulk Quotes
              </a>
            </div>
          </div>

          {/* Right Key Dispatch Metrics Ledger */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200/80 pt-5 lg:pt-0 lg:pl-8 grid grid-cols-3 lg:grid-cols-1 gap-4 lg:gap-0 lg:divide-y lg:divide-slate-100">
            <div className="lg:pb-3.5">
              <div className="font-mono tabular-nums text-lg sm:text-xl font-black text-slate-900">
                <CountUpNumber end={15} start={5} durationMs={650} />–<CountUpNumber end={30} start={15} durationMs={850} suffix=" min" />
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                Site-gate dispatch across LB Nagar
              </div>
            </div>
            <div className="lg:py-3.5">
              <div className="font-mono tabular-nums text-base sm:text-lg font-black text-slate-900">
                {CANONICAL_NAP.hoursDisplay}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                Daily store &amp; rider hours (7 days)
              </div>
            </div>
            <div className="lg:pt-3.5">
              <div className="text-base sm:text-xl font-black text-emerald-700 leading-tight">
                Free Delivery
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                Order along with technician
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

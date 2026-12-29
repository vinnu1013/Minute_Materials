import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  ChevronDown,
  Clock,
  Droplets,
  Hammer,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  TIER_1_LOCATIONS,
  TIER_2_LOCATIONS,
  getLocationBySlug,
  type HyderabadLocation,
} from '../data/locations';
import { SEO_LANDING_PAGES, type SeoLandingSlug } from '../data/seoLandingPages';
import { CANONICAL_NAP } from '../data/seoContent';

interface LocationPageProps {
  location: HyderabadLocation;
  onNavigateHome: () => void;
  onNavigateLocation: (slug: string) => void;
  onNavigateLandingPage: (slug: SeoLandingSlug) => void;
  onSelectCatalogCategory: (category: string) => void;
  onOpenSlipModal: () => void;
}

function getServiceIcon(slug: SeoLandingSlug) {
  switch (slug) {
    case 'plumbing-materials-lb-nagar':
      return <Droplets className="w-4 h-4 text-[#284B82]" aria-hidden="true" />;
    case 'electrical-materials-lb-nagar':
      return <Zap className="w-4 h-4 text-[#1F6340]" aria-hidden="true" />;
    case 'hardware-supplies-lb-nagar':
      return <Hammer className="w-4 h-4 text-slate-700" aria-hidden="true" />;
    case 'plumbers-electricians-lb-nagar':
      return <Wrench className="w-4 h-4 text-[#9A5B13]" aria-hidden="true" />;
    case 'bulk-orders-hyderabad':
      return <Building2 className="w-4 h-4 text-[#B44E18]" aria-hidden="true" />;
  }
}

export function buildLocationFaqs(location: HyderabadLocation) {
  const isExpress = location.tier === 1;
  return [
    {
      question: `How fast does Minute Materials deliver to ${location.name}, Hyderabad?`,
      answer: isExpress
        ? `${location.name} falls in our Tier 1 Express Delivery Zone (${location.distanceFromHub} from Chinthalkunta Check Post / LB Nagar). Compact plumbing fittings, wires, switches, and hardware arrive in ${location.etaWindow}; 10ft/3m pipe bundles dispatch via goods auto or mini-truck.`
        : `${location.name} falls in our Tier 2 Same-Day Bulk Supply Zone across Hyderabad. We deliver bulk contractor, builder, and apartment orders of pipes, wires, switches, and hardware via scheduled mini-truck straight to your site.`,
    },
    {
      question: `Can I send a handwritten slip or material list on WhatsApp from ${location.name}?`,
      answer: `Yes. Ordering requires zero login—call ${CANONICAL_NAP.phoneDisplay} or WhatsApp a typed list or photo of your handwritten slip. Our counter verifies sizes (Ashirvad, Sudhakar, Polycab, Anchor Penta) and replies with itemized pricing.`,
    },
    {
      question: `What are your delivery hours and payment options for ${location.name}?`,
      answer: `Our Chinthalkunta / LB Nagar dispatch hub operates daily from ${CANONICAL_NAP.hoursDisplay} IST. Standard express orders require ₹0 online advance—inspect every item at your gate and pay with UPI or Cash on delivery. GST billing is available for bulk orders.`,
    },
  ];
}

export const LocationPage: React.FC<LocationPageProps> = ({
  location,
  onNavigateHome,
  onNavigateLocation,
  onNavigateLandingPage,
  onSelectCatalogCategory,
  onOpenSlipModal,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const isExpress = location.tier === 1;

  const whatsappUrl = `${CANONICAL_NAP.whatsappUrl}?text=${encodeURIComponent(
    isExpress
      ? `Hi Minute Materials, I need express delivery in ${location.name}, Hyderabad. Here is my material list:`
      : `Hi Minute Materials, I need a bulk supply quote for delivery in ${location.name}, Hyderabad. Project / material list:`
  )}`;

  const nearbyLocations = location.nearbySlugs
    .map((s) => getLocationBySlug(s))
    .filter((l): l is HyderabadLocation => Boolean(l));

  const otherTierHighlights = (isExpress ? TIER_1_LOCATIONS : TIER_2_LOCATIONS)
    .filter((l) => l.slug !== location.slug && !location.nearbySlugs.includes(l.slug))
    .slice(0, 8);

  const faqs = buildLocationFaqs(location);

  return (
    <article className="min-h-[70vh] border-b border-slate-200/80">
      {/* Breadcrumb Bar */}
      <div className="bg-white/90 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="inline-flex items-center gap-1.5 font-bold text-slate-700 hover:text-amber-700 transition"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Home
            </a>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="text-slate-500">Hyderabad Locations</span>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="font-bold text-slate-900">{location.name}</span>
          </nav>

          <span
            className={`text-xs font-bold inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border ${
              isExpress
                ? 'bg-[#EAF5EE] text-[#1D5337] border-[#9ACBAE]'
                : 'bg-[#FDF4E3] text-[#8C5010] border-[#DFC088]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${isExpress ? 'bg-emerald-600' : 'bg-amber-600'}`}
              aria-hidden="true"
            />
            {isExpress ? `Tier 1 · Express ${location.etaWindow}` : 'Tier 2 · Same-Day Bulk Supply'}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-8 sm:space-y-10">
        {/* Hero */}
        <section
          className={`rounded-2xl border p-5 sm:p-9 shadow-xs space-y-6 ${
            isExpress
              ? 'bg-gradient-to-br from-[#F0F9F4] via-white to-[#F5F8FC] border-[#BBDAC9]'
              : 'bg-gradient-to-br from-[#FDF8EE] via-white to-[#F5F8FC] border-[#E7CFA5]'
          }`}
        >
          <div className="space-y-3 max-w-4xl">
            <p
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-extrabold uppercase tracking-wider ${
                isExpress
                  ? 'bg-[#D7EEE1] text-[#1D5337] border-[#90C2A6]'
                  : 'bg-[#F4E3C1] text-[#7A4710] border-[#D4B072]'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {isExpress
                ? '15–30 Min Express Delivery Zone (LB Nagar 5 km)'
                : 'Same-Day Bulk Supply Zone (Hyderabad-Wide)'}
            </p>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight [text-wrap:balance]">
              Plumbing, Electrical &amp; Hardware Materials in {location.name}, Hyderabad
            </h1>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-3xl">
              {location.localOverview} {location.dispatchNote}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5 border-t border-slate-200/80">
            <div>
              <div className="text-base sm:text-xl font-black text-slate-900 tabular-nums">
                {location.etaWindow}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                {isExpress ? 'Typical Arrival Window' : 'Scheduled Vehicle Delivery'}
              </div>
            </div>
            <div>
              <div className="text-base sm:text-xl font-black text-slate-900 tabular-nums">
                {location.distanceFromHub}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                From Chinthalkunta Hub
              </div>
            </div>
            <div>
              <div className="text-base sm:text-xl font-black text-slate-900 tabular-nums">
                {CANONICAL_NAP.hoursDisplay}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                7-Day Dispatch Hours
              </div>
            </div>
            <div>
              <div className="text-base sm:text-xl font-black text-emerald-700">
                {isExpress ? '₹0 Advance' : 'Trade Bulk Rates'}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                {isExpress ? 'UPI / Cash at Gate' : 'GST Billing & BOQ Quotes'}
              </div>
            </div>
          </div>

          {/* Frictionless No-Login CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 sm:px-5 py-2.5 bg-[#1F8A4C] hover:bg-[#19723E] text-white font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-2 shadow-xs"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isExpress ? 'Order on WhatsApp' : 'WhatsApp Bulk Quote'}
            </a>
            <a
              href={`tel:${CANONICAL_NAP.phoneE164}`}
              className="px-4 sm:px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-2 shadow-xs"
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              Call {CANONICAL_NAP.phoneDisplay}
            </a>
            <button
              type="button"
              onClick={onOpenSlipModal}
              className="px-4 py-2.5 bg-white hover:bg-amber-50 text-slate-900 border border-slate-300 font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-2 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              Text List / Photo Slip
            </button>
            <a
              href="/#product-catalog"
              onClick={(e) => {
                e.preventDefault();
                onSelectCatalogCategory('all');
              }}
              className="px-4 py-2.5 bg-white/80 hover:bg-white text-slate-800 border border-slate-300 font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-1.5"
            >
              Browse Live Catalog <ArrowRight className="w-4 h-4 text-amber-700" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Direct Links to All 5 Category & Service Landing Pages */}
        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            Shop by Category &amp; Service in {location.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {SEO_LANDING_PAGES.map((lp) => (
              <a
                key={lp.slug}
                href={lp.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateLandingPage(lp.slug);
                }}
                className="p-4 rounded-xl bg-white hover:bg-amber-50/60 border border-slate-200/90 hover:border-amber-300 transition flex flex-col justify-between gap-2 shadow-2xs"
              >
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                    {getServiceIcon(lp.slug)}
                  </span>
                  <span className="text-xs font-extrabold text-slate-900 leading-snug">
                    {lp.cardTitle}
                  </span>
                </div>
                <span className="text-[11px] text-slate-600 leading-snug">{lp.cardSubtitle}</span>
              </a>
            ))}
          </div>
        </section>

        {/* Local Coverage, Landmarks & Dispatch Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 space-y-4 shadow-2xs">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              Dispatch Route &amp; Popular Orders in {location.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong className="text-slate-900">Corridor:</strong> {location.corridor} ·{' '}
              <strong className="text-slate-900">PIN Codes:</strong>{' '}
              <span className="font-mono font-semibold">{location.pincodes.join(', ')}</span>
            </p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Most Ordered:</strong> {location.popularFocus}
            </p>
            <div className="pt-3 border-t border-slate-100 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
              <Truck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-slate-900">Vehicle Dispatch:</strong>{' '}
                {isExpress
                  ? 'Compact fittings, wires, switches, and tools ship via fast two-wheeler; 10ft/3m Ashirvad and Sudhakar pipe bundles arrive by goods auto or mini-truck.'
                  : 'Consolidated carton orders, modular switch lots, and 10ft/3m pipe stacks dispatch via scheduled mini-truck directly from our Chinthalkunta Check Post / LB Nagar warehouse.'}
              </span>
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 space-y-4 shadow-2xs">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              Landmarks Covered in {location.name}
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              {location.landmarks.map((lm) => (
                <li key={lm} className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{lm}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <p className="flex items-start gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Hub Hours: {CANONICAL_NAP.hoursDisplay} Daily</span>
              </p>
              <p className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Origin Hub: {CANONICAL_NAP.fullAddress}</span>
              </p>
            </div>
          </section>
        </div>

        {/* Location FAQs */}
        <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 space-y-4 shadow-2xs">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            Delivery &amp; Ordering FAQs for {location.name}
          </h2>
          <div className="divide-y divide-slate-200/80">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="py-3.5 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left font-bold text-sm text-slate-900 hover:text-amber-700 transition cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed pr-6">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Nearby Areas Cross-Links */}
        <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 space-y-4 shadow-2xs">
          <h2 className="text-lg font-black text-slate-900 tracking-tight">
            Nearby Areas We Serve in Hyderabad
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {nearbyLocations.map((near) => (
              <a
                key={near.slug}
                href={`/locations/${near.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateLocation(near.slug);
                }}
                className="p-3 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 transition flex flex-col gap-0.5"
              >
                <span className="font-bold text-xs sm:text-sm text-slate-900">{near.name}</span>
                <span
                  className={`text-[11px] font-semibold ${
                    near.tier === 1 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {near.etaWindow}
                </span>
              </a>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
            {otherTierHighlights.map((other) => (
              <a
                key={other.slug}
                href={`/locations/${other.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateLocation(other.slug);
                }}
                className="px-2.5 py-1 rounded-md bg-slate-50 hover:bg-amber-50 border border-slate-200 text-[11px] font-semibold text-slate-700 hover:text-amber-800 transition"
              >
                {other.name}
              </a>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
};

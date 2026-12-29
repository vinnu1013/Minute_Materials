import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Hammer,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  Wrench,
  Zap,
  Droplets,
} from 'lucide-react';
import {
  EXPRESS_FIVE_KM_AREAS,
  SEO_LANDING_PAGES,
  type SeoLandingPageData,
  type SeoLandingSlug,
} from '../data/seoLandingPages';
import { CANONICAL_NAP } from '../data/seoContent';
import { ScrollReveal } from './ScrollReveal';

interface SeoLandingPageProps {
  page: SeoLandingPageData;
  onNavigateHome: () => void;
  onNavigateLandingPage: (slug: SeoLandingSlug) => void;
  onSelectCatalogCategory: (category: string) => void;
  onOpenSlipModal: () => void;
  onOpenTechnicianModal: () => void;
}

const ACCENT_STYLES: Record<
  SeoLandingPageData['cardAccent'],
  {
    heroBg: string;
    heroBorder: string;
    badge: string;
    iconBg: string;
    iconText: string;
    cardHover: string;
  }
> = {
  blue: {
    heroBg: 'from-[#F1F5FB] via-white to-[#EAF1FA]',
    heroBorder: 'border-[#C5D3E6]',
    badge: 'bg-[#DCE7F7] text-[#28426B] border-[#9EB3D1]',
    iconBg: 'bg-[#DCE7F7]',
    iconText: 'text-[#284B82]',
    cardHover: 'hover:border-[#94A9C9] hover:bg-[#F5F8FC]',
  },
  emerald: {
    heroBg: 'from-[#F0F9F4] via-white to-[#E6F4EC]',
    heroBorder: 'border-[#BBDAC9]',
    badge: 'bg-[#D7EEE1] text-[#1D5337] border-[#90C2A6]',
    iconBg: 'bg-[#D7EEE1]',
    iconText: 'text-[#1F6340]',
    cardHover: 'hover:border-[#86BA9E] hover:bg-[#F2F9F5]',
  },
  slate: {
    heroBg: 'from-slate-100/90 via-white to-slate-50',
    heroBorder: 'border-slate-300/80',
    badge: 'bg-slate-200/80 text-slate-800 border-slate-300',
    iconBg: 'bg-slate-100',
    iconText: 'text-slate-700',
    cardHover: 'hover:border-slate-400 hover:bg-slate-50',
  },
  amber: {
    heroBg: 'from-[#FDF8EE] via-white to-[#F7EBD3]/75',
    heroBorder: 'border-[#E7CFA5]',
    badge: 'bg-[#F4E3C1] text-[#7A4710] border-[#D4B072]',
    iconBg: 'bg-[#F4E3C1]',
    iconText: 'text-[#9A5B13]',
    cardHover: 'hover:border-[#D4B072] hover:bg-[#FDF8EE]',
  },
  orange: {
    heroBg: 'from-[#FEF5EC] via-white to-[#FCEAD8]/75',
    heroBorder: 'border-[#EBC8A4]',
    badge: 'bg-[#FCE7D2] text-[#8A3B12] border-[#DFA874]',
    iconBg: 'bg-[#FCE7D2]',
    iconText: 'text-[#B44E18]',
    cardHover: 'hover:border-[#DFA874] hover:bg-[#FEF6EE]',
  },
};

function getLandingIcon(slug: SeoLandingSlug, className = 'w-5 h-5') {
  switch (slug) {
    case 'plumbing-materials-lb-nagar':
      return <Droplets className={className} aria-hidden="true" />;
    case 'electrical-materials-lb-nagar':
      return <Zap className={className} aria-hidden="true" />;
    case 'hardware-supplies-lb-nagar':
      return <Hammer className={className} aria-hidden="true" />;
    case 'plumbers-electricians-lb-nagar':
      return <Wrench className={className} aria-hidden="true" />;
    case 'bulk-orders-hyderabad':
      return <Building2 className={className} aria-hidden="true" />;
  }
}

export const SeoLandingPage: React.FC<SeoLandingPageProps> = ({
  page,
  onNavigateHome,
  onNavigateLandingPage,
  onSelectCatalogCategory,
  onOpenSlipModal,
  onOpenTechnicianModal,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const accent = ACCENT_STYLES[page.cardAccent];

  const whatsappUrl = `${CANONICAL_NAP.whatsappUrl}?text=${encodeURIComponent(page.whatsappPrefill)}`;
  const otherPages = SEO_LANDING_PAGES.filter((p) => p.slug !== page.slug);
  const isTechnicianPage = page.slug === 'plumbers-electricians-lb-nagar';
  const isBulkPage = page.slug === 'bulk-orders-hyderabad';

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
            <span className="font-bold text-slate-900 truncate max-w-[230px] sm:max-w-none">
              {page.navLabel}
            </span>
          </nav>

          <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
            {isBulkPage ? 'All Hyderabad Bulk Dispatch' : '15–30 Min Express · LB Nagar 5 km'}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-11 space-y-9 sm:space-y-11">
        {/* Hero Section with Single Unique H1 & Frictionless CTAs */}
        <section
          className={`bg-gradient-to-br ${accent.heroBg} border ${accent.heroBorder} rounded-2xl p-5 sm:p-9 lg:p-10 shadow-xs space-y-6`}
        >
          <div className="space-y-3 max-w-4xl">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] sm:text-xs font-extrabold uppercase tracking-wider ${accent.badge}`}
            >
              {getLandingIcon(page.slug, 'w-3.5 h-3.5')}
              <span>{page.badge}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight [text-wrap:balance]">
              {page.h1}
            </h1>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-3xl">
              {page.heroIntro}
            </p>
          </div>

          {/* Operational Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-5 border-t border-slate-200/80">
            {page.metrics.map((metric) => (
              <div key={metric.label}>
                <div
                  className={`text-base sm:text-xl font-black tracking-tight tabular-nums ${
                    metric.highlight === 'emerald'
                      ? 'text-emerald-700'
                      : metric.highlight === 'amber'
                      ? 'text-amber-700'
                      : 'text-slate-900'
                  }`}
                >
                  {metric.value}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-600 mt-0.5">{metric.label}</div>
              </div>
            ))}
          </div>

          {/* No-Login Mobile-First CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 sm:px-5 py-2.5 bg-[#1F8A4C] hover:bg-[#19723E] text-white font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-2 shadow-xs"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isBulkPage ? 'WhatsApp BOQ / Quote' : 'Order on WhatsApp'}
            </a>

            <a
              href={`tel:${CANONICAL_NAP.phoneE164}`}
              className="px-4 sm:px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-2 shadow-xs"
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              Call {CANONICAL_NAP.phoneDisplay}
            </a>

            {isTechnicianPage ? (
              <button
                type="button"
                onClick={onOpenTechnicianModal}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-2 cursor-pointer"
              >
                <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
                Book Technician Now
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenSlipModal}
                className="px-4 py-2.5 bg-white hover:bg-amber-50 text-slate-900 border border-slate-300 font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                {isBulkPage ? 'Upload Handwritten Slip / List' : 'Text List / Photo Slip'}
              </button>
            )}

            <a
              href={
                page.catalogCategory === 'all'
                  ? '/#product-catalog'
                  : `/?category=${encodeURIComponent(page.catalogCategory)}#product-catalog`
              }
              onClick={(e) => {
                e.preventDefault();
                onSelectCatalogCategory(page.catalogCategory);
              }}
              className="px-4 py-2.5 bg-white/80 hover:bg-white text-slate-800 border border-slate-300/90 font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-1.5"
            >
              <span>{page.catalogCtaLabel}</span>
              <ArrowRight className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Core Product / Service Highlights */}
        <ScrollReveal className="space-y-4">
          <div className="max-w-3xl">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {page.sectionsHeading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
              {page.sectionsSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {page.highlights.map((item) => (
              <div
                key={item.title}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-3 shadow-2xs"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <h3 className="text-base font-black text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                      {item.brands}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.details}
                  </p>
                </div>
                <p className="pt-3 border-t border-slate-100 text-[11px] sm:text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                  <span>{item.specs}</span>
                </p>
              </div>
            ))}
          </div>
        </ScrollReveal>

        {/* Practical Ordering Scenarios + Trust Points */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 space-y-5 shadow-2xs">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              {page.scenariosHeading}
            </h2>
            <div className="divide-y divide-slate-100">
              {page.scenarios.map((scenario, idx) => (
                <div key={scenario.title} className="py-4 first:pt-1 last:pb-1 flex items-start gap-3.5">
                  <span
                    className={`w-8 h-8 rounded-lg ${accent.iconBg} ${accent.iconText} font-black text-xs flex items-center justify-center shrink-0 mt-0.5`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-[15px] font-bold text-slate-900">
                      {scenario.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {scenario.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 space-y-4 shadow-2xs">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              {page.trustHeading}
            </h2>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {page.trustBullets.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <p className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-slate-900">Hours:</strong> {CANONICAL_NAP.hoursDisplay}{' '}
                  IST (7 days a week)
                </span>
              </p>
              <p className="flex items-start gap-2">
                <ShieldCheck
                  className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-slate-900">Hub:</strong> {CANONICAL_NAP.fullAddress}
                </span>
              </p>
            </div>
          </section>
        </div>

        {/* Mandatory Areas We Serve Block (5 km Express + All Hyderabad Bulk) */}
        <section
          aria-labelledby="areas-we-serve-heading"
          className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 space-y-5 shadow-2xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2
                id="areas-we-serve-heading"
                className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2"
              >
                <MapPin className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
                <span>{page.areasHeading}</span>
              </h2>
            </div>
            <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
              <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
              Bike Express + Mini-Truck Bulk
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-[#F5F9F6] border border-[#D4E6DA] rounded-xl p-4 sm:p-5 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1F6340]">
                Primary · Express 15–30 Min Delivery (5 km around LB Nagar)
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {page.areasExpressCopy}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {EXPRESS_FIVE_KM_AREAS.map((area) => (
                  <span
                    key={area}
                    className="px-2.5 py-1 rounded-md bg-white border border-[#C6DFCF] text-[11px] font-semibold text-slate-800"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#FDF8EE] border border-[#E7CFA5] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#8C5010]">
                  Secondary · All Hyderabad &amp; Bulk Project Supply
                </p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {page.areasBulkCopy}
                </p>
              </div>
              {!isBulkPage && (
                <a
                  href="/bulk-orders-hyderabad"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateLandingPage('bulk-orders-hyderabad');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#8C5010] hover:text-[#6B3B0A] transition"
                >
                  <span>Explore Bulk Orders Across Hyderabad</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Page-Specific FAQ Accordion */}
        <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-7 space-y-4 shadow-2xs">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-200/80">
            {page.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question} className="py-3.5 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left font-bold text-sm text-slate-900 hover:text-amber-700 transition cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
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

        {/* Cross-Links to Other Dedicated Category & Service Landing Pages */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
            Explore More Minute Materials Supply Pages
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {otherPages.map((other) => {
              const otherAccent = ACCENT_STYLES[other.cardAccent];
              return (
                <a
                  key={other.slug}
                  href={other.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateLandingPage(other.slug);
                  }}
                  className={`p-4 rounded-xl bg-white border border-slate-200/90 ${otherAccent.cardHover} transition flex flex-col justify-between gap-2 shadow-2xs`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-8 h-8 rounded-lg ${otherAccent.iconBg} ${otherAccent.iconText} flex items-center justify-center shrink-0`}
                    >
                      {getLandingIcon(other.slug, 'w-4 h-4')}
                    </span>
                    <span className="font-bold text-sm text-slate-900 leading-snug">
                      {other.cardTitle}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">{other.cardSubtitle}</p>
                  <span className="text-[11px] font-bold text-amber-700 inline-flex items-center gap-1 mt-0.5">
                    View Page <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </article>
  );
};

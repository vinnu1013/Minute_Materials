import React from 'react';
import {
  ArrowRight,
  Building2,
  Droplets,
  Hammer,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import heroBgImage from '../assets/images/plumbing_electrical_hero_bg_1785771623957.webp';
import { SEO_LANDING_PAGES, type SeoLandingSlug } from '../data/seoLandingPages';

interface HeroBannerProps {
  onNavigateLandingPage?: (slug: SeoLandingSlug) => void;
}

function getCardIcon(slug: SeoLandingSlug) {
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

const CARD_TONE_CLASSES: Record<(typeof SEO_LANDING_PAGES)[number]['cardAccent'], string> = {
  blue: 'bg-[#F3F7FC] hover:bg-[#EBF2FA] border-[#D1DEEF] hover:border-[#94A9C9]',
  emerald: 'bg-[#F2F9F5] hover:bg-[#E7F4EC] border-[#CDE3D6] hover:border-[#86BA9E]',
  slate: 'bg-slate-50/90 hover:bg-slate-100 border-slate-200/90 hover:border-slate-400',
  amber: 'bg-[#FDF8EE] hover:bg-[#F9F0DC] border-[#EBDCBE] hover:border-[#D4B072]',
  orange: 'bg-[#FEF6EE] hover:bg-[#FCECE0] border-[#F0D5BA] hover:border-[#DFA874]',
};

const ICON_BG_CLASSES: Record<(typeof SEO_LANDING_PAGES)[number]['cardAccent'], string> = {
  blue: 'bg-[#DCE7F7]',
  emerald: 'bg-[#D7EEE1]',
  slate: 'bg-slate-200/80',
  amber: 'bg-[#F4E3C1]',
  orange: 'bg-[#FCE7D2]',
};

export const HeroBanner: React.FC<HeroBannerProps> = ({ onNavigateLandingPage }) => {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative text-slate-900 py-3 sm:py-5 px-2 sm:px-4 lg:px-6 border-b border-slate-200/60 overflow-hidden"
    >
      <div className="space-y-3 sm:space-y-4">
        {/* 1. Primary Express Supplies Hero Card */}
        <div className="w-full relative rounded-2xl sm:rounded-3xl border border-slate-200/80 p-5 sm:p-8 md:p-10 shadow-sm overflow-hidden bg-white">
          {/* Full Image Background */}
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            <img
              src={heroBgImage}
              width={1408}
              height={768}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              alt="Ashirvad CPVC pipes, Polycab wires, Anchor modular switches, and hardware supplies delivered in LB Nagar, Hyderabad"
              className="w-full h-full object-cover object-right opacity-100 transition-opacity duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/92 to-white/65 sm:via-white/85 sm:to-white/30 md:to-transparent" />
          </div>

          {/* SVG Blueprint Overlay */}
          <div className="absolute inset-0 pointer-events-none select-none opacity-10 overflow-hidden" aria-hidden="true">
            <svg className="w-full h-full text-amber-600" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" fill="none">
              <pattern id="plumbing-electrical-grid" width="120" height="120" patternUnits="userSpaceOnUse">
                <path d="M 0 30 Q 30 30 30 0 M 30 120 V 60 H 120 M 60 0 V 120" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2" />
                <circle cx="30" cy="30" r="4" fill="currentColor" />
                <circle cx="60" cy="60" r="4" fill="currentColor" />
                <rect x="85" y="20" width="20" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path d="M 95 15 V 20 M 95 30 V 35" stroke="currentColor" strokeWidth="1.5" />
                <path d="M 20 90 L 40 90 M 30 80 L 30 100" stroke="currentColor" strokeWidth="1.5" />
              </pattern>
              <rect width="100%" height="100%" fill="url(#plumbing-electrical-grid)" />
            </svg>
          </div>

          {/* Ambient Gradient Glows */}
          <div className="absolute -right-12 -bottom-12 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
          <div className="absolute -left-12 -top-12 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />

          {/* Content Box */}
          <div className="relative z-10 max-w-2xl lg:max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300/80 text-[11px] sm:text-xs font-black uppercase tracking-wider mb-2 sm:mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
              Chinthalkunta Check Post / LB Nagar · 15–30 Min Express
            </div>
            <h1
              id="hero-heading"
              className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight [text-wrap:balance]"
            >
              Plumbing, Electrical &amp;{' '}
              <span className="text-amber-600">Hardware Delivery in LB Nagar</span>
            </h1>
            <p
              id="hero-summary"
              className="mt-2 text-xs sm:text-base text-slate-700 font-medium max-w-2xl leading-relaxed"
            >
              Express 15–30 minute delivery of Ashirvad &amp; Sudhakar pipes, Polycab wires, Anchor
              Penta switches, hardware tools, and on-demand technicians within 5 km of{' '}
              <strong>LB Nagar</strong>—plus bulk contractor orders supplied across{' '}
              <strong>every area in Hyderabad</strong>. No login required.
            </p>
          </div>
        </div>

        {/* 2. Five Dedicated Category & Service Landing Page Cards */}
        <nav
          aria-label="Dedicated supply and service pages"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-2.5"
        >
          {SEO_LANDING_PAGES.map((item, idx) => (
            <a
              key={item.slug}
              href={item.path}
              onClick={(e) => {
                if (onNavigateLandingPage) {
                  e.preventDefault();
                  onNavigateLandingPage(item.slug);
                }
              }}
              className={`group p-2.5 sm:p-3 rounded-xl border transition-all duration-150 flex flex-col justify-between gap-1.5 shadow-2xs ${
                CARD_TONE_CLASSES[item.cardAccent]
              } ${idx === SEO_LANDING_PAGES.length - 1 ? 'col-span-2 sm:col-span-1' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg ${ICON_BG_CLASSES[item.cardAccent]} flex items-center justify-center shrink-0`}
                >
                  {getCardIcon(item.slug)}
                </span>
                <ArrowRight
                  className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-transform shrink-0"
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-extrabold text-slate-900 block leading-snug truncate">
                  {item.cardTitle}
                </span>
                <span className="text-[10.5px] sm:text-[11px] text-slate-600 block leading-tight mt-0.5 truncate">
                  {item.cardSubtitle}
                </span>
              </div>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
};

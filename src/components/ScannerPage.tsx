import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Globe, Phone, Share2 } from 'lucide-react';
import { Logo } from './Logo';
import { InstagramBadgeIcon, WhatsAppBadgeIcon } from './BrandIcons';
import { CANONICAL_NAP } from '../data/seoContent';

interface ScannerDestination {
  id: 'whatsapp' | 'instagram' | 'website';
  label: string;
  handle: string;
  actionHint: string;
  href: string;
  external: boolean;
  iconBgClass: string;
  hoverBorderClass: string;
  hoverTintClass: string;
  arrowHoverClass: string;
  delayClass: string;
}

const SCANNER_DESTINATIONS: ScannerDestination[] = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    handle: '+91 83328 69926',
    actionHint: 'Chat for orders, material lists & instant support',
    href: 'https://wa.me/918332869926?text=Hi%20Minute%20Materials%2C%20I%20scanned%20your%20QR%20code.',
    external: true,
    iconBgClass: 'shadow-[0_10px_22px_-8px_rgba(37,211,102,0.55)]',
    hoverBorderClass: 'hover:border-[#25D366]/60 focus-visible:border-[#25D366]',
    hoverTintClass: 'hover:bg-emerald-50/70',
    arrowHoverClass: 'group-hover:text-emerald-700',
    delayClass: 'scanner-stagger-1',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@minute_materials',
    actionHint: 'See latest stock, offers & site deliveries',
    href: 'https://www.instagram.com/minute_materials/',
    external: true,
    iconBgClass: 'shadow-[0_10px_22px_-8px_rgba(214,36,159,0.5)]',
    hoverBorderClass: 'hover:border-pink-400/70 focus-visible:border-pink-500',
    hoverTintClass: 'hover:bg-rose-50/60',
    arrowHoverClass: 'group-hover:text-pink-600',
    delayClass: 'scanner-stagger-2',
  },
  {
    id: 'website',
    label: 'Website',
    handle: 'minutematerials.online',
    actionHint: 'Browse full catalog & place an express order',
    href: 'https://www.minutematerials.online/',
    external: false,
    iconBgClass: 'shadow-[0_10px_22px_-8px_rgba(245,158,11,0.55)]',
    hoverBorderClass: 'hover:border-amber-400/80 focus-visible:border-amber-500',
    hoverTintClass: 'hover:bg-amber-50/75',
    arrowHoverClass: 'group-hover:text-amber-700',
    delayClass: 'scanner-stagger-3',
  },
];

const SCANNER_PAGE_URL = 'https://www.minutematerials.online/scanner';

export const ScannerPage: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(SCANNER_PAGE_URL);
      } else {
        const input = document.createElement('input');
        input.value = SCANNER_PAGE_URL;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        input.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Minute Materials — Quick Links',
          text: 'Connect with Minute Materials on WhatsApp, Instagram, or our online store.',
          url: SCANNER_PAGE_URL,
        });
        return;
      } catch {
        // User cancelled or share unavailable — fall through to copy
      }
    }
    handleCopyLink();
  };

  return (
    <main
      id="scanner-hub"
      className="relative min-h-[100dvh] w-full overflow-x-clip bg-slate-50 text-slate-900 flex flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12 selection:bg-amber-500 selection:text-slate-950"
    >
      {/* Subtle compositor-only ambient brand atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="scanner-orb-amber absolute -top-28 -left-24 w-72 h-72 sm:w-[28rem] sm:h-[28rem] rounded-full bg-amber-300/35 blur-3xl" />
        <div className="scanner-orb-emerald absolute -bottom-32 -right-24 w-80 h-80 sm:w-[30rem] sm:h-[30rem] rounded-full bg-emerald-300/25 blur-3xl" />
        <div className="scanner-orb-warm absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 sm:w-96 sm:h-96 rounded-full bg-white/80 blur-2xl" />
      </div>

      {/* Main Centered Hub */}
      <section
        aria-labelledby="scanner-brand-heading"
        className="relative z-10 w-full max-w-[440px] sm:max-w-[520px] flex flex-col items-center"
      >
        {/* Brand Logo Presentation */}
        <div className="scanner-logo-enter flex flex-col items-center text-center mb-7 sm:mb-9">
          <div className="relative p-3 sm:p-4 rounded-3xl bg-white border border-slate-200/80 shadow-[0_18px_40px_-20px_rgba(15,23,42,0.22)]">
            <div className="scanner-logo-float flex items-center justify-center">
              <Logo size="2xl" showContainer={false} className="h-20 sm:h-24 md:h-24" />
            </div>
          </div>

          <h1
            id="scanner-brand-heading"
            className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 text-balance"
          >
            Minute Materials
          </h1>

          <p className="mt-1.5 text-sm sm:text-[15px] text-slate-600 max-w-sm leading-relaxed text-balance">
            Choose where you would like to connect with us.
          </p>

          <p className="mt-2 text-xs text-slate-500">
            <span>LB Nagar, Hyderabad</span>
            <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
            <span>{CANONICAL_NAP.hoursDisplay} Daily</span>
          </p>
        </div>

        {/* Single-Scanner Destination Options */}
        <nav
          aria-label="Connect with Minute Materials"
          className="w-full flex flex-col gap-3.5 sm:gap-4"
        >
          {SCANNER_DESTINATIONS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              className={`btn-squeeze scanner-card-enter ${item.delayClass} ${item.hoverBorderClass} ${item.hoverTintClass} group relative overflow-hidden w-full min-h-[76px] sm:min-h-[84px] flex items-center gap-4 px-4 py-3.5 sm:px-5 sm:py-4 rounded-2xl bg-white border border-slate-200/90 shadow-[0_6px_22px_-12px_rgba(15,23,42,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(15,23,42,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2`}
            >
              {/* Soft diagonal sheen sweep on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[130%] bg-gradient-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[280%]"
              />

              {/* Brand Mark Icon */}
              <span
                className={`relative shrink-0 w-12 h-12 sm:w-13 sm:h-13 rounded-xl flex items-center justify-center transition-transform duration-200 ease-out group-hover:scale-105 group-hover:-rotate-2 ${item.iconBgClass}`}
              >
                {item.id === 'whatsapp' && (
                  <WhatsAppBadgeIcon className="w-12 h-12 sm:w-13 sm:h-13" />
                )}
                {item.id === 'instagram' && (
                  <InstagramBadgeIcon className="w-12 h-12 sm:w-13 sm:h-13" />
                )}
                {item.id === 'website' && (
                  <span className="w-12 h-12 sm:w-13 sm:h-13 rounded-[11px] bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center">
                    <Globe className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" aria-hidden="true" />
                  </span>
                )}
              </span>

              {/* Label + Details */}
              <span className="relative flex-1 min-w-0 text-left">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-base sm:text-lg font-bold text-slate-950 tracking-tight truncate">
                    {item.label}
                  </span>
                  <span className="text-[11px] sm:text-xs font-medium text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
                    {item.handle}
                  </span>
                </span>
                <span className="block mt-0.5 text-xs sm:text-[13px] text-slate-600 truncate">
                  {item.actionHint}
                </span>
              </span>

              {/* Directional Arrow Affordance */}
              <span
                className={`relative shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${item.arrowHoverClass}`}
                aria-hidden="true"
              >
                <ArrowUpRight className="w-5 h-5" />
              </span>
            </a>
          ))}
        </nav>

        {/* Quiet Utility Footer Actions */}
        <footer className="scanner-card-enter scanner-stagger-4 mt-7 sm:mt-8 w-full flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600">
          <a
            href={`tel:${CANONICAL_NAP.phoneE164}`}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-2 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span className="tabular-nums">Call {CANONICAL_NAP.phoneDisplay}</span>
          </a>

          <span aria-hidden="true" className="text-slate-300">·</span>

          <button
            type="button"
            onClick={handleShare}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-2 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Share Hub</span>
          </button>

          <span aria-hidden="true" className="text-slate-300">·</span>

          <button
            type="button"
            onClick={handleCopyLink}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-2 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 animate-tick-pop" aria-hidden="true" />
                <span className="text-emerald-700">Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </footer>
      </section>
    </main>
  );
};

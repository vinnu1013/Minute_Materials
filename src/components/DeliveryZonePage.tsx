import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  ShieldCheck,
  Truck,
  Bike,
} from 'lucide-react';
import { DELIVERY_ZONES, DeliveryZone } from '../data/deliveryZones';
import { CANONICAL_NAP } from '../data/seoContent';
import { ScrollReveal } from './ScrollReveal';
import { CountUpNumber } from './CountUpNumber';

interface DeliveryZonePageProps {
  zone: DeliveryZone;
  onNavigateHome: () => void;
  onNavigateZone: (slug: string) => void;
  onSelectCatalogCategory: (category: string, searchQuery?: string) => void;
  onOpenSlipModal: () => void;
}

export const DeliveryZonePage: React.FC<DeliveryZonePageProps> = ({
  zone,
  onNavigateHome,
  onNavigateZone,
  onSelectCatalogCategory,
  onOpenSlipModal,
}) => {
  const whatsappSlipUrl = `${CANONICAL_NAP.whatsappUrl}?text=${encodeURIComponent(
    `Hi Minute Materials, I need express delivery to ${zone.name}, Hyderabad. Here is my material list:`
  )}`;

  const otherZones = DELIVERY_ZONES.filter((z) => z.slug !== zone.slug);

  return (
    <article className="bg-slate-50 min-h-[70vh] border-b border-slate-200">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="inline-flex items-center gap-1.5 font-bold text-slate-700 hover:text-amber-600 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Home
            </a>
            <span className="text-slate-300">/</span>
            <span className="text-slate-500">Delivery Zones</span>
            <span className="text-slate-300">/</span>
            <span className="font-bold text-slate-900">{zone.name}</span>
          </nav>

          <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
            Live Dispatch · {zone.etaWindow}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Hero Header */}
        <section className="bg-gradient-to-br from-amber-50 via-white to-orange-50/60 border border-amber-200/80 rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="space-y-3 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Hyderabad Express Dispatch Zone · {zone.distanceKm} from Hub
            </p>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              Plumbing, Electrical &amp; Hardware Delivery in {zone.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {zone.heroSummary}
            </p>
          </div>

          <ScrollReveal className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-amber-200/70">
            <div>
              <div className="text-lg sm:text-2xl font-black text-amber-600 tabular-nums">{zone.etaWindow}</div>
              <div className="text-xs text-slate-500 mt-0.5">Typical Arrival Window</div>
            </div>
            <div>
              <div className="text-lg sm:text-2xl font-black text-slate-900 tabular-nums">{zone.distanceKm}</div>
              <div className="text-xs text-slate-500 mt-0.5">From Chinthalkunta Hub</div>
            </div>
            <div>
              <div className="text-lg sm:text-2xl font-black text-slate-900 tabular-nums">
                {CANONICAL_NAP.hoursDisplay}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Daily 7-Day Dispatch</div>
            </div>
            <div>
              <div className="text-lg sm:text-2xl font-black text-emerald-700">
                <CountUpNumber end={0} prefix="₹" suffix=" Advance" durationMs={450} />
              </div>
              <div className="text-xs text-slate-500 mt-0.5">UPI / Cash at Gate</div>
            </div>
          </ScrollReveal>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onSelectCatalogCategory('all', '');
              }}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-2 shadow-xs"
            >
              Order from Live Catalog <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={whatsappSlipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-2 shadow-xs"
            >
              <MessageCircle className="w-4 h-4" /> Send WhatsApp Slip
            </a>
            <button
              type="button"
              onClick={onOpenSlipModal}
              className="px-4 py-2.5 bg-white hover:bg-amber-50 text-slate-900 border border-slate-300 font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer"
            >
              Paste Text Material List
            </button>
            <a
              href={`tel:${CANONICAL_NAP.phoneE164}`}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-1.5"
            >
              <Phone className="w-4 h-4" /> {CANONICAL_NAP.phoneDisplay}
            </a>
          </div>
        </section>

        {/* Bike vs Mini-Truck & 10ft/3m Pipe Rules */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Bike vs. Mini-Truck Dispatch Rules in {zone.name}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Corridor: <strong className="text-slate-800">{zone.routeCorridor}</strong> · Pincodes:{' '}
              <span className="font-mono font-semibold text-slate-800">
                {zone.pincodes.join(', ')}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
              <div className="flex items-center gap-2.5 text-slate-900 font-black">
                <span className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                  <Bike className="w-5 h-5" />
                </span>
                <h3>Express Two-Wheeler</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {zone.bikeDispatchNote}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
              <div className="flex items-center gap-2.5 text-slate-900 font-black">
                <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5" />
                </span>
                <h3>Dedicated Mini-Truck</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {zone.miniTruckNote}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
              <div className="flex items-center gap-2.5 text-slate-900 font-black">
                <span className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <PackageCheck className="w-5 h-5" />
                </span>
                <h3>10ft / 3m Pipe Bundles</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {zone.pipeTransportRule}
              </p>
            </div>
          </div>
        </section>

        {/* Most-Ordered SKUs & Covered Landmarks */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Most-Ordered Materials &amp; Brands in {zone.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">{zone.localInsight}</p>
            </div>

            <div className="divide-y divide-slate-100">
              {zone.popularSkus.map((sku) => (
                <div
                  key={sku.label}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-slate-900">{sku.label}</h3>
                      <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        {sku.brand}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{sku.note}</p>
                  </div>
                  <a
                    href={`/?category=${encodeURIComponent(sku.category)}&q=${encodeURIComponent(
                      sku.searchQuery
                    )}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectCatalogCategory(sku.category, sku.searchQuery);
                    }}
                    className="text-xs font-extrabold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1 shrink-0"
                  >
                    Shop {sku.brand} <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Key {zone.name} Landmarks Covered
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {zone.landmarks.map((lm) => (
                <li key={lm} className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{lm}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <p className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">Hub Hours:</strong> {CANONICAL_NAP.hoursDisplay}{' '}
                  daily (7 days a week)
                </span>
              </p>
              <p className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">Dispatch Hub:</strong>{' '}
                  {CANONICAL_NAP.fullAddress}
                </span>
              </p>
            </div>
          </section>
        </div>

        {/* Cross-Links to Other Hyderabad Zones */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-black text-slate-900">
            Nearby Hyderabad Express Delivery Zones
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {otherZones.map((other) => (
              <a
                key={other.slug}
                href={`/delivery/${other.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateZone(other.slug);
                }}
                className="p-3.5 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 transition flex flex-col justify-between gap-1"
              >
                <span className="font-bold text-sm text-slate-900">{other.name}</span>
                <span className="text-xs font-semibold text-emerald-700">{other.etaWindow}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
};

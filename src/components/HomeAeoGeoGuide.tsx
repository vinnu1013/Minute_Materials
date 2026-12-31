import React from 'react';
import { ArrowRight, Building2, Camera, MapPin, MessageCircle, Phone } from 'lucide-react';
import { CompanyPageId } from './CompanyPages';
import { TIER_1_LOCATIONS, TIER_2_LOCATIONS } from '../data/locations';
import { CANONICAL_NAP } from '../data/seoContent';
import { ScrollReveal } from './ScrollReveal';
import { CountUpNumber } from './CountUpNumber';

interface HomeAeoGeoGuideProps {
  onNavigatePage: (page: CompanyPageId) => void;
  onSelectCategory?: (category: string) => void;
  onOpenSlipModal?: () => void;
}

const HOME_FAQS = [
  {
    question: 'Which areas near LB Nagar get 15–30 minute express delivery?',
    answer:
      'Orders within 5 km of our Chinthalkunta Check Post / LB Nagar Ring Road hub arrive in 15–30 minutes across Chinthalkunta, LB Nagar, Vanasthalipuram, Mansoorabad, Hastinapuram, B.N. Reddy Nagar, Hayathnagar, Nagole, Kothapet, Dilsukhnagar, Saroornagar, Karmanghat, Uppal, Moosarambagh, Champapet, Meerpet, and Almasguda.',
  },
  {
    question: 'Do you deliver bulk plumbing and electrical orders all over Hyderabad?',
    answer:
      'Yes. Builders, contractors, apartments, and commercial sites anywhere in Hyderabad—including Madhapur, Gachibowli, Kondapur, Kukatpally, Banjara Hills, Jubilee Hills, Secunderabad, Miyapur, Attapur, and Manikonda—get wholesale quotes and same-day mini-truck bulk delivery via WhatsApp (+91 83328 69926).',
  },
  {
    question: 'Do I need to create an account or pay online advance?',
    answer:
      'No login and ₹0 online advance required for standard orders. Browse categories, call +91 83328 69926, or WhatsApp a photo of your handwritten material slip. Inspect the items at your gate and pay with UPI or Cash on Delivery.',
  },
  {
    question: 'Which genuine brands are stocked at Minute Materials?',
    answer:
      'We stock authorized ISI-certified Ashirvad, Sudhakar, and Cera CPVC/UPVC/SWR pipes & sanitaryware, Polycab FRLS copper wires, Anchor by Panasonic modular switches & MCB/RCCB switchgear, Maru conduits, and hardware technician tools.',
  },
];

export { HOME_FAQS };

export const HomeAeoGeoGuide: React.FC<HomeAeoGeoGuideProps> = ({
  onNavigatePage,
  onSelectCategory,
  onOpenSlipModal,
}) => {
  const handlePageLink = (e: React.MouseEvent<HTMLAnchorElement>, page: CompanyPageId) => {
    e.preventDefault();
    onNavigatePage(page);
  };

  const handleCatLink = (e: React.MouseEvent<HTMLAnchorElement>, cat: string) => {
    e.preventDefault();
    if (onSelectCategory) onSelectCategory(cat);
  };

  return (
    <section
      aria-label="Hyderabad Plumbing, Electrical and Hardware Delivery Overview"
      className="bg-slate-50/60 border-t border-slate-200/80 py-10 sm:py-12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        {/* 1. Primary Express Supply Guide & LB Nagar 5km Coverage */}
        <ScrollReveal className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
              <span className="font-bold text-amber-700">Hyderabad Trade &amp; Homeowner Guide</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>
                Updated <time dateTime="2026-12-30">December 30, 2026</time>
              </span>
            </div>

            <h2
              id="buying-guide"
              className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight [text-wrap:balance]"
            >
              Express Plumbing, Electrical &amp; Hardware Delivery in LB Nagar (15–30 Mins)
            </h2>

            <p id="buying-guide-answer" className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-3xl">
              Minute Materials is an express plumbing, electrical, and hardware supply store in
              Hyderabad. Operating from {CANONICAL_NAP.fullAddress}, our riders deliver Ashirvad CPVC
              pipes, Sudhakar UPVC fittings, Polycab FRLS wires, Anchor modular switches, Cera
              sanitaryware, and trade tools in 15 to 30 minutes within 5 km of LB Nagar—plus bulk
              contractor supply across every area in Hyderabad.
            </p>

            {/* Quick Real Category Links (uses existing category div, no separate pages) */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-500">Shop by Category:</span>
              <a
                href="/?category=plumbing"
                onClick={(e) => handleCatLink(e, 'plumbing')}
                className="px-2.5 py-1 rounded-lg bg-[#F3F7FC] hover:bg-amber-50 border border-[#D1DEEF] text-[#284B82] hover:text-amber-800 font-bold transition"
              >
                Plumbing Materials
              </a>
              <a
                href="/?category=electrical"
                onClick={(e) => handleCatLink(e, 'electrical')}
                className="px-2.5 py-1 rounded-lg bg-[#F2F9F5] hover:bg-amber-50 border border-[#CDE3D6] text-[#1F6340] hover:text-amber-800 font-bold transition"
              >
                Electrical Materials
              </a>
              <a
                href="/?category=tools"
                onClick={(e) => handleCatLink(e, 'tools')}
                className="px-2.5 py-1 rounded-lg bg-[#FDF8EE] hover:bg-amber-50 border border-[#EBDCBE] text-[#9A5B13] hover:text-amber-800 font-bold transition"
              >
                Hardware &amp; Tools
              </a>
            </div>

            {/* Tier 1 Express Delivery Neighborhoods (click opens prefilled WhatsApp order!) */}
            <div id="express-delivery-areas" className="space-y-2 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-1.5 font-extrabold text-emerald-800">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>15–30 Min Express Delivery Areas Near LB Nagar (Tap Area to Order on WhatsApp):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TIER_1_LOCATIONS.map((loc) => (
                  <a
                    key={loc.slug}
                    href={`${CANONICAL_NAP.whatsappUrl}?text=${encodeURIComponent(
                      `Hi Minute Materials, I need 15–30 min express delivery in ${loc.name}, Hyderabad. Here is my material list:`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Order express plumbing, electrical & hardware delivery in ${loc.name}, Hyderabad`}
                    className="px-2 py-0.5 rounded-md bg-[#F2F9F5] hover:bg-emerald-100 border border-[#CFE4D7] hover:border-emerald-400 text-slate-800 hover:text-emerald-900 font-semibold transition-colors"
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
                Contact Dispatch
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
                ₹0 Advance
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                Inspect at gate · UPI / Cash on delivery
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* 2. Bulk Orders Across All Over Hyderabad (Lead Generation Section) */}
        <ScrollReveal
          id="bulk-orders-hyderabad"
          className="bg-gradient-to-br from-[#FFF9EE] via-white to-[#F3F9F5] border border-amber-200/80 rounded-2xl p-6 sm:p-8 space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-800">
                <Building2 className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                B2B Contractors · Builders · Apartments · Commercial Projects
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Bulk Plumbing, Electrical &amp; Hardware Orders All Over Hyderabad
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Get wholesale project pricing, genuine ISI brand warranties (Ashirvad, Sudhakar,
                Polycab, Anchor, Cera), GST billing, and scheduled mini-truck dispatch across
                every area in Hyderabad—no login needed.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={`${CANONICAL_NAP.whatsappUrl}?text=${encodeURIComponent(
                  'Hi Minute Materials, I need a wholesale BULK order quote for my site in Hyderabad. Area & material list:'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-xs transition"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                WhatsApp Bulk Quote
              </a>
              {onOpenSlipModal && (
                <button
                  type="button"
                  onClick={onOpenSlipModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 text-slate-900 font-bold text-xs sm:text-sm transition cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                  Send BOQ / Slip
                </button>
              )}
              <a
                href={`tel:${CANONICAL_NAP.phoneE164}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                {CANONICAL_NAP.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="pt-3 border-t border-amber-200/60 space-y-2 text-xs">
            <span className="font-bold text-slate-700 block">
              Same-Day Bulk Delivery Coverage Across Hyderabad (Tap Area for Quote):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TIER_2_LOCATIONS.map((loc) => (
                <a
                  key={loc.slug}
                  href={`${CANONICAL_NAP.whatsappUrl}?text=${encodeURIComponent(
                    `Hi Minute Materials, I need a bulk plumbing/electrical supply quote for ${loc.name}, Hyderabad. Material list:`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Bulk plumbing, electrical & hardware supply in ${loc.name}, Hyderabad`}
                  className="px-2 py-0.5 rounded-md bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 text-slate-700 hover:text-amber-900 font-medium transition-colors"
                >
                  {loc.name}
                </a>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* 3. Visible Homepage FAQs (mirrored verbatim in FAQPage JSON-LD) */}
        <ScrollReveal className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-3">
          <h2 className="text-base sm:text-lg font-black text-slate-900">
            Frequently Asked Questions — LB Nagar Express &amp; Hyderabad Bulk Supply
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-xs sm:text-sm">
            {HOME_FAQS.map((faq) => (
              <div key={faq.question} className="space-y-1">
                <h3 className="font-bold text-slate-900">{faq.question}</h3>
                <p className="text-slate-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  FileText,
  CheckCircle2,
  ChevronDown,
  Clock,
  Layers,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Truck,
  Wrench,
  Zap,
  Hammer,
  Package,
  BookOpen,
  Fan,
  Lightbulb,
  Droplets,
} from 'lucide-react';
import { Product, StoreSettings, CategoryConfig } from '../types';
import { DEFAULT_CATEGORIES } from '../data/categories';
import { CANONICAL_NAP, FAQ_ITEMS, type FaqItem } from '../data/seoContent';
import {
  WhatsAppBadgeIcon,
  InstagramBadgeIcon,
  CallBadgeIcon,
  GmailBadgeIcon,
} from './BrandIcons';
import { ScrollReveal } from './ScrollReveal';
import { CountUpNumber } from './CountUpNumber';
import { FormFieldTick } from './FormFieldTick';
import { SendToSentButton, type SendStatus } from './SendToSentButton';
import { SlidingTabs } from './SlidingTabs';

export type CompanyPageId =
  | 'home'
  | 'about'
  | 'categories'
  | 'blog'
  | 'faqs'
  | 'contact'
  | 'privacy'
  | 'terms';

interface CompanyPagesProps {
  activePage: Exclude<CompanyPageId, 'home'>;
  onNavigatePage: (page: CompanyPageId) => void;
  onSelectCatalogCategory: (category: string, searchQuery?: string, subcategory?: string) => void;
  onOpenBookingMode: (mode: 'cart_delivery' | 'phone_callback' | 'image_upload' | 'whatsapp_order' | 'technician_booking') => void;
  onOpenLocationModal: () => void;
  products: Product[];
  storeSettings: StoreSettings;
  categories?: CategoryConfig[];
}

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  topic: 'Plumbing' | 'Electrical' | 'Site Management';
  publishedDate: string;
  readTime: string;
  author: string;
  excerpt: string;
  relatedCategory: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
    checklist?: string[];
  }>;
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'cpvc-vs-upvc-sizing',
    slug: 'cpvc-vs-upvc-pipe-sizing-hyderabad-sites',
    title: 'CPVC vs. UPVC Pipe Sizing for High-Pressure Apartment Risers',
    topic: 'Plumbing',
    publishedDate: 'Oct 14, 2026',
    readTime: '5 min read',
    author: 'Ramesh K. · Master Plumbing Dispatcher',
    excerpt:
      'Choosing SDR-11 vs. SDR-13.5 and matching brass FTA/MTA transitions prevents thermal expansion leaks on concealed hot-water lines.',
    relatedCategory: 'plumbing',
    sections: [
      {
        heading: 'Why Hot & Cold Lines Fail Prematurely on Multi-Floor Sites',
        paragraphs: [
          'Across residential apartment projects in LB Nagar, Uppal, and Nagole, one of the most frequent rework calls comes from using cold-water UPVC pipes near solar water heater manifolds or geyser outlets. UPVC softens above 60°C, whereas ISI-rated CPVC (IS 15778) safely handles hot water up to 93°C.',
          'For concealed bathroom walls, SDR-11 CPVC provides a thicker wall profile and higher pressure rating than SDR-13.5, giving plumbers reliable safety margins when booster pumps are installed on terrace tanks.'
        ]
      },
      {
        heading: 'Standard Field Sizing Rules for Bathroom & Kitchen Loops',
        paragraphs: [
          'Downsizing too early creates pressure drops when two fixtures open simultaneously. Keep main vertical shaft drops at 1-1/4" or 1", step into the bathroom grid at 3/4", and transition to 1/2" only at individual diverter or bib-cock points.'
        ],
        checklist: [
          'Use heavy brass-threaded CPVC FTA/MTA fittings at all angle valve and mixer points—never thread plastic onto metal nipples.',
          'Apply yellow medium-bodied CPVC solvent cement (never standard clear PVC glue) and allow 15 minutes set time before pressure testing.',
          'Install pipe clamps every 3 feet on horizontal runs to absorb thermal expansion.'
        ]
      }
    ]
  },
  {
    id: 'frls-wire-gauge-guide',
    slug: 'frls-copper-wire-gauge-residential-loads',
    title: 'Selecting FRLS Copper Wire Gauges for Residential & Commercial Loads',
    topic: 'Electrical',
    publishedDate: 'Oct 08, 2026',
    readTime: '6 min read',
    author: 'Srinivas Rao · Electrical Supply Lead',
    excerpt:
      'A practical jobsite reference for 1.0, 1.5, 2.5, 4.0, and 6.0 sq mm multistrand FRLS copper wiring across lighting, power sockets, and AC circuits.',
    relatedCategory: 'electrical',
    sections: [
      {
        heading: 'Matching Wire Cross-Section to Real Appliance Loads',
        paragraphs: [
          'Modern flats run induction cooktops, 1.5-ton inverter ACs, and instant geysers simultaneously. Undersized cables overheat inside PVC conduits, degrading insulation and tripping MCBs during peak summer evenings.',
          'Always specify Flame Retardant Low Smoke (FRLS) Electrolytic Grade 99.97% pure copper multistrand coils so conduit pulling remains smooth around 90-degree bends.'
        ],
        checklist: [
          '1.0 sq mm: Dedicated LED lighting points, ceiling fans, and bell circuits.',
          '1.5 sq mm: Switchboard looping and 6A bedroom/living sockets.',
          '2.5 sq mm: 16A kitchen utility sockets, washing machines, and refrigerators.',
          '4.0 sq mm: Dedicated home Runs for 1.5T–2.0T Split ACs and 3kW bathroom geysers.',
          '6.0 sq mm & above: Sub-main distribution feeders from meter panel to flat DB.'
        ]
      },
      {
        heading: 'Color-Coding Discipline for Faster Maintenance',
        paragraphs: [
          'Keep strict color separation—Red/Yellow/Blue for Phase, Black for Neutral, and Green (at least 1.5 sq mm) for Earth—so future fault tracing takes minutes instead of hours.'
        ]
      }
    ]
  },
  {
    id: 'concealed-hydrotest-checklist',
    slug: 'preventing-concealed-bathroom-plumbing-leaks',
    title: 'Pre-Tiling Concealed Plumbing Pressure Test Checklist',
    topic: 'Plumbing',
    publishedDate: 'Sep 29, 2026',
    readTime: '4 min read',
    author: 'Ramesh K. · Master Plumbing Dispatcher',
    excerpt:
      'Spend 30 minutes testing concealed joints before plastering to save ₹40,000+ in tile breaking and waterproofing repairs later.',
    relatedCategory: 'plumbing',
    sections: [
      {
        heading: 'Never Close Wall Chases Without a Gauge Test',
        paragraphs: [
          'Hairline dry-fits—where a plumber pushes an elbow onto a pipe during measurement and forgets solvent cement—often hold low tank pressure for a day before weeping behind fresh ceramic tiles.',
          'Plug all brass outlets with GI test plugs wrapped in high-density PTFE Teflon tape, pressurize the line to 10 kg/cm² (approx. 140 PSI) using a manual hydro-test pump, and monitor the dial for a minimum of 2 hours.'
        ],
        checklist: [
          'Inspect every concealed diverter cartridge body level with a spirit level before mortar packing.',
          'Photograph all wall chases with a measuring tape in frame before plastering so carpenters and drillers never puncture live lines.',
          'Keep protective end-caps on flush valves and drain traps to block tile grout.'
        ]
      }
    ]
  },
  {
    id: 'mcb-rccb-db-sizing',
    slug: 'mcb-rccb-distribution-board-sizing-guide',
    title: 'MCB & RCCB Distribution Board Sizing: Stopping Nuisance Tripping',
    topic: 'Electrical',
    publishedDate: 'Sep 18, 2026',
    readTime: '5 min read',
    author: 'Srinivas Rao · Electrical Supply Lead',
    excerpt:
      'Understanding B-Curve vs. C-Curve breakers and why 30mA RCCB protection is mandatory for wet zones and outdoor motor pumps.',
    relatedCategory: 'electrical',
    sections: [
      {
        heading: 'B-Curve vs. C-Curve MCBs Explained for Contractors',
        paragraphs: [
          'Using the wrong breaker curve either causes nuisance tripping every time a borewell motor starts or fails to trip fast enough on lighting short circuits.',
          'Use B-Curve MCBs (3–5x rated current trip) for resistive loads such as LED lighting and geysers. Specify C-Curve MCBs (5–10x rated current trip) for inductive startup surges like air conditioners, submersible pumps, and power tools.'
        ],
        checklist: [
          'Install a 40A or 63A 30mA sensitivity RCCB/ELCB upstream of bathroom, kitchen, and outdoor circuits to protect against earth leakage shock.',
          'Torque copper busbar screws firmly—loose neutral bar terminations are the #1 cause of charred DB enclosures.',
          'Leave 2 spare module ways in every 8-way or 12-way TPN/SPN DB for future inverter or EV charger additions.'
        ]
      }
    ]
  },
  {
    id: 'jobsite-material-planning',
    slug: 'eliminating-jobsite-idle-labor-rapid-procurement',
    title: 'How Rapid 30-Minute Replenishment Cuts Contractor Labor Wastage',
    topic: 'Site Management',
    publishedDate: 'Sep 05, 2026',
    readTime: '4 min read',
    author: 'Minute Materials Operations Team',
    excerpt:
      'Why sending skilled electricians or plumbers to local hardware shops mid-shift costs 3x more than express site-drop delivery.',
    relatedCategory: 'all',
    sections: [
      {
        heading: 'The Hidden Cost of Missing Three Fittings on Site',
        paragraphs: [
          'When a 3-person plumbing or electrical crew halts work at 11:30 AM because they are short by four brass elbows, two junction boxes, or a roll of Teflon tape, sending a technician out in city traffic easily burns 90 minutes of productive labor.',
          'By snapping a photo of your handwritten material slip or calling our LB Nagar dispatch desk, materials are picked, verified, and dispatched by two-wheeler or mini-truck in 15–30 minutes—keeping your crew working continuously.'
        ],
        checklist: [
          'Do a 5-minute stock check at 5:30 PM for next-morning 6:30 AM dispatch.',
          'Use AI Slip Upload for handwritten Telugu/English contractor lists—no typing required.',
          'Pay via UPI or Cash right at the gate after counting your items—zero advance needed.'
        ]
      }
    ]
  }
];

const COMPARISON_ROWS = [
  {
    material: 'Ashirvad CPVC Pipes',
    standard: 'IS 15778 (SDR-11)',
    sizes: '1/2", 3/4", 1", 1-1/4", 2"',
    application: 'Concealed hot and cold bathroom water lines up to 93°C',
  },
  {
    material: 'Sudhakar / Ashirvad UPVC',
    standard: 'ASTM D-1785 / SWR',
    sizes: '1/2" to 4" (Sch 40 & 80)',
    application: 'Cold water risers, terrace tank manifolds, and drainage stacks',
  },
  {
    material: 'Polycab FRLS Copper Wire',
    standard: 'IS 694 (90m Coils)',
    sizes: '1.0 sq mm, 1.5 sq mm',
    application: 'LED tube lights, bulbs, ceiling fans, and 6A switchboard loops',
  },
  {
    material: 'Polycab Power Cable',
    standard: 'IS 694 (Heavy Duty)',
    sizes: '2.5 sq mm, 4.0 sq mm, 6.0 sq mm',
    application: 'Split ACs, geysers, kitchen 16A sockets, and DB sub-mains',
  },
  {
    material: 'Anchor MCB & RCCB',
    standard: 'IS/IEC 60898 / 61008',
    sizes: '6A to 63A (30mA RCCB)',
    application: 'Overload trip protection and wet-zone earth leakage safety',
  },
  {
    material: 'Ceiling Fans & LED Lights',
    standard: 'BEE 5-Star / ISI',
    sizes: '1200mm, 9W–20W LED',
    application: 'Low-wattage home cooling, tube lights, and decorative fixtures',
  },
];

export const CompanyPages: React.FC<CompanyPagesProps> = ({
  activePage,
  onNavigatePage,
  onSelectCatalogCategory,
  onOpenBookingMode,
  onOpenLocationModal,
  products,
  storeSettings,
  categories = DEFAULT_CATEGORIES,
}) => {
  // Blog reader state
  const [selectedTopic, setSelectedTopic] = useState<'All' | BlogPost['topic']>('All');
  const [activePostId, setActivePostId] = useState<string | null>(null);

  // FAQ state
  const [faqCategory, setFaqCategory] = useState<'All' | FaqItem['category']>('All');
  const [faqSearch, setFaqSearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactType, setContactType] = useState('bulk_quote');
  const [contactOrderId, setContactOrderId] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactSendStatus, setContactSendStatus] = useState<SendStatus>('idle');
  const [contactError, setContactError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const pageLabels: Record<Exclude<CompanyPageId, 'home'>, string> = {
    about: 'About Us',
    categories: 'Categories',
    blog: 'Blog & Trade Guides',
    faqs: 'Frequently Asked Questions',
    contact: 'Contact Us',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
  };

  const pagePaths: Record<Exclude<CompanyPageId, 'home'>, string> = {
    about: '/about',
    categories: '/categories',
    blog: '/blog',
    faqs: '/faqs',
    contact: '/contact',
    privacy: '/privacy-policy',
    terms: '/terms',
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);

    if (!contactName.trim() || !contactPhone.trim() || !contactMessage.trim()) {
      setContactError('Please enter your name, phone number, and message.');
      return;
    }

    setIsSubmittingContact(true);
    setContactSendStatus('sending');
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName.trim(),
          phone: contactPhone.trim(),
          orderId: contactOrderId.trim() || undefined,
          category: contactType,
          description: contactMessage.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send message right now.');
      }

      setContactSendStatus('sent');
      await new Promise((resolve) => setTimeout(resolve, 600));

      setSubmittedRef(data.complaint?.id || `INQ-${Math.floor(100000 + Math.random() * 900000)}`);
      setContactName('');
      setContactPhone('');
      setContactOrderId('');
      setContactMessage('');
      setContactSendStatus('idle');
    } catch (err: any) {
      setContactError(err.message || 'Unable to submit message. Please call our helpline directly.');
      setContactSendStatus('idle');
    } finally {
      setIsSubmittingContact(false);
    }
  };

  // Compute live category stats from configured categories & store catalog
  const getIconForCategory = (catId: string) => {
    const c = catId.toLowerCase();
    if (c === 'plumbing') return Droplets;
    if (c === 'electrical') return Zap;
    if (c === 'fans') return Fan;
    if (c === 'lights') return Lightbulb;
    if (c === 'tools') return Wrench;
    if (c === 'fasteners') return Hammer;
    return Package;
  };

  const categoryDefinitions = categories.map((cat) => ({
    id: cat.id,
    title: cat.name,
    code: cat.id,
    icon: getIconForCategory(cat.id),
    summary:
      cat.description ||
      `Genuine wholesale ${cat.name.toLowerCase()} materials and accessories ready for rapid 15–30 minute jobsite delivery.`,
    catalogCategory: cat.id,
    configuredSubcategories: cat.subcategories || [],
  }));

  const activeBlogPost = activePostId ? BLOG_POSTS.find(p => p.id === activePostId) || null : null;

  return (
    <div className="bg-slate-50 min-h-[70vh] border-b border-slate-200">
      {/* Sub-navigation Breadcrumb & Company Switcher Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePage('home');
              }}
              className="inline-flex items-center gap-1.5 font-bold text-slate-700 hover:text-amber-600 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Store
            </a>
            <span className="text-slate-300">/</span>
            <span className="text-slate-500">Company</span>
            <span className="text-slate-300">/</span>
            <span className="font-bold text-slate-900">{pageLabels[activePage]}</span>
          </div>

          {/* Horizontal Company Page Links */}
          <nav
            aria-label="Company pages"
            className="flex items-center gap-4 sm:gap-6 overflow-x-auto text-xs sm:text-sm border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100"
          >
            {(
              [
                { id: 'about', label: 'About us', href: pagePaths.about },
                { id: 'categories', label: 'Categories', href: pagePaths.categories },
                { id: 'blog', label: 'Blog', href: pagePaths.blog },
                { id: 'faqs', label: 'FAQs', href: pagePaths.faqs },
                { id: 'contact', label: 'Contact us', href: pagePaths.contact },
                { id: 'privacy', label: 'Privacy', href: pagePaths.privacy },
                { id: 'terms', label: 'Terms', href: pagePaths.terms },
              ] as const
            ).map(tab => (
              <a
                key={tab.id}
                href={tab.href}
                onClick={(e) => {
                  e.preventDefault();
                  setActivePostId(null);
                  onNavigatePage(tab.id);
                }}
                className={`whitespace-nowrap pb-1 border-b-2 transition cursor-pointer ${
                  activePage === tab.id
                    ? 'border-amber-500 text-slate-950 font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-900 font-medium'
                }`}
              >
                {tab.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. ABOUT US PAGE                                          */}
      {/* ========================================================= */}
      {activePage === 'about' && (
        <article className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
          {/* Brand-Focused Hero Intro (keeps product keywords on dedicated landing pages) */}
          <section className="bg-gradient-to-br from-amber-50 via-white to-orange-50/60 border border-amber-200/80 text-slate-900 rounded-2xl p-6 sm:p-10 lg:p-12 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Our Story · Minute Materials
            </p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-2 max-w-3xl leading-tight text-slate-900">
              About Minute Materials — Our Promise of Speed, Honesty &amp; Site-First Service.
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-4 max-w-2xl leading-relaxed">
              Founded at {CANONICAL_NAP.fullAddress}, Minute Materials exists to save builders,
              technicians, and families wasted trips and unreliable phone quotes. Our team operates
              daily from {CANONICAL_NAP.hoursDisplay} IST with direct counter accountability,
              frictionless WhatsApp ordering, and zero-advance gate inspection.
            </p>
            <div className="flex flex-wrap gap-2 mt-5">
              {[
                { label: 'Plumbing Materials', category: 'plumbing' },
                { label: 'Electrical Materials', category: 'electrical' },
                { label: 'Hardware & Tools', category: 'tools' },
              ].map((item) => (
                <a
                  key={item.category}
                  href={`/?category=${encodeURIComponent(item.category)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectCatalogCategory(item.category, '', 'all');
                  }}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white hover:bg-amber-50 border border-amber-200 text-slate-800 hover:text-amber-800 transition"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="/#bulk-orders-hyderabad"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage('home');
                  setTimeout(() => {
                    document.getElementById('bulk-orders-hyderabad')?.scrollIntoView({ behavior: 'smooth' });
                  }, 80);
                }}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white hover:bg-amber-50 border border-amber-200 text-slate-800 hover:text-amber-800 transition"
              >
                Bulk Orders Hyderabad
              </a>
            </div>

            {/* Key Operational Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 mt-8 border-t border-amber-200/70 tabular-nums">
              <div>
                <div className="text-2xl sm:text-3xl font-black text-amber-600">
                  <CountUpNumber end={15} start={5} durationMs={650} />–<CountUpNumber end={30} start={15} durationMs={850} suffix=" Min" />
                </div>
                <div className="text-xs text-slate-500 mt-1">Express Hub Dispatch ETA</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">
                  <CountUpNumber end={100} start={60} durationMs={750} suffix="% ISI" />
                </div>
                <div className="text-xs text-slate-500 mt-1">Authorized Brand Inventory</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">{CANONICAL_NAP.hoursDisplay}</div>
                <div className="text-xs text-slate-500 mt-1">7-Day Shift Coverage</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-emerald-600">
                  <CountUpNumber end={0} prefix="₹" suffix=" Advance" durationMs={450} />
                </div>
                <div className="text-xs text-slate-500 mt-1">Cash or UPI at Site Gate</div>
              </div>
            </div>
          </section>

          {/* Why We Started & How Dispatch Works */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                The Jobsite Problem We Solve
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Stop Losing Skilled Labor Hours to Hardware Shop Runs
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                On any active apartment renovation, commercial fit-out, or emergency leak repair, running short of a few brass elbows, solvent tins, or MCB breakers brings the entire crew to a standstill. Sending a technician through city traffic wastes 60 to 90 minutes of paid shift time.
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                We engineered Minute Materials around how tradespeople actually order in the field: browse exact sizes online, paste a text material list straight into your cart, or request an instant 30-second callback from an experienced counter supervisor.
              </p>
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
              <div className="p-5 sm:p-6 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 font-black flex items-center justify-center shrink-0">
                  01
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Order Your Way in Seconds</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                    Add catalog items directly, paste your plumber or electrician’s text material list to add matched sizes straight to your cart, or call our dispatch desk directly at{' '}
                    <a href={`tel:${CANONICAL_NAP.phoneE164}`} className="font-bold text-amber-700 hover:underline">
                      {CANONICAL_NAP.phoneDisplay}
                    </a>.
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 font-black flex items-center justify-center shrink-0">
                  02
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Double-Checked Gauge &amp; Thread Verification</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                    Before sealing any dispatch bag, our counter leads cross-verify pipe diameters (1/2", 3/4", 1"), SDR ratings, and wire gauges so wrong-size mistakes never reach your site.
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 font-black flex items-center justify-center shrink-0">
                  03
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Express Bike or Mini-Truck Site Drop</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                    Fittings, coils, and breakers dispatch immediately by two-wheeler; full 10ft/3m pipe bundles and bulk loads arrive via dedicated mini-truck. Inspect and pay via UPI or Cash on delivery.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Core Commitments */}
          <ScrollReveal>
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Our Trade Standards
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Genuine ISI Brands Only</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Every length of pipe, copper coil, and breaker comes from authorized distributor stock with full batch traceability—zero duplicate or underweight materials.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                  <Truck className="w-5 h-5 text-amber-600 shrink-0" />
                  <span>Transparent Net Billing</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Clear wholesale-grade unit pricing with no surprise tax percentages added at checkout. What you see in your cart is what you pay on delivery.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                  <Building2 className="w-5 h-5 text-blue-600 shrink-0" />
                  <span>Built for Both Pros &amp; Homeowners</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Whether you are a homeowner handing a plumber’s slip to us or a contractor managing five sites simultaneously, we coordinate directly with your technician on site.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigatePage('home')}
                className="btn-squeeze px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer"
              >
                Explore Store Catalog <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenBookingMode('image_upload')}
                className="btn-squeeze px-5 py-2.5 bg-white hover:bg-amber-50 text-slate-900 border border-slate-300 hover:border-amber-400 font-bold text-xs sm:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-amber-600" /> Order via Text Material List
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="btn-squeeze px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer"
              >
                Visit Hub &amp; Contact Dispatch
              </button>
            </div>
          </section>
          </ScrollReveal>
        </article>
      )}

      {/* ========================================================= */}
      {/* 2. CATEGORIES DIRECTORY PAGE                              */}
      {/* ========================================================= */}
      {activePage === 'categories' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                Complete Trade Directory
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                Material Categories &amp; Sub-Departments
              </h1>
              <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
                Select any trade department or specific subcategory below to jump straight into live stock, unit pricing, and 15–30 minute dispatch.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectCatalogCategory('all', '')}
              className="self-start md:self-auto px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-black rounded-xl transition flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <Layers className="w-4 h-4 text-slate-950" /> View Full Catalog (<CountUpNumber end={products.length} durationMs={700} /> Items)
            </button>
          </div>

          {/* Department Directory Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categoryDefinitions.map(dept => {
              const Icon = dept.icon;
              const deptProducts = products.filter(
                p => p.category.toLowerCase() === dept.catalogCategory.toLowerCase()
              );
              const inStockCount = deptProducts.filter(p => p.stockStatus !== 'out_of_stock').length;
              const subSet = new Set<string>();
              const subcategories: string[] = [];
              const addSub = (s?: string) => {
                const clean = (s || '').trim();
                if (!clean) return;
                const key = clean.toLowerCase();
                if (!subSet.has(key)) {
                  subSet.add(key);
                  subcategories.push(clean);
                }
              };
              dept.configuredSubcategories.forEach(addSub);
              deptProducts.forEach(p => addSub(p.subcategory));

              const positivePrices = deptProducts.filter(p => p.price > 0).map(p => p.price);
              const minPrice = positivePrices.length > 0 ? Math.min(...positivePrices) : 0;

              const isEmptyCategory = deptProducts.length === 0;
              const whatsappCategorySlipUrl = `${CANONICAL_NAP.whatsappUrl}?text=${encodeURIComponent(
                `Hi Minute Materials, I want to order ${dept.title} items. Please check stock availability for dispatch.`
              )}`;

              return (
                <section
                  key={dept.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:border-amber-400 transition"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 border border-amber-200 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="text-lg font-black text-slate-900">{dept.title}</h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {isEmptyCategory
                              ? 'Coming soon — Order via WhatsApp slip'
                              : `${deptProducts.length} SKUs · ${inStockCount} Ready for Immediate Dispatch${
                                  minPrice > 0 ? ` · Starting ₹${minPrice.toFixed(0)}` : ''
                                }`}
                          </p>
                        </div>
                      </div>
                      {isEmptyCategory && (
                        <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                          Coming Soon
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 mt-4 leading-relaxed">
                      {isEmptyCategory
                        ? `${dept.title} inventory is being onboarded to our online catalog. Send your required model, wattage, or quantity via WhatsApp slip for instant stock check and 15–30 minute Hyderabad dispatch.`
                        : dept.summary}
                    </p>

                    {/* Subcategory Direct Jump Links */}
                    {subcategories.length > 0 && !isEmptyCategory && (
                      <div className="mt-5 pt-4 border-t border-slate-100">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                          Subcategories
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-2">
                          {subcategories.map(sub => {
                            const count = deptProducts.filter(
                              p => (p.subcategory || '').toLowerCase() === sub.toLowerCase()
                            ).length;
                            return (
                              <button
                                key={sub}
                                type="button"
                                onClick={() => onSelectCatalogCategory(dept.catalogCategory, '', sub)}
                                className="text-xs font-semibold text-slate-700 hover:text-amber-600 transition flex items-center gap-1 cursor-pointer"
                              >
                                <span className="text-amber-500 font-bold">›</span>
                                <span>{sub}</span>
                                {count > 0 && (
                                  <span className="text-slate-400 font-normal">({count})</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    {isEmptyCategory ? (
                      <a
                        href={whatsappCategorySlipUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-emerald-700 hover:text-emerald-800 transition"
                      >
                        <MessageCircle className="w-4 h-4" /> Order via WhatsApp Slip
                      </a>
                    ) : (
                      <a
                        href={`/?category=${encodeURIComponent(dept.catalogCategory)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectCatalogCategory(dept.catalogCategory, '', 'all');
                        }}
                        className="text-xs sm:text-sm font-black text-slate-900 hover:text-amber-600 flex items-center gap-1.5 transition cursor-pointer"
                      >
                        Browse {dept.title} <ArrowRight className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenBookingMode('image_upload')}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition cursor-pointer"
                    >
                      Have a list? Paste text to add →
                    </button>
                  </div>
                </section>
              );
            })}
          </div>

          {/* Custom / Unlisted Material Banner */}
          <div className="bg-amber-50 border border-amber-200 text-slate-900 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-black text-slate-900">
                Need Painting Supplies, Sealants, or Special-Order Fittings?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                Our Chinthalkunta / LB Nagar warehouse stocks rollers, primers, waterproofing compounds, heavy gate valves, and custom reducers ready for same-trip dispatch.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenBookingMode('phone_callback')}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer"
              >
                <Phone className="w-4 h-4" /> Request 30-Sec Callback
              </button>
              <button
                type="button"
                onClick={() => onOpenBookingMode('whatsapp_order')}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" /> Ask on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. BLOG & TRADE GUIDES PAGE                               */}
      {/* ========================================================= */}
      {activePage === 'blog' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {activeBlogPost ? (
            /* Single Blog Article Reader View */
            <article className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6">
              <button
                type="button"
                onClick={() => {
                  setActivePostId(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-600 hover:text-amber-700 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back to All Trade Articles
              </button>

              <div className="space-y-3 border-b border-slate-200 pb-6">
                <p className="text-xs font-semibold text-slate-500">
                  <span className="text-amber-600 font-bold uppercase tracking-wider">{activeBlogPost.topic}</span>
                  {' · '}
                  {activeBlogPost.publishedDate}
                  {' · '}
                  {activeBlogPost.readTime}
                </p>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  {activeBlogPost.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  By {activeBlogPost.author}
                </p>
              </div>

              <div className="space-y-8">
                {activeBlogPost.sections.map((sec, idx) => (
                  <section key={idx} className="space-y-3">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                      {sec.heading}
                    </h2>
                    {sec.paragraphs.map((p, pIdx) => (
                      <p key={pIdx} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                        {p}
                      </p>
                    ))}
                    {sec.checklist && sec.checklist.length > 0 && (
                      <ul className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-2.5 mt-3">
                        {sec.checklist.map((item, cIdx) => (
                          <li key={cIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Need these materials delivered to your site in 15–30 mins?
                  </p>
                  <p className="text-xs text-slate-500">
                    Order genuine ISI stock from our LB Nagar hub with zero advance.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCatalogCategory(activeBlogPost.relatedCategory, '')}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
                >
                  Shop Related Materials <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ) : (
            /* Blog Index View */
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                    Minute Materials Field Journal
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                    Contractor Guides &amp; Technical Sizing Notes
                  </h1>
                  <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
                    Practical jobsite checklists, pipe &amp; wire sizing standards, and procurement insights written by our Hyderabad dispatch leads.
                  </p>
                </div>

                {/* Topic Filter Tabs */}
                <SlidingTabs
                  variant="underline"
                  ariaLabel="Filter blog guides by topic"
                  activeId={selectedTopic}
                  onChange={setSelectedTopic}
                  items={[
                    { id: 'All', label: 'All' },
                    { id: 'Plumbing', label: 'Plumbing' },
                    { id: 'Electrical', label: 'Electrical' },
                    { id: 'Site Management', label: 'Site Management' },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {BLOG_POSTS.filter(p => selectedTopic === 'All' || p.topic === selectedTopic).map(post => (
                  <article
                    key={post.id}
                    onClick={() => {
                      setActivePostId(post.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bg-white border border-slate-200 hover:border-amber-400 rounded-2xl p-6 flex flex-col justify-between transition cursor-pointer group"
                  >
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500">
                        <span className="font-bold text-amber-600 uppercase tracking-wider">{post.topic}</span>
                        {' · '}
                        {post.publishedDate}
                        {' · '}
                        {post.readTime}
                      </p>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-amber-600 transition leading-snug">
                        {post.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500 truncate pr-2">{post.author}</span>
                      <span className="font-bold text-slate-900 group-hover:text-amber-600 inline-flex items-center gap-1 shrink-0">
                        <BookOpen className="w-3.5 h-3.5" /> Read Guide
                      </span>
                    </div>
                  </article>
                ))}
              </div>

              {/* Relocated Trade Reference: 3-Step Ordering & Plumbing/Electrical Glossary */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch pt-4">
                <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xs">
                  <div>
                    <h2
                      id="how-to-order"
                      className="text-base sm:text-lg font-black text-slate-900 tracking-tight pb-4 border-b border-slate-100"
                    >
                      How to Order Plumbing and Electrical Materials in 3 Steps?
                    </h2>
                    <ol className="divide-y divide-slate-100">
                      <li className="py-4 flex items-start gap-3.5">
                        <span className="font-mono tabular-nums text-xs font-bold text-amber-600 pt-0.5 shrink-0">
                          01
                        </span>
                        <div className="text-sm text-slate-600 leading-relaxed">
                          <strong className="text-slate-900 font-bold block mb-0.5">
                            Pick materials or upload your slip
                          </strong>
                          Select{' '}
                          <a
                            href="/?category=plumbing#product-catalog"
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectCatalogCategory('plumbing', '');
                            }}
                            className="text-amber-700 font-semibold hover:underline underline-offset-2"
                          >
                            plumbing pipes
                          </a>{' '}
                          or{' '}
                          <a
                            href="/?category=electrical#product-catalog"
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectCatalogCategory('electrical', '');
                            }}
                            className="text-amber-700 font-semibold hover:underline underline-offset-2"
                          >
                            electrical wires
                          </a>
                          , or upload a photo of your handwritten list.
                        </div>
                      </li>
                      <li className="py-4 flex items-start gap-3.5">
                        <span className="font-mono tabular-nums text-xs font-bold text-amber-600 pt-0.5 shrink-0">
                          02
                        </span>
                        <div className="text-sm text-slate-600 leading-relaxed">
                          <strong className="text-slate-900 font-bold block mb-0.5">
                            Set your Hyderabad location
                          </strong>
                          Confirm your site in LB Nagar, Vanasthalipuram, Hastinapuram, or Nagole for
                          live rider ETA.
                        </div>
                      </li>
                      <li className="pt-4 flex items-start gap-3.5">
                        <span className="font-mono tabular-nums text-xs font-bold text-amber-600 pt-0.5 shrink-0">
                          03
                        </span>
                        <div className="text-sm text-slate-600 leading-relaxed">
                          <strong className="text-slate-900 font-bold block mb-0.5">
                            Verify and pay at your doorstep
                          </strong>
                          Check exact sizes and ISI seals when the rider arrives, then pay by Cash or
                          UPI.
                        </div>
                      </li>
                    </ol>
                  </div>
                </div>

                <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xs">
                  <div>
                    <h2
                      id="glossary"
                      className="text-base sm:text-lg font-black text-slate-900 tracking-tight pb-4 border-b border-slate-100"
                    >
                      What Do Common Plumbing and Electrical Terms Mean?
                    </h2>
                    <dl className="divide-y divide-slate-100 text-xs sm:text-sm">
                      <div className="py-3.5 sm:grid sm:grid-cols-12 sm:gap-4">
                        <dt className="sm:col-span-5 font-bold text-slate-900">
                          CPVC (SDR-11 vs SDR-13.5)
                        </dt>
                        <dd className="sm:col-span-7 text-slate-600 mt-1 sm:mt-0 leading-relaxed">
                          Chlorinated PVC pipe rated for hot and cold water up to 93°C. SDR-11 walls
                          hold higher booster-pump pressure than SDR-13.5.
                        </dd>
                      </div>
                      <div className="py-3.5 sm:grid sm:grid-cols-12 sm:gap-4">
                        <dt className="sm:col-span-5 font-bold text-slate-900">FRLS Copper Wire</dt>
                        <dd className="sm:col-span-7 text-slate-600 mt-1 sm:mt-0 leading-relaxed">
                          Flame Retardant Low Smoke insulated cable designed for safe concealed house
                          wiring and reduced toxic smoke during faults.
                        </dd>
                      </div>
                      <div className="py-3.5 sm:grid sm:grid-cols-12 sm:gap-4">
                        <dt className="sm:col-span-5 font-bold text-slate-900">MCB &amp; 30mA RCCB</dt>
                        <dd className="sm:col-span-7 text-slate-600 mt-1 sm:mt-0 leading-relaxed">
                          Circuit breakers where MCB trips on overload or short circuit and 30mA RCCB
                          cuts power immediately on earth leakage.
                        </dd>
                      </div>
                      <div className="pt-3.5 sm:grid sm:grid-cols-12 sm:gap-4">
                        <dt className="sm:col-span-5 font-bold text-slate-900">
                          MABT &amp; FABT Transitions
                        </dt>
                        <dd className="sm:col-span-7 text-slate-600 mt-1 sm:mt-0 leading-relaxed">
                          Brass-threaded male and female adapters used to connect CPVC pipes cleanly to
                          metal angle valves and bathroom mixers.
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>

              {/* Relocated Material Sizing Comparison Matrix */}
              <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
                <div className="px-6 py-4 sm:px-7 sm:py-5 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 id="comparison" className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                    Which CPVC Pipe, UPVC Pipe, or Wire Size Should You Choose?
                  </h2>
                  <span className="text-xs font-medium text-slate-500">
                    ISI-Certified Stock Reference
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                        <th className="py-3 px-6">Material Category</th>
                        <th className="py-3 px-4">Standard / Grade</th>
                        <th className="py-3 px-4">Common Sizes</th>
                        <th className="py-3 px-6">Recommended Use</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {COMPARISON_ROWS.map((row) => (
                        <tr key={row.material} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-6 font-bold text-slate-900 whitespace-nowrap">
                            {row.material}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-slate-600">{row.standard}</td>
                          <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-800 whitespace-nowrap">
                            {row.sizes}
                          </td>
                          <td className="py-3 px-6 text-slate-600">{row.application}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Direct Link to Delivery & Sizing FAQs */}
              <div className="bg-amber-50 border border-amber-200 text-slate-900 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-slate-900">
                    Have Questions About Delivery Times, Pricing, or Exchanges?
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    Read our full FAQ answers covering 15–30 min dispatch, free ₹499+ delivery, and unused size swaps.
                  </p>
                </div>
                <a
                  href="/faqs"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('faqs');
                  }}
                  className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl transition inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0"
                >
                  <span>View All FAQs</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. FAQS PAGE                                              */}
      {/* ========================================================= */}
      {activePage === 'faqs' && (
        <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
              Help &amp; Dispatch Answers
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h1>
            <p className="text-sm text-slate-600">
              Direct answers for plumbers, electricians, builders, and homeowners about 15–30 minute delivery, {CANONICAL_NAP.hoursDisplay} hours, WhatsApp slip ordering, and ₹0 advance billing.
            </p>
          </div>

          {/* Search + Category Filter */}
          <section aria-label="FAQ search and filters" className="space-y-4">
            <h2 className="sr-only">Browse Frequently Asked Questions</h2>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <label htmlFor="faq-search-page" className="sr-only">
                Search frequently asked questions
              </label>
              <input
                id="faq-search-page"
                name="faqSearch"
                type="text"
                value={faqSearch}
                onChange={e => setFaqSearch(e.target.value)}
                placeholder="Search questions (e.g., delivery time, slip upload, COD, exchange)..."
                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <SlidingTabs
              variant="underline"
              ariaLabel="Filter FAQs by category"
              activeId={faqCategory}
              onChange={setFaqCategory}
              items={[
                { id: 'All', label: 'All' },
                { id: 'Delivery & Areas', label: 'Delivery & Areas' },
                { id: 'Ordering & Material List', label: 'Ordering & Material List' },
                { id: 'Pricing & Payment', label: 'Pricing & Payment' },
                { id: 'Returns & Brands', label: 'Returns & Brands' },
              ]}
            />
          </section>

          {/* Accordion List */}
          <section id="faq-answers" aria-label="FAQ answers" className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
            {FAQ_ITEMS.filter(item => {
              const matchesCat = faqCategory === 'All' || item.category === faqCategory;
              const q = faqSearch.trim().toLowerCase();
              const matchesSearch =
                !q ||
                item.question.toLowerCase().includes(q) ||
                item.answer.toLowerCase().includes(q);
              return matchesCat && matchesSearch;
            }).map(item => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="p-5 sm:p-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="w-full flex items-start justify-between gap-4 text-left cursor-pointer"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block mb-1">
                        {item.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        {item.question}
                      </h3>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 mt-1 transition-transform ${
                        isOpen ? 'rotate-180 text-amber-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed pr-6">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </section>

          {/* Direct Support Strip */}
          <section className="bg-amber-50 border border-amber-200 text-slate-900 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-base text-slate-900">Still need help with a specific fitting or site order?</h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Speak directly with our {CANONICAL_NAP.fullAddress} dispatch desk ({CANONICAL_NAP.hoursDisplay}).
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={`tel:${CANONICAL_NAP.phoneE164}`}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl transition flex items-center gap-1.5"
              >
                <Phone className="w-4 h-4" /> Call {CANONICAL_NAP.phoneDisplay}
              </a>
              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer"
              >
                Contact Us Page →
              </button>
            </div>
          </section>
        </article>
      )}

      {/* ========================================================= */}
      {/* 5. CONTACT US PAGE                                        */}
      {/* ========================================================= */}
      {activePage === 'contact' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
              24x7 Jobsite Support &amp; Dispatch Desk
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Contact Minute Materials
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
              Reach our express dispatch supervisor directly for urgent material drops, bulk contractor quotes, or order assistance across Hyderabad.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Direct Dispatch Channels & Hub Address */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-slate-200 text-slate-900 rounded-2xl p-6 space-y-5 shadow-xs">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                    Immediate Jobsite Hotline
                  </p>
                  <h2 className="text-lg font-black text-slate-900 mt-1">Direct Dispatch Channels</h2>
                </div>

                <div className="space-y-3 text-sm">
                  <a
                    href={`tel:${CANONICAL_NAP.phoneE164}`}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-amber-50/60 border border-slate-200 hover:border-amber-300 transition"
                  >
                    <div className="flex items-center gap-3">
                      <CallBadgeIcon className="w-9 h-9 shrink-0" />
                      <div>
                        <span className="text-xs text-slate-500 block">Express Dispatch Phone</span>
                        <span className="font-black text-slate-900">{CANONICAL_NAP.phoneDisplay}</span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-amber-600">Call Now →</span>
                  </a>

                  <a
                    href={CANONICAL_NAP.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-200 hover:border-emerald-300 transition"
                  >
                    <div className="flex items-center gap-3">
                      <WhatsAppBadgeIcon className="w-9 h-9 shrink-0" />
                      <div>
                        <span className="text-xs text-slate-500 block">WhatsApp Slip &amp; Quote Desk</span>
                        <span className="font-black text-slate-900">{CANONICAL_NAP.phoneDisplay}</span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">Chat →</span>
                  </a>

                  <a
                    href={`mailto:${CANONICAL_NAP.email}`}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 transition"
                  >
                    <div className="flex items-center gap-3">
                      <GmailBadgeIcon className="w-9 h-9 shrink-0" />
                      <div>
                        <span className="text-xs text-slate-500 block">Email Support &amp; Bulk Quotes</span>
                        <span className="font-black text-slate-900">{CANONICAL_NAP.email}</span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-blue-600">Email →</span>
                  </a>
                </div>

                <div className="pt-3 border-t border-slate-200">
                  <p className="text-xs font-bold text-slate-700 mb-2.5">Connect with Us:</p>
                  <div className="flex items-center gap-2.5">
                    <a
                      href={CANONICAL_NAP.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl hover:scale-105 active:scale-95 transition-transform shadow-xs"
                      title="WhatsApp"
                      aria-label="WhatsApp"
                    >
                      <WhatsAppBadgeIcon className="w-9 h-9" />
                    </a>
                    <a
                      href="https://www.instagram.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl hover:scale-105 active:scale-95 transition-transform shadow-xs"
                      title="Instagram"
                      aria-label="Instagram"
                    >
                      <InstagramBadgeIcon className="w-9 h-9" />
                    </a>
                    <a
                      href={`tel:${CANONICAL_NAP.phoneE164}`}
                      className="rounded-xl hover:scale-105 active:scale-95 transition-transform shadow-xs"
                      title={`Call ${CANONICAL_NAP.phoneDisplay}`}
                      aria-label="Call Us"
                    >
                      <CallBadgeIcon className="w-9 h-9" />
                    </a>
                    <a
                      href={`mailto:${CANONICAL_NAP.email}`}
                      className="rounded-xl hover:scale-105 active:scale-95 transition-transform shadow-xs"
                      title={`Email (${CANONICAL_NAP.email})`}
                      aria-label="Email via Gmail"
                    >
                      <GmailBadgeIcon className="w-9 h-9" />
                    </a>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-3 text-xs sm:text-sm text-slate-600">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-1" />
                    <div>
                      <strong className="text-slate-900 block">Main Express Hub:</strong>
                      {CANONICAL_NAP.fullAddress}
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-900 block">Dispatch Hours:</strong>
                      Daily: {CANONICAL_NAP.hoursDisplay} (Early-morning &amp; night emergency runs supported)
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenLocationModal}
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm transition cursor-pointer"
                >
                  Check Live Delivery ETA to My Area
                </button>
              </div>
            </div>

            {/* Right Column: Interactive Inquiry / Support Form */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Send a Bulk Quote Request or Support Message
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Our counter team reviews incoming messages immediately and responds by phone or WhatsApp.
              </p>

              {submittedRef ? (
                <div className="mt-6 p-6 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 font-black text-base">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Message Logged with Dispatch Desk</span>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
                    Thank you! Your inquiry reference is <strong className="font-mono">{submittedRef}</strong>. Our hub supervisor will reach out shortly on your provided number.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg transition cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-bold text-slate-700 mb-1">
                        Your Name / Contractor Name *
                      </label>
                      <div className="relative">
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          required
                          value={contactName}
                          onChange={e => setContactName(e.target.value)}
                          placeholder="e.g., Raju Plumbing Works"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                        <FormFieldTick
                          show={contactName.trim().length >= 2}
                          label="Valid name"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-bold text-slate-700 mb-1">
                        Mobile / WhatsApp Number *
                      </label>
                      <div className="relative">
                        <input
                          id="contact-phone"
                          name="phone"
                          type="tel"
                          required
                          value={contactPhone}
                          onChange={e => setContactPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-amber-500"
                        />
                        <FormFieldTick
                          show={/^[6-9]\d{9}$/.test(contactPhone.replace(/\D/g, '').slice(-10))}
                          label="Valid mobile number"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-topic" className="block text-xs font-bold text-slate-700 mb-1">
                        Topic
                      </label>
                      <select
                        id="contact-topic"
                        name="topic"
                        value={contactType}
                        onChange={e => setContactType(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-amber-500"
                      >
                        <option value="bulk_quote">Bulk Contractor / Builder Quote</option>
                        <option value="urgent_dispatch">Urgent Jobsite Material Inquiry</option>
                        <option value="order_support">Existing Order / Size Exchange</option>
                        <option value="partnership">Vendor / Trade Account Inquiry</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="contact-order-id" className="block text-xs font-bold text-slate-700 mb-1">
                        Order / Booking ID (Optional)
                      </label>
                      <input
                        id="contact-order-id"
                        name="orderId"
                        type="text"
                        value={contactOrderId}
                        onChange={e => setContactOrderId(e.target.value)}
                        placeholder="e.g., BK-1001"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700 mb-1">
                      Material Requirements or Message *
                    </label>
                    <div className="relative">
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        required
                        value={contactMessage}
                        onChange={e => setContactMessage(e.target.value)}
                        placeholder="Tell us the site location, required pipe/wire list, or question..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-amber-500"
                      />
                      <FormFieldTick
                        show={contactMessage.trim().length >= 6}
                        label="Message ready"
                        className="absolute right-2.5 top-2.5"
                      />
                    </div>
                  </div>

                  {contactError && (
                    <p className="text-xs font-semibold text-rose-600">{contactError}</p>
                  )}

                  <SendToSentButton
                    status={contactSendStatus}
                    disabled={isSubmittingContact}
                    idleLabel="Submit Message"
                    sendingLabel="Sending to Dispatch..."
                    sentLabel="Message Sent!"
                    className="px-6 py-3 text-xs sm:text-sm"
                  />
                </form>
              )}
            </div>
          </div>

          {/* Embedded FAQs Section inside Contact Us Page */}
          <section className="pt-8 border-t border-slate-200 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
                  Quick Answers Before You Call
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
                  Frequently Asked Questions
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Common questions about 15–30 min jobsite dispatch, text material list ordering, payment modes, and exchanges.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <label htmlFor="faq-search-contact" className="sr-only">
                  Search FAQs
                </label>
                <input
                  id="faq-search-contact"
                  name="contactFaqSearch"
                  type="text"
                  value={faqSearch}
                  onChange={e => setFaqSearch(e.target.value)}
                  placeholder="Search FAQs..."
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3.5 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Category Filter Tabs */}
            <SlidingTabs
              variant="underline"
              ariaLabel="Filter contact FAQs by category"
              activeId={faqCategory}
              onChange={setFaqCategory}
              items={[
                { id: 'All', label: 'All' },
                { id: 'Delivery & Areas', label: 'Delivery & Areas' },
                { id: 'Ordering & Material List', label: 'Ordering & Material List' },
                { id: 'Pricing & Payment', label: 'Pricing & Payment' },
                { id: 'Returns & Brands', label: 'Returns & Brands' },
              ]}
            />

            {/* Expandable FAQ Accordion */}
            <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
              {FAQ_ITEMS.filter(item => {
                const matchesCat = faqCategory === 'All' || item.category === faqCategory;
                const q = faqSearch.trim().toLowerCase();
                const matchesSearch =
                  !q ||
                  item.question.toLowerCase().includes(q) ||
                  item.answer.toLowerCase().includes(q);
                return matchesCat && matchesSearch;
              }).map(item => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className="p-5 sm:p-6">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="w-full flex items-start justify-between gap-4 text-left cursor-pointer"
                    >
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block mb-1">
                          {item.category}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900">
                          {item.question}
                        </h3>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-400 shrink-0 mt-1 transition-transform ${
                          isOpen ? 'rotate-180 text-amber-600' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed pr-6">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
      {/* ========================================================= */}
      {/* 6. PRIVACY POLICY PAGE                                    */}
      {/* ========================================================= */}
      {activePage === 'privacy' && (
        <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6 shadow-xs">
            <div className="border-b border-slate-200 pb-5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Customer Data &amp; Privacy
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Privacy Policy — Minute Materials
              </h1>
              <p className="text-xs text-slate-500">
                Last updated <time dateTime="2026-12-13">December 13, 2026</time> · Hyderabad, Telangana
              </p>
            </div>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">1. Information We Collect</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Minute Materials collects only the details needed to deliver your plumbing,
                electrical, fan, and lighting orders accurately: your contact name, phone or
                WhatsApp number, delivery address or GPS pin, and any handwritten material slip you
                voluntarily upload.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">2. How We Use Order Details</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Order details are used strictly for verifying item sizes, dispatching riders from
                our Chinthalkunta / LB Nagar hub, providing WhatsApp order updates, and handling
                warranty or size exchanges. We do not sell customer phone numbers to third-party
                marketers.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">3. Browser Storage &amp; Location</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Your shopping cart and selected delivery area are saved locally in your browser so
                items stay ready if you refresh the page. Location coordinates are fetched only when
                you tap Detect My Location inside checkout or the delivery selector.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">4. Privacy Contact</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                For data removal or invoice queries, contact our dispatch desk at{' '}
                <a href={`tel:${CANONICAL_NAP.phoneE164}`} className="text-amber-700 font-bold hover:underline">
                  {CANONICAL_NAP.phoneDisplay}
                </a>{' '}
                or email{' '}
                <a href={`mailto:${CANONICAL_NAP.email}`} className="text-amber-700 font-bold hover:underline">
                  {CANONICAL_NAP.email}
                </a>
                .
              </p>
            </section>
          </div>
        </article>
      )}

      {/* ========================================================= */}
      {/* 7. TERMS OF SERVICE & EXCHANGE POLICY PAGE                */}
      {/* ========================================================= */}
      {activePage === 'terms' && (
        <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6 shadow-xs">
            <div className="border-b border-slate-200 pb-5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Service &amp; Exchange Terms
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Terms of Service &amp; Exchange Policy
              </h1>
              <p className="text-xs text-slate-500">
                Effective <time dateTime="2026-12-13">December 13, 2026</time> · Minute Materials
              </p>
            </div>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">1. Express Dispatch &amp; Pricing</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Orders placed daily between {CANONICAL_NAP.hoursDisplay} qualify for 15–30 minute local dispatch
                from {CANONICAL_NAP.fullAddress} across LB Nagar, Vanasthalipuram, Hastinapuram, Nagole, Kothapet, and nearby areas.
                Cart totals of ₹499 or more receive free delivery. Cash on Delivery and UPI at
                doorstep are accepted on standard orders.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">2. Doorstep Open-Box Verification</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Customers and technicians can inspect pipe diameters, wire gauges, fittings, fans,
                and lights at delivery before completing payment. Damaged or mismatched items may be
                returned immediately with the rider at zero charge.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-black text-slate-900">3. Size Exchanges &amp; Warranty</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Unused, uncut, and undamaged fittings, switches, or accessories in original sealed
                condition may be exchanged for alternate sizes on our next rider run or at our
                Chinthalkunta hub. Manufacturer warranties apply directly to genuine ISI brand
                stock from Ashirvad, Polycab, Anchor, Cera, Maru, and Sudhakar.
              </p>
            </section>
          </div>
        </article>
      )}
    </div>
  );
};

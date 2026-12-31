import type { CompanyPageId } from '../components/CompanyPages';
import { CANONICAL_NAP } from '../data/seoContent';
import { DEFAULT_CATEGORIES, getCategoryDisplayName } from '../data/categories';
import type { CategoryConfig, Product } from '../types';

export const SITE_URL = CANONICAL_NAP.siteUrl;
export const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const NOINDEX_FOLLOW_ROBOTS = 'noindex, follow';

export interface RouteMeta {
  title: string;
  description: string;
  canonicalPath: string;
  robots?: string;
}

export const ROUTE_META: Record<CompanyPageId, RouteMeta> = {
  home: {
    title: 'Plumbing, Electrical & Hardware LB Nagar | Minute Materials',
    description:
      '15–30 min express delivery of Ashirvad pipes, Polycab wires, Anchor switches & hardware tools in LB Nagar & nearby 5 km areas, plus bulk supply across all of Hyderabad. Call +91 83328 69926.',
    canonicalPath: '/',
  },
  about: {
    title: 'About Us | Minute Materials',
    description:
      'Meet Minute Materials—our story, Chinthalkunta Check Post dispatch hub in Hyderabad, 6 AM–11 PM operating promise, and zero-advance ordering standards.',
    canonicalPath: '/about',
  },
  categories: {
    title: 'Plumbing, Electrical & Hardware Categories | Minute Materials',
    description:
      'Browse active categories: CPVC/UPVC pipes, brass fittings, FRLS copper wires, modular switches, MCBs & tools stocked for 15–30 min Hyderabad delivery.',
    canonicalPath: '/categories',
  },
  blog: {
    title: 'Pipe & Wire Buying Guides | Minute Materials',
    description:
      'Read contractor notes on CPVC vs UPVC pipe sizing, FRLS wire gauges, MCB/RCCB breakers, and rapid jobsite replenishment across Hyderabad.',
    canonicalPath: '/blog',
  },
  faqs: {
    title: 'Delivery & Order FAQs | Minute Materials',
    description:
      'Direct answers on 15–30 min delivery ETAs, 6 AM–11 PM hours, WhatsApp slip ordering, ₹0 advance UPI-on-delivery, and unused pipe size exchanges.',
    canonicalPath: '/faqs',
  },
  contact: {
    title: 'Contact Minute Materials | +91 83328 69926',
    description:
      'Call +91 83328 69926, WhatsApp, or email minutematerials@gmail.com for Chinthalkunta / LB Nagar Ring Road dispatch and bulk contractor quotes.',
    canonicalPath: '/contact',
  },
  privacy: {
    title: 'Privacy Policy | Minute Materials',
    description:
      'Read how Minute Materials handles order phone numbers, delivery addresses, material lists, and local cart preferences in Hyderabad.',
    canonicalPath: '/privacy-policy',
  },
  terms: {
    title: 'Terms & Exchange Policy | Minute Materials',
    description:
      'Review Minute Materials 15–30 minute delivery terms, free ₹499+ shipping, open-box check, Cash/UPI at gate, and unused size exchanges.',
    canonicalPath: '/terms',
  },
};

export interface CategorySeoInfo {
  title: string;
  description: string;
  h1: string;
  intro: string;
  canonicalPath: string;
  robots: string;
  isEmpty: boolean;
  faqs: Array<{ question: string; answer: string }>;
}

const CATEGORY_INTROS: Record<string, { h1: string; intro: string; title: string }> = {
  plumbing: {
    title: 'Plumbing Materials in LB Nagar & Hyderabad | Minute Materials',
    h1: 'Plumbing Materials in LB Nagar, Hyderabad',
    intro:
      'Shop genuine ISI-certified Ashirvad, Sudhakar, and Cera CPVC (SDR-11/13.5), UPVC, and SWR pipes, brass MTA/FTA fittings, valves, taps, and sanitaryware—15–30 min express delivery across LB Nagar, Vanasthalipuram, Hastinapuram, Nagole, Kothapet & Uppal, plus bulk plumbing orders across all of Hyderabad.',
  },
  electrical: {
    title: 'Electrical Materials in LB Nagar & Hyderabad | Minute Materials',
    h1: 'Electrical Materials in LB Nagar, Hyderabad',
    intro:
      'Order authorized Polycab FRLS copper wires (0.75 to 6.0 sq mm), Anchor by Panasonic modular switches & sockets, MCBs, 30mA RCCBs, DB boxes, and Maru PVC conduits—15–30 min express delivery near LB Nagar and same-day bulk electrical supply across Hyderabad.',
  },
  tools: {
    title: 'Hardware & Tools in LB Nagar & Hyderabad | Minute Materials',
    h1: 'Hardware & Technician Tools in LB Nagar, Hyderabad',
    intro:
      'Stock up on trade-grade voltage testers, pliers, pipe wrenches, screwdrivers, POP drywall screws, wall plugs, SDS drill bits, cutting wheels, Teflon tapes, M-Seal, and solvent cements—delivered in 15–30 min in LB Nagar and bulk supplied across Hyderabad.',
  },
  fans: {
    title: 'Ceiling & Exhaust Fans in LB Nagar | Minute Materials',
    h1: 'Ceiling, Exhaust & Table Fans in LB Nagar, Hyderabad',
    intro:
      'High-speed ceiling fans, kitchen/bathroom exhaust fans, table fans, and pedestal fans are currently being onboarded to our live Hyderabad catalog. Order directly on WhatsApp (+91 83328 69926) for instant stock check and dispatch.',
  },
  lights: {
    title: 'LED Lights & Bulbs in LB Nagar | Minute Materials',
    h1: 'LED Lights, Tube Lights & Bulbs in LB Nagar, Hyderabad',
    intro:
      'LED tube lights, bulbs, bed lamps, and decorative lighting fixtures are currently being onboarded to our live Hyderabad catalog. Send your requirement on WhatsApp (+91 83328 69926) for immediate availability and dispatch.',
  },
};

export function getCategorySeoInfo(
  categoryId: string,
  categories: CategoryConfig[] = DEFAULT_CATEGORIES,
  products: Product[] = []
): CategorySeoInfo {
  const norm = (categoryId || '').toLowerCase().trim();
  const displayName = getCategoryDisplayName(norm, categories);
  const count = products.filter(
    (p) => (p.category || '').toLowerCase().trim() === norm
  ).length;
  const isEmpty = count === 0;

  const preset = CATEGORY_INTROS[norm];

  const intro =
    preset?.intro ||
    (isEmpty
      ? `${displayName} items are coming soon to our online catalog. Send your list via WhatsApp (+91 83328 69926) for immediate stock check and 15–30 minute Hyderabad dispatch.`
      : `Shop genuine ISI-certified ${displayName.toLowerCase()} materials and trade accessories with verified sizes, 15–30 minute express dispatch across LB Nagar, and bulk supply across Hyderabad.`);

  const h1 = isEmpty
    ? `${displayName} — Coming Soon`
    : preset?.h1 || `${displayName} Materials in LB Nagar, Hyderabad`;

  const title = isEmpty
    ? `${displayName} — Coming Soon | Minute Materials`
    : preset?.title || `${displayName} Materials in LB Nagar & Hyderabad | Minute Materials`;

  const description = isEmpty
    ? `${displayName} catalog is coming soon at Minute Materials Hyderabad. Order now via WhatsApp slip at +91 83328 69926.`
    : intro.slice(0, 158);

  const faqs = [
    {
      question: `How fast are ${displayName.toLowerCase()} materials delivered near LB Nagar?`,
      answer: `Standard ${displayName.toLowerCase()} items dispatch from our Chinthalkunta Check Post / LB Nagar hub in 15–30 minutes across LB Nagar, Vanasthalipuram, Hastinapuram, Nagole, Kothapet, Dilsukhnagar, Mansoorabad, Hayathnagar, Uppal, and nearby 5 km neighborhoods (6:00 AM – 11:00 PM IST daily).`,
    },
    {
      question: `Can contractors order bulk ${displayName.toLowerCase()} supplies across Hyderabad?`,
      answer: `Yes. Send your BOQ or handwritten slip on WhatsApp (${CANONICAL_NAP.phoneDisplay}) for wholesale ${displayName.toLowerCase()} pricing and same-day mini-truck delivery to Madhapur, Gachibowli, Kondapur, Kukatpally, Banjara Hills, Secunderabad, Miyapur, and every area in Hyderabad.`,
    },
    {
      question: `Do I need to login or pay advance to order ${displayName.toLowerCase()} items?`,
      answer: `No login and ₹0 online advance required for standard orders. Add items to cart, call ${CANONICAL_NAP.phoneDisplay}, or WhatsApp your slip, inspect items at your gate, and pay via UPI or Cash on delivery.`,
    },
  ];

  return {
    title,
    description,
    h1,
    intro,
    canonicalPath: `/?category=${encodeURIComponent(norm)}`,
    robots: isEmpty ? NOINDEX_FOLLOW_ROBOTS : DEFAULT_ROBOTS,
    isEmpty,
    faqs,
  };
}

export function resolvePageFromPath(pathname: string): CompanyPageId {
  const clean = (pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
  if (clean === '/about' || clean === '/about-us') return 'about';
  if (clean === '/categories') return 'categories';
  if (clean === '/blog') return 'blog';
  if (clean === '/faqs' || clean === '/faq') return 'faqs';
  if (clean === '/contact' || clean === '/contact-us') return 'contact';
  if (clean === '/privacy-policy' || clean === '/privacy') return 'privacy';
  if (clean === '/terms' || clean === '/terms-of-service') return 'terms';
  return 'home';
}

export const PAGE_PATHS: Record<CompanyPageId, string> = {
  home: '/',
  about: '/about',
  categories: '/categories',
  blog: '/blog',
  faqs: '/faqs',
  contact: '/contact',
  privacy: '/privacy-policy',
  terms: '/terms',
};

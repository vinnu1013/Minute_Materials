import type { CompanyPageId } from '../components/CompanyPages';
import { CANONICAL_NAP } from '../data/seoContent';
import { DELIVERY_ZONES, getDeliveryZoneBySlug } from '../data/deliveryZones';
import { DEFAULT_CATEGORIES, getCategoryDisplayName } from '../data/categories';
import { SEO_LANDING_PAGES, getSeoLandingBySlug, resolveSeoLandingFromPath } from '../data/seoLandingPages';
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
      '15–30 min delivery of Ashirvad pipes, Polycab wires, Anchor switches & hardware in LB Nagar 5 km radius, plus bulk supply across Hyderabad. Call +91 83328 69926.',
    canonicalPath: '/',
  },
  about: {
    title: 'About Us | Minute Materials',
    description:
      'Meet Minute Materials—our story, Chinthalkunta Check Post dispatch hub in Hyderabad, 6 AM–11 PM operating promise, and zero-advance ordering standards.',
    canonicalPath: '/about',
  },
  categories: {
    title: 'Plumbing, Electrical & Hardware Categories',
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
  intro: string;
  canonicalPath: string;
  robots: string;
  isEmpty: boolean;
}

const CATEGORY_INTROS: Record<string, string> = {
  plumbing:
    'Genuine ISI-certified Ashirvad, Sudhakar, and Cera CPVC (SDR-11/13.5), UPVC, and SWR pipes, brass MTA/FTA fittings, valves, and sanitaryware—stocked for 15–30 minute Hyderabad dispatch from our Chinthalkunta / LB Nagar Ring Road hub.',
  electrical:
    'Authorized Polycab FRLS copper wires (0.75 to 6.0 sq mm), Anchor by Panasonic modular switches and sockets, MCBs, 30mA RCCBs, DB enclosures, and Maru PVC conduits—dispatched in 15–30 minutes across LB Nagar, Vanasthalipuram, and nearby zones.',
  tools:
    'Trade-grade technician hand tools, voltage testers, pipe wrenches, spanners, POP drywall screws, wall plugs, SDS drill bits, cutting wheels, Teflon tapes, M-Seal, and solvent cements—ready for 15–30 minute site-gate delivery across Hyderabad.',
  fans:
    'Ceiling fans, exhaust fans, table fans, and portable fans are currently being onboarded to our live Hyderabad inventory. Order directly via WhatsApp slip (+91 83328 69926) for instant stock check and dispatch.',
  lights:
    'LED tube lights, bulbs, bed lamps, and decorative lighting fixtures are currently being onboarded to our live Hyderabad inventory. Send your requirement via WhatsApp slip (+91 83328 69926) for immediate availability and dispatch.',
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

  const customIntro =
    CATEGORY_INTROS[norm] ||
    (isEmpty
      ? `${displayName} items are coming soon to our online catalog. Send your list via WhatsApp (+91 83328 69926) for immediate stock check and 15–30 minute Hyderabad dispatch.`
      : `Shop genuine ISI-certified ${displayName.toLowerCase()} materials and trade accessories with verified sizes and 15–30 minute express dispatch across LB Nagar, Vanasthalipuram, and Hyderabad.`);

  const title = isEmpty
    ? `${displayName} — Coming Soon | Minute Materials`
    : `${displayName} Materials in LB Nagar | Minute Materials`;

  const description = isEmpty
    ? `${displayName} catalog is coming soon at Minute Materials Hyderabad. Order now via WhatsApp slip at +91 83328 69926.`
    : customIntro.slice(0, 158);

  return {
    title,
    description,
    intro: customIntro,
    canonicalPath: `/?category=${encodeURIComponent(norm)}`,
    robots: isEmpty ? NOINDEX_FOLLOW_ROBOTS : DEFAULT_ROBOTS,
    isEmpty,
  };
}

export function getDeliveryZoneMeta(slug: string): RouteMeta | null {
  const zone = getDeliveryZoneBySlug(slug);
  if (!zone) return null;
  return {
    title: zone.metaTitle,
    description: zone.metaDescription,
    canonicalPath: `/delivery/${zone.slug}`,
    robots: DEFAULT_ROBOTS,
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

export function getSeoLandingMeta(slug: string): RouteMeta | null {
  const page = getSeoLandingBySlug(slug);
  if (!page) return null;
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    canonicalPath: page.path,
    robots: DEFAULT_ROBOTS,
  };
}

export { DELIVERY_ZONES, SEO_LANDING_PAGES, resolveSeoLandingFromPath };

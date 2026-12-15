import type { CompanyPageId } from '../components/CompanyPages';

export const SITE_URL = 'https://www.minutematerials.online';

export interface RouteMeta {
  title: string;
  description: string;
  canonicalPath: string;
}

export const ROUTE_META: Record<CompanyPageId, RouteMeta> = {
  home: {
    title: 'Plumbing, Electrical, Fans & Lights | Minute Materials',
    description:
      'Shop Ashirvad plumbing pipes, fittings, electrical wires, fans & LED lights in LB Nagar & Vanasthalipuram. 15-min delivery. Call 8332869926.',
    canonicalPath: '/',
  },
  about: {
    title: 'About Minute Materials | LB Nagar Hardware Hub',
    description:
      'Learn about Minute Materials at Chinthalkunta and LB Nagar Ring Road. 15-30 minute delivery of ISI plumbing pipes, electrical wires, fans & lights.',
    canonicalPath: '/about',
  },
  categories: {
    title: 'Plumbing, Electrical, Fans & Lights | Categories',
    description:
      'Browse CPVC/UPVC pipes, brass fittings, FRLS copper wires, modular switches, ceiling fans & LED lights stocked for 15-min Hyderabad delivery.',
    canonicalPath: '/categories',
  },
  blog: {
    title: 'Pipe & Wire Buying Guides | Minute Materials',
    description:
      'Read contractor notes on CPVC vs UPVC pipe sizing, FRLS wire gauges, MCB/RCCB breakers, and rapid jobsite replenishment in Hyderabad.',
    canonicalPath: '/blog',
  },
  faqs: {
    title: 'Delivery & Order FAQs | Minute Materials',
    description:
      'Answers on 15-30 minute delivery areas, handwritten contractor slip upload, free shipping above Rs. 499, Cash/UPI at gate, and size exchanges.',
    canonicalPath: '/faqs',
  },
  contact: {
    title: 'Contact Minute Materials | Dispatch 8332869926',
    description:
      'Call +91 8332869926 or WhatsApp Minute Materials near Chinthalkunta / LB Nagar Ring Road, Hyderabad for express delivery or bulk contractor quotes.',
    canonicalPath: '/contact',
  },
  privacy: {
    title: 'Privacy Policy | Minute Materials',
    description:
      'Read how Minute Materials handles order phone numbers, delivery addresses, handwritten material slips, and local cart preferences in Hyderabad.',
    canonicalPath: '/privacy-policy',
  },
  terms: {
    title: 'Terms & Exchange Policy | Minute Materials',
    description:
      'Review Minute Materials 15-30 minute delivery terms, free shipping threshold, doorstep open-box check, Cash/UPI payment, and unused size exchanges.',
    canonicalPath: '/terms',
  },
};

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

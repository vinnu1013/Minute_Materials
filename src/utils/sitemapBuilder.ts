import type { Product } from '../types';
import { HYDERABAD_LOCATIONS } from '../data/locations';
import { SEO_LANDING_PAGES } from '../data/seoLandingPages';
import { CANONICAL_NAP } from '../data/seoContent';
import { getCanonicalProductPath } from './productSeo';
import { groupProductsByBaseName } from './productGrouping';

function escapeXml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface SitemapUrlEntry {
  loc: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: string;
  images?: Array<{ loc: string; title: string }>;
}

export function buildSitemapEntries(
  products: Product[],
  lastmod = new Date().toISOString().split('T')[0]
): SitemapUrlEntry[] {
  const baseUrl = CANONICAL_NAP.siteUrl;
  const entries: SitemapUrlEntry[] = [
    {
      loc: `${baseUrl}/`,
      lastmod,
      changefreq: 'daily',
      priority: '1.0',
      images: [
        {
          loc: `${baseUrl}/logo.webp`,
          title: 'Minute Materials Logo - Plumbing, Electrical & Hardware in LB Nagar, Hyderabad',
        },
        {
          loc: `${baseUrl}/og-banner.jpg`,
          title: 'Minute Materials Express Supply Store - LB Nagar & Hyderabad',
        },
      ],
    },
  ];

  // 5 Dedicated Category, Service & Bulk Landing Pages (priority 0.9)
  for (const page of SEO_LANDING_PAGES) {
    entries.push({
      loc: `${baseUrl}${page.path}`,
      lastmod,
      changefreq: 'weekly',
      priority: '0.9',
    });
  }

  // All Tier 1 (17 Express) & Tier 2 (20 Bulk) Hyderabad Location Pages (priority 0.8)
  for (const loc of HYDERABAD_LOCATIONS) {
    entries.push({
      loc: `${baseUrl}/locations/${loc.slug}`,
      lastmod,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  // Core informational pages (About kept modest to avoid cannibalizing product searches)
  const infoPages: Array<{ path: string; changefreq: SitemapUrlEntry['changefreq']; priority: string }> = [
    { path: '/categories', changefreq: 'weekly', priority: '0.8' },
    { path: '/faqs', changefreq: 'weekly', priority: '0.75' },
    { path: '/blog', changefreq: 'weekly', priority: '0.75' },
    { path: '/contact', changefreq: 'monthly', priority: '0.7' },
    { path: '/about', changefreq: 'monthly', priority: '0.6' },
    { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
    { path: '/terms', changefreq: 'yearly', priority: '0.3' },
  ];
  for (const p of infoPages) {
    entries.push({
      loc: `${baseUrl}${p.path}`,
      lastmod,
      changefreq: p.changefreq,
      priority: p.priority,
    });
  }

  // Every canonical in-stock Product Page (/products/[category]/[product-slug], priority 0.7)
  const inStock = products.filter(
    (p) => p && p.id && p.stockStatus !== 'out_of_stock'
  );
  const groups = groupProductsByBaseName(inStock);
  const seenUrls = new Set<string>();
  for (const grp of groups) {
    const canonicalProd =
      grp.variants.find((v) => Number(v.price) > 0 && v.stockStatus !== 'out_of_stock') ||
      grp.variants[0];
    if (!canonicalProd) continue;
    const loc = `${baseUrl}${getCanonicalProductPath(canonicalProd)}`;
    if (seenUrls.has(loc)) continue;
    seenUrls.add(loc);
    entries.push({
      loc,
      lastmod,
      changefreq: 'daily',
      priority: '0.7',
    });
  }

  return entries;
}

export function buildSitemapXml(
  products: Product[],
  lastmod = new Date().toISOString().split('T')[0]
): string {
  const entries = buildSitemapEntries(products, lastmod);
  const body = entries
    .map((u) => {
      const imgs = u.images?.length
        ? '\n' +
          u.images
            .map(
              (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
    </image:image>`
            )
            .join('\n')
        : '';
      return `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${imgs}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
${body}
</urlset>
`;
}

import type { CategoryConfig, Product } from '../types';
import { DEFAULT_CATEGORIES } from '../data/categories';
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
  lastmod = new Date().toISOString().split('T')[0],
  categories: CategoryConfig[] = DEFAULT_CATEGORIES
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

  // Active non-empty catalog category views (uses real category div — no separate pages)
  const inStock = products.filter((p) => p && p.id && p.stockStatus !== 'out_of_stock');
  const countByCat = new Map<string, number>();
  for (const p of inStock) {
    const cid = String(p.category || '').toLowerCase().trim();
    if (cid) countByCat.set(cid, (countByCat.get(cid) || 0) + 1);
  }
  for (const cat of categories) {
    const cid = String(cat.id || '').toLowerCase().trim();
    if (!cid || cid === 'all') continue;
    if ((countByCat.get(cid) || 0) === 0) continue;
    entries.push({
      loc: `${baseUrl}/?category=${encodeURIComponent(cid)}`,
      lastmod,
      changefreq: 'daily',
      priority: '0.9',
    });
  }

  // Core informational pages
  const infoPages: Array<{
    path: string;
    changefreq: SitemapUrlEntry['changefreq'];
    priority: string;
  }> = [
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

  // Every canonical in-stock Product Page (/products/[category]/[product-slug], priority 0.8)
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
    const rawImg = canonicalProd.image || canonicalProd.images?.[0];
    const absImg = rawImg
      ? rawImg.startsWith('http')
        ? rawImg
        : `${baseUrl}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`
      : undefined;
    entries.push({
      loc,
      lastmod,
      changefreq: 'daily',
      priority: '0.8',
      images: absImg
        ? [{ loc: absImg, title: `${canonicalProd.name} - Minute Materials Hyderabad` }]
        : undefined,
    });
  }

  return entries;
}

export function buildSitemapXml(
  products: Product[],
  lastmod = new Date().toISOString().split('T')[0],
  categories: CategoryConfig[] = DEFAULT_CATEGORIES
): string {
  const entries = buildSitemapEntries(products, lastmod, categories);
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

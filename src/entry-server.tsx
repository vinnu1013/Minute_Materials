import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { buildCompiledInitialProducts } from './admin/compiledCatalog';
import { ADMIN_CATEGORIES } from './admin/categories';
import type { Product } from './types';
import { groupProductsByBaseName, getProductGroupKey } from './utils/productGrouping';
import {
  DEFAULT_ROBOTS,
  NOINDEX_FOLLOW_ROBOTS,
  ROUTE_META,
  SITE_URL,
  getCategorySeoInfo,
  resolvePageFromPath,
} from './utils/seoMeta';
import { CANONICAL_NAP, FAQ_ITEMS } from './data/seoContent';
import { TIER_1_LOCATIONS, TIER_2_LOCATIONS } from './data/locations';
import { HOME_FAQS } from './components/HomeAeoGeoGuide';
import {
  buildProductJsonLdObject,
  buildProductSeoMetadata,
  findProductFromSeoPath,
  getCanonicalProductPath,
} from './utils/productSeo';
import { buildSitemapXml } from './utils/sitemapBuilder';
import { getCategoryDisplayName } from './data/categories';

export const ACTIVE_CATEGORY_IDS: string[] = (() => {
  const allProducts = buildCompiledInitialProducts();
  const inStockCats = new Set(
    allProducts
      .filter((p) => p && p.id && p.stockStatus !== 'out_of_stock')
      .map((p) => String(p.category || '').toLowerCase().trim())
      .filter(Boolean)
  );
  return ADMIN_CATEGORIES.map((c) => c.id.toLowerCase().trim()).filter(
    (id) => id && id !== 'all' && inStockCats.has(id)
  );
})();

export function generateStaticSitemapXml(): string {
  return buildSitemapXml(
    buildCompiledInitialProducts(),
    new Date().toISOString().split('T')[0],
    ADMIN_CATEGORIES
  );
}

export interface SsrRenderResult {
  appHtml: string;
  productJsonLd: string;
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogImage?: string;
}

export interface ProductPrerenderEntry extends SsrRenderResult {
  routePath: string;
}

function escapeAttr(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolveAbsoluteImg(imgPath?: string): string {
  const path = imgPath || '/logo.webp';
  return path.startsWith('http')
    ? path
    : `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

function cleanDescription(text?: string): string {
  return (text || '').replace(/\s*Search terms:[\s\S]*$/i, '').trim();
}

function buildItemListNode(products: Product[], listName: string, listUrl: string) {
  const groups = groupProductsByBaseName(products);
  const picked: Product[] = [];
  for (const grp of groups) {
    const priced = grp.variants.find(
      (v) => Number(v.price) > 0 && v.stockStatus !== 'out_of_stock'
    );
    if (priced) picked.push(priced);
    if (picked.length >= 30) break;
  }

  return {
    '@type': 'ItemList',
    name: listName,
    url: listUrl,
    numberOfItems: picked.length,
    itemListElement: picked.map((prod, idx) => {
      const productUrl = `${SITE_URL}${getCanonicalProductPath(prod)}`;
      return {
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Product',
          name: prod.name,
          url: productUrl,
          image: resolveAbsoluteImg(prod.image || prod.images?.[0]),
          sku: prod.sku || prod.id,
          description:
            cleanDescription(prod.description) ||
            `${prod.name} available with 15–30 minute express delivery in LB Nagar, Vanasthalipuram & bulk supply across Hyderabad.`,
          ...(prod.brand ? { brand: { '@type': 'Brand', name: prod.brand } } : {}),
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: Number(prod.price).toFixed(2),
            availability:
              prod.stockStatus === 'out_of_stock'
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            url: productUrl,
          },
        },
      };
    }),
  };
}

function buildHomeGraphJsonLd(products: Product[]): string {
  const listUrl = `${SITE_URL}/`;
  const allAreas = [
    ...TIER_1_LOCATIONS.map((l) => ({
      '@type': 'Place',
      name: `${l.name}, Hyderabad (15–30 Min Express)`,
    })),
    ...TIER_2_LOCATIONS.map((l) => ({
      '@type': 'Place',
      name: `${l.name}, Hyderabad (Bulk Supply)`,
    })),
    { '@type': 'City', name: 'Hyderabad' },
  ];

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'HardwareStore',
        '@id': `${SITE_URL}/#service-areas`,
        name: CANONICAL_NAP.brandName,
        url: listUrl,
        telephone: CANONICAL_NAP.phoneE164,
        areaServed: allAreas,
      },
      buildItemListNode(
        products,
        'Minute Materials Express Plumbing, Electrical & Hardware Catalog',
        listUrl
      ),
      {
        '@type': 'FAQPage',
        url: listUrl,
        mainEntity: HOME_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    ],
  };

  return JSON.stringify(graph).replace(/</g, '\\u003c');
}

function buildCategoryGraphJsonLd(
  products: Product[],
  categoryId: string,
  listName: string,
  listUrl: string,
  faqs: Array<{ question: string; answer: string }>
): string {
  const displayName = getCategoryDisplayName(categoryId, ADMIN_CATEGORIES);
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: displayName, item: listUrl },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: listName,
        url: listUrl,
        mainEntity: buildItemListNode(products, listName, listUrl),
      },
      {
        '@type': 'FAQPage',
        url: listUrl,
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    ],
  };
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}

function buildProductDetailJsonLd(product: Product, canonicalUrl: string): string {
  const schema = buildProductJsonLdObject(product, canonicalUrl, ADMIN_CATEGORIES);
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

function buildFaqJsonLd(): string {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: `${SITE_URL}/faqs`,
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

function resolveCanonicalProduct(product: Product, allProducts: Product[]): Product {
  const targetKey = getProductGroupKey(product);
  const siblings = allProducts.filter((p) => getProductGroupKey(p) === targetKey);
  if (siblings.length <= 1) return product;
  return (
    siblings.find((s) => s.stockStatus !== 'out_of_stock' && Number(s.price) > 0) ||
    siblings[0] ||
    product
  );
}

function buildProductFallbackHtml(product: Product, canonicalUrl: string): string {
  const categoryName = getCategoryDisplayName(product.category, ADMIN_CATEGORIES);
  const catId = encodeURIComponent((product.category || '').toLowerCase().trim() || 'plumbing');
  const desc =
    cleanDescription(product.description) ||
    `${product.name} available with 15–30 minute express delivery near LB Nagar and same-day bulk supply across all of Hyderabad.`;
  const imgUrl = resolveAbsoluteImg(product.image || product.images?.[0]);
  const priceText = Number(product.price) > 0 ? `₹${Number(product.price).toLocaleString('en-IN')}` : 'Price on request';
  const waText = encodeURIComponent(
    `Hi Minute Materials, I want to order ${product.name} (SKU: ${product.sku || product.id}). Please confirm stock & delivery ETA.`
  );
  const stockText = product.stockStatus === 'out_of_stock' ? 'Out of Stock' : 'In Stock — Ready for Express Dispatch';

  return `<main data-seo-fallback="true" style="max-width:960px;margin:0 auto;padding:24px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:16px">
    <a href="/">Home</a> &rsaquo; <a href="/?category=${catId}">${escapeHtmlText(categoryName)}</a> &rsaquo; <span>${escapeHtmlText(product.name)}</span>
  </nav>
  <article>
    <img src="${escapeAttr(imgUrl)}" alt="${escapeAttr(product.name)}" width="360" height="360" style="max-width:100%;height:auto;border-radius:12px;border:1px solid #e2e8f0" />
    <h1 style="font-size:26px;font-weight:800;margin:16px 0 8px">${escapeHtmlText(product.name)}</h1>
    <p style="font-size:14px;color:#475569;margin:0 0 8px">
      ${product.brand ? `Brand: <strong>${escapeHtmlText(product.brand)}</strong> · ` : ''}SKU: ${escapeHtmlText(product.sku || product.id)} · ${escapeHtmlText(stockText)}
    </p>
    <p style="font-size:22px;font-weight:900;color:#b45309;margin:8px 0 12px">${escapeHtmlText(priceText)}${product.unit ? ` / ${escapeHtmlText(product.unit)}` : ''}</p>
    <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 16px">${escapeHtmlText(desc)}</p>
    <p style="font-size:13px;color:#475569;margin:0 0 16px">
      15–30 min express delivery near Chinthalkunta / LB Nagar (Vanasthalipuram, Hastinapuram, Nagole, Kothapet, Dilsukhnagar, Mansoorabad, Hayathnagar, Uppal). Same-day bulk orders across all of Hyderabad. No login · ₹0 advance.
    </p>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      <a href="${CANONICAL_NAP.whatsappUrl}?text=${waText}" rel="noopener noreferrer" style="background:#059669;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:700">Order on WhatsApp</a>
      <a href="tel:${CANONICAL_NAP.phoneE164}" style="background:#0f172a;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:700">Call ${escapeHtmlText(CANONICAL_NAP.phoneDisplay)}</a>
      <a href="${escapeAttr(canonicalUrl)}" style="color:#475569;padding:10px 0;text-decoration:underline">${escapeHtmlText(product.name)}</a>
    </div>
  </article>
</main>`;
}

export function getProductPrerenderEntries(): ProductPrerenderEntry[] {
  const allProducts = buildCompiledInitialProducts();
  const inStock = allProducts.filter((p) => p && p.id && p.stockStatus !== 'out_of_stock');
  const groups = groupProductsByBaseName(inStock);
  const seenPaths = new Set<string>();
  const entries: ProductPrerenderEntry[] = [];

  for (const grp of groups) {
    const canonicalProd =
      grp.variants.find((v) => Number(v.price) > 0 && v.stockStatus !== 'out_of_stock') ||
      grp.variants[0];
    if (!canonicalProd) continue;
    const routePath = getCanonicalProductPath(canonicalProd);
    if (seenPaths.has(routePath)) continue;
    seenPaths.add(routePath);

    const meta = buildProductSeoMetadata(canonicalProd, canonicalProd, ADMIN_CATEGORIES);
    const productJsonLd = buildProductDetailJsonLd(canonicalProd, meta.canonicalUrl);
    entries.push({
      routePath,
      title: meta.title,
      description: meta.description,
      canonicalUrl: meta.canonicalUrl,
      ogImage: meta.ogImage,
      robots: DEFAULT_ROBOTS,
      productJsonLd,
      appHtml: buildProductFallbackHtml(canonicalProd, meta.canonicalUrl),
    });
  }

  return entries;
}

export function renderRoute(url: string): SsrRenderResult {
  const rawUrl = url || '/';
  const [rawPath, rawQuery = ''] = rawUrl.split('#')[0].split('?');
  const pathname = rawPath || '/';
  const params = new URLSearchParams(rawQuery);
  const categoryParam = (params.get('category') || '').toLowerCase().trim();
  const allProducts = buildCompiledInitialProducts();

  let title = ROUTE_META.home.title;
  let description = ROUTE_META.home.description;
  let canonicalUrl = `${SITE_URL}/`;
  let robots = DEFAULT_ROBOTS;
  let productJsonLd = '';
  let ogImage = `${SITE_URL}/og-banner.jpg`;

  const isScannerRoute = /^\/scanner\/?$/i.test(pathname);
  const prodMatch = pathname.match(/^\/product\/([^/?#]+)/i);
  const isProductsSeoRoute = /^\/products\/[^/?#]+\/[^/?#]+\/?$/i.test(pathname);

  if (isScannerRoute) {
    title = 'Minute Materials — Quick Links';
    description = 'Connect with Minute Materials on WhatsApp, Instagram, or visit minutematerials.online.';
    canonicalUrl = `${SITE_URL}/scanner`;
    robots = 'noindex, nofollow';
    productJsonLd = '{}';
  } else if ((prodMatch && prodMatch[1]) || isProductsSeoRoute) {
    let product: Product | null = null;
    if (prodMatch && prodMatch[1]) {
      let decodedId = prodMatch[1];
      try {
        decodedId = decodeURIComponent(prodMatch[1]);
      } catch {}
      product = allProducts.find((p) => p.id === decodedId) || null;
    } else {
      product = findProductFromSeoPath(pathname, allProducts);
    }

    if (product) {
      const canonicalProd = resolveCanonicalProduct(product, allProducts);
      const prodMeta = buildProductSeoMetadata(product, canonicalProd, ADMIN_CATEGORIES);
      canonicalUrl = prodMeta.canonicalUrl;
      title = prodMeta.title;
      description = prodMeta.description;
      ogImage = prodMeta.ogImage;
      productJsonLd = buildProductDetailJsonLd(product, canonicalUrl);
    } else {
      robots = NOINDEX_FOLLOW_ROBOTS;
      productJsonLd = buildHomeGraphJsonLd(allProducts);
    }
  } else {
    const pageId = resolvePageFromPath(pathname);
    if (pageId === 'home' && categoryParam && categoryParam !== 'all') {
      const catSeo = getCategorySeoInfo(categoryParam, ADMIN_CATEGORIES, allProducts);
      title = catSeo.title;
      description = catSeo.description;
      canonicalUrl = `${SITE_URL}${catSeo.canonicalPath}`;
      robots = catSeo.robots;
      const catProducts = allProducts.filter(
        (p) => (p.category || '').toLowerCase() === categoryParam
      );
      productJsonLd = catSeo.isEmpty
        ? '{}'
        : buildCategoryGraphJsonLd(
            catProducts,
            categoryParam,
            `${getCategoryDisplayName(categoryParam, ADMIN_CATEGORIES)} Materials — Minute Materials`,
            canonicalUrl,
            catSeo.faqs
          );
    } else if (pageId === 'faqs') {
      const meta = ROUTE_META.faqs;
      title = meta.title;
      description = meta.description;
      canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;
      productJsonLd = buildFaqJsonLd();
    } else {
      const meta = ROUTE_META[pageId] || ROUTE_META.home;
      title = meta.title;
      description = meta.description;
      canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;
      productJsonLd = buildHomeGraphJsonLd(allProducts);
    }
  }

  const appHtml = renderToString(<App initialPath={rawUrl} />);

  return {
    appHtml,
    productJsonLd,
    title,
    description,
    canonicalUrl,
    robots,
    ogImage,
  };
}

export function injectSsrIntoHtml(templateHtml: string, result: SsrRenderResult): string {
  const safeTitleHtml = escapeHtmlText(result.title);
  const safeTitleAttr = escapeAttr(result.title);
  const safeDescAttr = escapeAttr(result.description);
  const safeCanonical = escapeAttr(result.canonicalUrl);
  const safeRobots = escapeAttr(result.robots);
  const safeOgImage = escapeAttr(result.ogImage || `${SITE_URL}/og-banner.jpg`);

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitleHtml}</title>`);
  html = html.replace(
    /(<meta\b[^>]*\bname="description"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeDescAttr}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bname="robots"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeRobots}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bname="googlebot"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeRobots}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bname="bingbot"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeRobots}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bproperty="og:title"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeTitleAttr}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bproperty="og:description"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeDescAttr}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bproperty="og:url"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeCanonical}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bproperty="og:image"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeOgImage}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bproperty="og:image:secure_url"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeOgImage}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bname="twitter:title"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeTitleAttr}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bname="twitter:description"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeDescAttr}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bname="twitter:image"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeOgImage}$2`
  );
  html = html.replace(
    /(<link\b[^>]*\brel="canonical"[^>]*\bhref=")[^"]*(")/i,
    `$1${safeCanonical}$2`
  );

  html = html.replace(
    /<script id="mm-product-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="mm-product-jsonld" type="application/ld+json">${result.productJsonLd}</script>`
  );

  html = html.replace('<div id="root"></div>', `<div id="root">${result.appHtml}</div>`);

  return html;
}

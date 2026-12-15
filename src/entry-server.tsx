import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { buildCompiledInitialProducts } from './admin/compiledCatalog';
import { ROUTE_META, SITE_URL, resolvePageFromPath } from './utils/seoMeta';

export interface SsrRenderResult {
  appHtml: string;
  productJsonLd: string;
  title: string;
  description: string;
  canonicalUrl: string;
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildStaticItemListJsonLd(): string {
  const products = buildCompiledInitialProducts();
  const seenBrands = new Map<string, number>();
  const picked: typeof products = [];

  // Select top 24 in-stock priced products balanced across brands
  for (const prod of products) {
    if (!prod || prod.price <= 0 || prod.stockStatus === 'out_of_stock') continue;
    const brandKey = (prod.brand || 'General').toLowerCase();
    const count = seenBrands.get(brandKey) || 0;
    if (count >= 5) continue;
    seenBrands.set(brandKey, count + 1);
    picked.push(prod);
    if (picked.length >= 24) break;
  }

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Minute Materials Express Plumbing, Electrical, Fans & Lights Catalog',
    url: `${SITE_URL}/`,
    numberOfItems: picked.length,
    itemListElement: picked.map((prod, idx) => {
      const imgPath = prod.image || prod.images?.[0] || '/logo.webp';
      const absoluteImg = imgPath.startsWith('http')
        ? imgPath
        : `${SITE_URL}${imgPath.startsWith('/') ? '' : '/'}${imgPath}`;
      return {
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Product',
          name: prod.name,
          url: `${SITE_URL}/product/${encodeURIComponent(prod.id)}`,
          image: absoluteImg,
          sku: prod.sku,
          ...(prod.brand ? { brand: { '@type': 'Brand', name: prod.brand } } : {}),
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: prod.price,
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            url: `${SITE_URL}/product/${encodeURIComponent(prod.id)}`,
          },
        },
      };
    }),
  };

  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

export function renderRoute(url: string): SsrRenderResult {
  const pathname = (url || '/').split('?')[0].split('#')[0] || '/';
  const pageId = resolvePageFromPath(pathname);
  const meta = ROUTE_META[pageId] || ROUTE_META.home;

  const prodMatch = pathname.match(/^\/product\/([^/?#]+)/i);
  let title = meta.title;
  let description = meta.description;
  let canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;

  if (prodMatch && prodMatch[1]) {
    let decodedId = prodMatch[1];
    try {
      decodedId = decodeURIComponent(prodMatch[1]);
    } catch {}
    const product = buildCompiledInitialProducts().find((p) => p.id === decodedId);
    if (product) {
      title = `${product.name.slice(0, 38)} | Minute Materials`;
      description = `Buy ${product.name} online at Minute Materials with 10-15 minute express delivery across LB Nagar, Vanasthalipuram & nearby areas.`;
      canonicalUrl = `${SITE_URL}/product/${encodeURIComponent(product.id)}`;
    }
  }

  const appHtml = renderToString(<App initialPath={pathname} />);
  const productJsonLd = buildStaticItemListJsonLd();

  return {
    appHtml,
    productJsonLd,
    title,
    description,
    canonicalUrl,
  };
}

export function injectSsrIntoHtml(templateHtml: string, result: SsrRenderResult): string {
  const safeTitleHtml = escapeHtmlText(result.title);
  const safeTitleAttr = escapeAttr(result.title);
  const safeDescAttr = escapeAttr(result.description);
  const safeCanonical = escapeAttr(result.canonicalUrl);

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitleHtml}</title>`);
  html = html.replace(
    /(<meta\b[^>]*\bname="description"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeDescAttr}$2`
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
    /(<meta\b[^>]*\bname="twitter:title"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeTitleAttr}$2`
  );
  html = html.replace(
    /(<meta\b[^>]*\bname="twitter:description"[^>]*\bcontent=")[^"]*(")/i,
    `$1${safeDescAttr}$2`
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

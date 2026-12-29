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
  getDeliveryZoneMeta,
  getSeoLandingMeta,
  resolvePageFromPath,
} from './utils/seoMeta';
import { CANONICAL_NAP, FAQ_ITEMS } from './data/seoContent';
import { getDeliveryZoneBySlug, resolveDeliveryZoneFromPath } from './data/deliveryZones';
import {
  HYDERABAD_LOCATIONS,
  getLocationBySlug,
  resolveLocationFromPath,
} from './data/locations';
import { buildLocationFaqs } from './components/LocationPage';
import {
  buildProductJsonLdObject,
  buildProductSeoMetadata,
  findProductFromSeoPath,
  getCanonicalProductPath,
} from './utils/productSeo';
import { buildSitemapXml } from './utils/sitemapBuilder';
import {
  EXPRESS_FIVE_KM_AREAS,
  getSeoLandingBySlug,
  resolveSeoLandingFromPath,
} from './data/seoLandingPages';
import { getCategoryDisplayName } from './data/categories';

export const LOCATION_SLUGS: string[] = HYDERABAD_LOCATIONS.map((l) => l.slug);

export function generateStaticSitemapXml(): string {
  return buildSitemapXml(buildCompiledInitialProducts());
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

function resolveAbsoluteImg(imgPath?: string): string {
  const path = imgPath || '/logo.webp';
  return path.startsWith('http')
    ? path
    : `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

function cleanDescription(text?: string): string {
  return (text || '').replace(/\s*Search terms:[\s\S]*$/i, '').trim();
}

function buildItemListJsonLd(
  products: Product[],
  listName: string,
  listUrl: string,
  breadcrumbItems?: Array<{ name: string; item: string }>
): string {
  // Emit canonical grouped items so variant duplicates don't flood ItemList
  const groups = groupProductsByBaseName(products);
  const picked: Product[] = [];
  for (const grp of groups) {
    const priced = grp.variants.find((v) => Number(v.price) > 0 && v.stockStatus !== 'out_of_stock');
    if (priced) picked.push(priced);
    if (picked.length >= 30) break;
  }

  const itemListNode = {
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
            `${prod.name} available with 15–30 minute express delivery in LB Nagar, Vanasthalipuram & Hyderabad.`,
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

  if (breadcrumbItems && breadcrumbItems.length > 0) {
    const graph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbItems.map((b, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: b.name,
            item: b.item,
          })),
        },
        {
          '@type': 'CollectionPage',
          name: listName,
          url: listUrl,
          mainEntity: itemListNode,
        },
      ],
    };
    return JSON.stringify(graph).replace(/</g, '\\u003c');
  }

  return JSON.stringify({ '@context': 'https://schema.org', ...itemListNode }).replace(
    /</g,
    '\\u003c'
  );
}

function buildProductDetailJsonLd(product: Product, canonicalUrl: string): string {
  const schema = buildProductJsonLdObject(product, canonicalUrl, ADMIN_CATEGORIES);
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

function buildLocationJsonLd(slug: string): string {
  const loc = getLocationBySlug(slug);
  if (!loc) return '{}';
  const pageUrl = `${SITE_URL}/locations/${loc.slug}`;
  const isExpress = loc.tier === 1;
  const faqs = buildLocationFaqs(loc);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: `${loc.name}, Hyderabad`,
            item: pageUrl,
          },
        ],
      },
      {
        '@type': 'LocalBusiness',
        '@id': `${pageUrl}#localbusiness`,
        name: `${CANONICAL_NAP.brandName} — ${loc.name}`,
        description: isExpress
          ? `15–30 min express plumbing, electrical & hardware delivery in ${loc.name}, Hyderabad from our Chinthalkunta / LB Nagar hub.`
          : `Same-day bulk plumbing, electrical & hardware supply in ${loc.name}, Hyderabad for builders, contractors & apartments.`,
        url: pageUrl,
        telephone: CANONICAL_NAP.phoneE164,
        email: CANONICAL_NAP.email,
        image: `${SITE_URL}/og-banner.jpg`,
        priceRange: '₹₹',
        openingHours: 'Mo-Su 06:00-23:00',
        address: {
          '@type': 'PostalAddress',
          streetAddress: CANONICAL_NAP.streetAddress,
          addressLocality: CANONICAL_NAP.city,
          addressRegion: CANONICAL_NAP.region,
          postalCode: CANONICAL_NAP.postalCode,
          addressCountry: CANONICAL_NAP.country,
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: loc.lat,
          longitude: loc.lng,
        },
        areaServed: {
          '@type': 'Place',
          name: `${loc.name}, Hyderabad, Telangana`,
          geo: {
            '@type': 'GeoCoordinates',
            latitude: loc.lat,
            longitude: loc.lng,
          },
        },
      },
      {
        '@type': 'Service',
        name: `Plumbing, Electrical & Hardware Materials in ${loc.name}, Hyderabad`,
        serviceType: isExpress
          ? 'Express Hardware & Material Delivery'
          : 'Bulk Construction Material Supply',
        description: loc.localOverview,
        url: pageUrl,
        provider: {
          '@type': 'HardwareStore',
          '@id': `${SITE_URL}/#organization`,
          name: CANONICAL_NAP.brandName,
          telephone: CANONICAL_NAP.phoneE164,
        },
        areaServed: {
          '@type': 'Place',
          name: `${loc.name}, Hyderabad, Telangana`,
        },
      },
      {
        '@type': 'FAQPage',
        url: pageUrl,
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

  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

function buildDeliveryZoneJsonLd(slug: string): string {
  const zone = getDeliveryZoneBySlug(slug);
  if (!zone) return '{}';
  const pageUrl = `${SITE_URL}/delivery/${zone.slug}`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: `Delivery to ${zone.name}`,
            item: pageUrl,
          },
        ],
      },
      {
        '@type': 'Service',
        name: `Express Plumbing, Electrical & Hardware Delivery in ${zone.name}`,
        description: zone.heroSummary,
        url: pageUrl,
        provider: {
          '@type': 'HardwareStore',
          '@id': `${SITE_URL}/#organization`,
          name: CANONICAL_NAP.brandName,
          telephone: CANONICAL_NAP.phoneE164,
          email: CANONICAL_NAP.email,
        },
        areaServed: {
          '@type': 'Place',
          name: `${zone.name}, Hyderabad, Telangana`,
        },
      },
    ],
  };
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

function buildSeoLandingJsonLd(slug: string, allProducts: Product[]): string {
  const page = getSeoLandingBySlug(slug);
  if (!page) return '{}';
  const pageUrl = `${SITE_URL}${page.path}`;

  const areaServedNodes = [
    ...EXPRESS_FIVE_KM_AREAS.map((area) => ({
      '@type': 'Place',
      name: `${area}, Hyderabad`,
    })),
    { '@type': 'City', name: 'Hyderabad' },
  ];

  const mainEntity =
    page.schemaKind === 'CollectionPage'
      ? {
          '@type': 'CollectionPage',
          name: page.h1,
          description: page.metaDescription,
          url: pageUrl,
          about: {
            '@type': 'Service',
            serviceType: page.schemaServiceType,
            provider: {
              '@type': 'HardwareStore',
              '@id': `${SITE_URL}/#organization`,
              name: CANONICAL_NAP.brandName,
              telephone: CANONICAL_NAP.phoneE164,
              email: CANONICAL_NAP.email,
            },
            areaServed: areaServedNodes,
          },
          hasPart: page.highlights.map((h) => ({
            '@type': 'OfferCatalog',
            name: h.title,
            description: `${h.details} (${h.brands} · ${h.specs})`,
          })),
        }
      : {
          '@type': 'Service',
          name: page.h1,
          serviceType: page.schemaServiceType,
          description: page.metaDescription,
          url: pageUrl,
          provider: {
            '@type': 'HardwareStore',
            '@id': `${SITE_URL}/#organization`,
            name: CANONICAL_NAP.brandName,
            telephone: CANONICAL_NAP.phoneE164,
            email: CANONICAL_NAP.email,
            address: {
              '@type': 'PostalAddress',
              streetAddress: CANONICAL_NAP.streetAddress,
              addressLocality: CANONICAL_NAP.city,
              addressRegion: CANONICAL_NAP.region,
              postalCode: CANONICAL_NAP.postalCode,
              addressCountry: CANONICAL_NAP.country,
            },
          },
          areaServed: areaServedNodes,
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: page.sectionsHeading,
            itemListElement: page.highlights.map((h) => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: h.title,
                description: h.details,
              },
            })),
          },
        };

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: page.navLabel, item: pageUrl },
      ],
    },
    mainEntity,
    {
      '@type': 'FAQPage',
      url: pageUrl,
      mainEntity: page.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    },
  ];

  // For category landing pages, also attach up to 12 in-stock matching catalog items
  if (page.schemaKind === 'CollectionPage' && page.catalogCategory !== 'all') {
    const matched = allProducts.filter(
      (p) => (p.category || '').toLowerCase() === page.catalogCategory
    );
    const groups = groupProductsByBaseName(matched);
    const picked: Product[] = [];
    for (const grp of groups) {
      const priced = grp.variants.find(
        (v) => Number(v.price) > 0 && v.stockStatus !== 'out_of_stock'
      );
      if (priced) picked.push(priced);
      if (picked.length >= 12) break;
    }
    if (picked.length > 0) {
      graph.push({
        '@type': 'ItemList',
        name: `${page.navLabel} — Ready Stock`,
        url: pageUrl,
        numberOfItems: picked.length,
        itemListElement: picked.map((prod, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Product',
            name: prod.name,
            url: `${SITE_URL}${getCanonicalProductPath(prod)}`,
            image: resolveAbsoluteImg(prod.image || prod.images?.[0]),
            sku: prod.sku || prod.id,
            ...(prod.brand ? { brand: { '@type': 'Brand', name: prod.brand } } : {}),
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: Number(prod.price).toFixed(2),
              availability: 'https://schema.org/InStock',
              itemCondition: 'https://schema.org/NewCondition',
            },
          },
        })),
      });
    }
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
    /</g,
    '\\u003c'
  );
}

function resolveCanonicalProduct(product: Product, allProducts: Product[]): Product {
  const targetKey = getProductGroupKey(product);
  const siblings = allProducts.filter((p) => getProductGroupKey(p) === targetKey);
  if (siblings.length <= 1) return product;
  // Pick the first in-stock priced variant consistently as the canonical parent URL
  return (
    siblings.find((s) => s.stockStatus !== 'out_of_stock' && Number(s.price) > 0) ||
    siblings[0] ||
    product
  );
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
  const landingSlug = resolveSeoLandingFromPath(pathname);
  const locationSlug = resolveLocationFromPath(pathname);
  const zoneSlug = resolveDeliveryZoneFromPath(pathname);
  const prodMatch = pathname.match(/^\/product\/([^/?#]+)/i);
  const isProductsSeoRoute = /^\/products\/[^/?#]+\/[^/?#]+\/?$/i.test(pathname);

  if (isScannerRoute) {
    title = 'Minute Materials — Quick Links';
    description = 'Connect with Minute Materials on WhatsApp, Instagram, or visit minutematerials.online.';
    canonicalUrl = `${SITE_URL}/scanner`;
    robots = 'noindex, nofollow';
    productJsonLd = '{}';
  } else if (landingSlug) {
    const landingMeta = getSeoLandingMeta(landingSlug);
    if (landingMeta) {
      title = landingMeta.title;
      description = landingMeta.description;
      canonicalUrl = `${SITE_URL}${landingMeta.canonicalPath}`;
      robots = landingMeta.robots || DEFAULT_ROBOTS;
    }
    productJsonLd = buildSeoLandingJsonLd(landingSlug, allProducts);
  } else if (locationSlug) {
    const loc = getLocationBySlug(locationSlug);
    if (loc) {
      title = `Plumbing, Electrical & Hardware in ${loc.name}, Hyderabad | Minute Materials`;
      description =
        loc.tier === 1
          ? `Express 15–30 min delivery of Ashirvad pipes, Polycab wires, Anchor switches & hardware in ${loc.name}, Hyderabad (${loc.distanceFromHub} from LB Nagar hub). Zero-login WhatsApp ordering (${CANONICAL_NAP.phoneDisplay}).`
          : `Same-day bulk plumbing, electrical & hardware supply in ${loc.name}, Hyderabad for builders, contractors & apartments. Ashirvad, Sudhakar, Polycab & Anchor stock via WhatsApp (${CANONICAL_NAP.phoneDisplay}).`;
      canonicalUrl = `${SITE_URL}/locations/${loc.slug}`;
      robots = DEFAULT_ROBOTS;
    }
    productJsonLd = buildLocationJsonLd(locationSlug);
  } else if (zoneSlug) {
    const zoneMeta = getDeliveryZoneMeta(zoneSlug);
    if (zoneMeta) {
      title = zoneMeta.title;
      description = zoneMeta.description;
      canonicalUrl = `${SITE_URL}${zoneMeta.canonicalPath}`;
      robots = zoneMeta.robots || DEFAULT_ROBOTS;
    }
    productJsonLd = buildDeliveryZoneJsonLd(zoneSlug);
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
      productJsonLd = buildItemListJsonLd(
        allProducts,
        'Minute Materials Express Catalog',
        `${SITE_URL}/`
      );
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
        : buildItemListJsonLd(
            catProducts,
            `${getCategoryDisplayName(categoryParam, ADMIN_CATEGORIES)} Materials — Minute Materials`,
            canonicalUrl,
            [
              { name: 'Home', item: `${SITE_URL}/` },
              { name: 'Categories', item: `${SITE_URL}/categories` },
              {
                name: getCategoryDisplayName(categoryParam, ADMIN_CATEGORIES),
                item: canonicalUrl,
              },
            ]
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
      productJsonLd = buildItemListJsonLd(
        allProducts,
        'Minute Materials Express Plumbing, Electrical & Hardware Catalog',
        `${SITE_URL}/`
      );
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

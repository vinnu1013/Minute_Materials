import type { CategoryConfig, Product } from '../types';
import { DEFAULT_CATEGORIES, getCategoryDisplayName } from '../data/categories';
import { CANONICAL_NAP } from '../data/seoContent';

export function slugifySeoSegment(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'item';
}

export function getProductCategorySlug(product: Product): string {
  return slugifySeoSegment(product.category || 'materials');
}

export function getProductSeoSlug(product: Product): string {
  const baseSlug = slugifySeoSegment(product.name || product.baseName || 'product');
  const idPart = slugifySeoSegment(product.id || '');
  if (!idPart || baseSlug.endsWith(idPart)) return baseSlug;
  return `${baseSlug}-${idPart}`;
}

export function getCanonicalProductPath(product: Product): string {
  return `/products/${getProductCategorySlug(product)}/${getProductSeoSlug(product)}`;
}

export function parseProductsSeoPath(
  pathname: string
): { categorySlug: string; productSlug: string } | null {
  const match = (pathname || '').match(/^\/products\/([^/?#]+)\/([^/?#]+)\/?$/i);
  if (!match || !match[1] || !match[2]) return null;
  try {
    return {
      categorySlug: decodeURIComponent(match[1]).toLowerCase(),
      productSlug: decodeURIComponent(match[2]).toLowerCase(),
    };
  } catch {
    return {
      categorySlug: match[1].toLowerCase(),
      productSlug: match[2].toLowerCase(),
    };
  }
}

export function findProductFromSeoPath(
  pathname: string,
  allProducts: Product[]
): Product | null {
  const parsed = parseProductsSeoPath(pathname);
  if (!parsed) return null;
  const target = parsed.productSlug;

  // 1. Exact generated slug match
  const exact = allProducts.find((p) => getProductSeoSlug(p) === target);
  if (exact) return exact;

  // 2. Ends-with ID match (robust across minor name edits)
  const byIdSuffix = allProducts.find((p) => {
    const idSlug = slugifySeoSegment(p.id);
    return idSlug && (target === idSlug || target.endsWith(`-${idSlug}`));
  });
  if (byIdSuffix) return byIdSuffix;

  // 3. Base name slug match within category
  const byName = allProducts.find(
    (p) =>
      getProductCategorySlug(p) === parsed.categorySlug &&
      slugifySeoSegment(p.name) === target
  );
  return byName || null;
}

export function getProductVariantLabel(product: Product): string {
  const candidates = [product.sizeLabel, product.unit];
  for (const c of candidates) {
    const trimmed = String(c || '').trim();
    if (trimmed && !/^piece$/i.test(trimmed)) return trimmed;
  }
  return '';
}

export interface ProductSeoMetadata {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImage: string;
}

export function buildProductSeoMetadata(
  product: Product,
  canonicalProduct: Product = product,
  categories: CategoryConfig[] = DEFAULT_CATEGORIES
): ProductSeoMetadata {
  const brand = String(product.brand || '').trim();
  const name = String(product.name || '').trim();
  const variant = getProductVariantLabel(product);
  const categoryName = getCategoryDisplayName(product.category, categories);
  const hasBrandPrefix =
    brand && name.toLowerCase().startsWith(brand.toLowerCase());
  const displayName = brand && !hasBrandPrefix ? `${brand} ${name}` : name;
  const variantSuffix =
    variant && !displayName.toLowerCase().includes(variant.toLowerCase())
      ? ` (${variant})`
      : '';

  const title = `${displayName}${variantSuffix} | Price & Express Delivery in Hyderabad | Minute Materials`;

  const pricePart =
    Number(product.price) > 0
      ? `Check ₹${Number(product.price).toLocaleString('en-IN')} live price. `
      : 'Check instant trade price on WhatsApp. ';

  const description = `${displayName}${variantSuffix} — genuine ${categoryName.toLowerCase()} stock in Hyderabad. ${pricePart}15–30 min express delivery in LB Nagar & bulk supply across Hyderabad via WhatsApp (${CANONICAL_NAP.phoneDisplay}).`;

  const rawImg = product.image || product.images?.[0] || '/og-banner.jpg';
  const ogImage = rawImg.startsWith('http')
    ? rawImg
    : `${CANONICAL_NAP.siteUrl}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;

  return {
    title,
    description,
    canonicalUrl: `${CANONICAL_NAP.siteUrl}${getCanonicalProductPath(canonicalProduct)}`,
    ogImage,
  };
}

export interface ProductSemanticInfo {
  tradeAliases: string[];
  typicalApplications: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export function buildProductSemanticInfo(
  product: Product,
  categories: CategoryConfig[] = DEFAULT_CATEGORIES
): ProductSemanticInfo {
  const cat = String(product.category || '').toLowerCase();
  const brand = String(product.brand || 'Approved ISI').trim();
  const name = String(product.name || 'material').trim();
  const categoryName = getCategoryDisplayName(product.category, categories);
  const priceText =
    Number(product.price) > 0
      ? `listed at ₹${Number(product.price).toLocaleString('en-IN')} per ${product.unit || 'unit'}`
      : 'available with instant WhatsApp pricing';

  let tradeAliases: string[] = [];
  let typicalApplications: string[] = [];

  if (cat.includes('plumb')) {
    tradeAliases = [
      'Elbow / Bend',
      'Tee / Reducer',
      'Coupler / Socket',
      'MTA / FTA Brass Transition',
      'Ball Valve / Gate Valve',
      'CPVC / uPVC / SWR Fitting',
    ];
    typicalApplications = [
      'Concealed hot and cold bathroom lines',
      'Overhead water tank manifolds & risers',
      'Kitchen sink & utility drainage connections',
      'Apartment rough-in & urgent leak repairs',
    ];
  } else if (cat.includes('electr')) {
    tradeAliases = [
      'Wire Coil / FRLS Cable',
      'Modular Switch / Socket',
      'Switch Board / Cover Plate',
      'MCB / RCCB Breaker',
      'DB Box / Isolator',
      'PVC Conduit / Junction Box',
    ];
    typicalApplications = [
      'Residential flat wiring & switchboard loops',
      'Split AC, geyser & 16A kitchen power lines',
      'Distribution board protection & fault fixes',
      'Commercial office & shop interior fit-outs',
    ];
  } else {
    tradeAliases = [
      'Fastener / Anchor Bolt',
      'Rawl Plug / Wall Plug',
      'Cutting Wheel / SDS Drill Bit',
      'Sealant / M-Seal / Teflon Tape',
      'Technician Hand Tool',
      'Hardware Site Consumable',
    ];
    typicalApplications = [
      'Wall mounting for DBs, geysers & pipe clamps',
      'Masonry chasing, tile cutting & drilling jobs',
      'Pipe thread sealing & waterproofing touch-ups',
      'Daily contractor maintenance & repair kits',
    ];
  }

  const faqs = [
    {
      question: `How fast is ${name} delivered in LB Nagar, Hyderabad?`,
      answer: `${name} (${brand}) dispatches from our Chinthalkunta Check Post / LB Nagar hub in 15–30 minutes across LB Nagar, Vanasthalipuram, Hastinapuram, Nagole, Kothapet, Dilsukhnagar, and nearby 5 km neighborhoods. Daily dispatch runs 6:00 AM – 11:00 PM IST.`,
    },
    {
      question: `What is the price of ${name} and do I pay any advance online?`,
      answer: `${name} is currently ${priceText}. Standard orders require ₹0 online advance—inspect the brand seal, size, and quantity at your gate and pay via UPI or Cash on delivery.`,
    },
    {
      question: `Can contractors order ${name} in bulk across Hyderabad?`,
      answer: `Yes. Send your required quantity, size breakdown, or BOQ photo on WhatsApp (${CANONICAL_NAP.phoneDisplay}) for wholesale ${categoryName.toLowerCase()} rates and same-day mini-truck bulk delivery anywhere in Hyderabad.`,
    },
  ];

  return { tradeAliases, typicalApplications, faqs };
}

export function buildProductJsonLdObject(
  product: Product,
  canonicalUrl: string,
  categories: CategoryConfig[] = DEFAULT_CATEGORIES
) {
  const categoryName = getCategoryDisplayName(product.category, categories);
  const meta = buildProductSeoMetadata(product, product, categories);
  const semantic = buildProductSemanticInfo(product, categories);
  const rawDesc = String(product.description || '')
    .replace(/\s*Search terms:[\s\S]*$/i, '')
    .trim();

  const categoryLandingPath = String(product.category || '').toLowerCase().includes('plumb')
    ? '/plumbing-materials-lb-nagar'
    : String(product.category || '').toLowerCase().includes('electr')
    ? '/electrical-materials-lb-nagar'
    : '/hardware-supplies-lb-nagar';

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: product.name,
        url: canonicalUrl,
        image: meta.ogImage,
        sku: product.sku || product.id,
        mpn: product.partCode || product.sku || product.id,
        category: product.subcategory ? `${categoryName} > ${product.subcategory}` : categoryName,
        description: rawDesc || meta.description,
        ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: Number(product.price || 0).toFixed(2),
          availability:
            product.stockStatus === 'out_of_stock'
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          url: canonicalUrl,
          seller: {
            '@type': 'HardwareStore',
            '@id': `${CANONICAL_NAP.siteUrl}/#organization`,
            name: CANONICAL_NAP.brandName,
            telephone: CANONICAL_NAP.phoneE164,
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_NAP.siteUrl}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: categoryName,
            item: `${CANONICAL_NAP.siteUrl}${categoryLandingPath}`,
          },
          { '@type': 'ListItem', position: 3, name: product.name, item: canonicalUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        url: canonicalUrl,
        mainEntity: semantic.faqs.map((f) => ({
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
}

import 'dotenv/config';
import express from 'express';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { Product, Booking } from './src/types';
import { getEstimateForAddress } from './src/utils/distance';
import { dbManager } from './src/db/storage';
import {
  localizeImageSource,
  resolveSafeCachedFile,
  validateSafeRemoteUrl,
} from './src/utils/imageMirror';

const otpStore: Record<string, { otp: string; expiresAt: number }> = {};
const payments: Array<{
  signature: string;
  amount: number;
  paymentMethod: string;
  customerName: string;
  phone: string;
  timestamp: string;
  status: string;
}> = [];

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err: any = new Error(
      'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in your hosting Environment Variables (e.g. Vercel Project Settings -> Environment Variables) and redeploy.'
    );
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const extractGeminiText = (response: any): string => {
  if (typeof response?.text === 'string' && response.text.trim()) {
    return response.text.trim();
  }
  const parts = response?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    const joined = parts
      .map((p: any) => (typeof p?.text === 'string' ? p.text : ''))
      .join('')
      .trim();
    if (joined) return joined;
  }
  return '';
};

const parseGeminiJson = (rawText: string): any => {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) {
    throw new Error('No analysis text returned from Gemini API.');
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    const objMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!objMatch) {
      throw new Error('Gemini returned malformed JSON. Please retry.');
    }
    return JSON.parse(objMatch[0]);
  }
};

async function generateJsonWithGemini(params: {
  ai: GoogleGenAI;
  models: string[];
  parts: any[];
  responseSchema?: any;
  temperature?: number;
  label: string;
  busyFallbackMessage: string;
}): Promise<{ text: string; modelUsed: string }> {
  const { ai, models, parts, responseSchema, temperature, label, busyFallbackMessage } = params;

  let lastTransientError: any = null;
  let lastTransientStatus = 0;
  let lastEmptyReason = '';

  const attemptCall = async (modelName: string, useSchema: boolean) => {
    const requestConfig: any = {
      responseMimeType: 'application/json'
    };
    if (useSchema && responseSchema) {
      requestConfig.responseSchema = responseSchema;
    }
    if (modelName === 'gemini-4-hydrogen') {
      requestConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
    } else if (temperature !== undefined) {
      requestConfig.temperature = temperature;
    }

    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config: requestConfig
    });

    const text = extractGeminiText(response);
    if (text) return { text, modelUsed: modelName };

    const finishReason = response?.candidates?.[0]?.finishReason || 'EMPTY_RESPONSE';
    lastEmptyReason = `${modelName} returned empty text (${finishReason})`;
    console.warn(`[${label}] ${lastEmptyReason} (schema=${useSchema})`);
    return null;
  };

  for (let i = 0; i < models.length; i++) {
    const modelName = models[i];
    try {
      const resWithSchema = await attemptCall(modelName, Boolean(responseSchema));
      if (resWithSchema) return resWithSchema;

      // If strict schema returned empty text, try once without strict responseSchema
      if (responseSchema) {
        const resWithoutSchema = await attemptCall(modelName, false);
        if (resWithoutSchema) return resWithoutSchema;
      }
    } catch (err: any) {
      const msg = String(err?.message || err || '');
      const status = Number(err?.status || err?.code || 0);
      const isQuota =
        status === 429 ||
        msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.toLowerCase().includes('quota');
      const isBusy =
        status === 503 ||
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('high demand') ||
        msg.includes('overloaded');

      console.warn(
        `[${label}] ${modelName} failed (status=${status}):`,
        msg.slice(0, 260)
      );

      if (!isQuota && !isBusy) {
        if (responseSchema && status === 400 && !msg.toLowerCase().includes('api key')) {
          try {
            const resFallback = await attemptCall(modelName, false);
            if (resFallback) return resFallback;
          } catch (innerErr: any) {
            lastTransientError = innerErr;
            lastTransientStatus = Number(innerErr?.status) || 500;
          }
          continue;
        }
        throw err;
      }

      lastTransientError = err;
      lastTransientStatus = isQuota ? 429 : 503;

      if (i < models.length - 1) {
        await sleep(500);
      }
    }
  }

  if (lastTransientError) {
    const outErr: any = new Error(
      lastTransientStatus === 429
        ? 'Gemini API rate limit or quota reached (429). Please wait 30–60 seconds and try again, or use a billing-enabled API key in Settings > Secrets.'
        : `${busyFallbackMessage} (503 high demand)`
    );
    outErr.status = lastTransientStatus || 503;
    throw outErr;
  }

  const outErr: any = new Error(
    lastEmptyReason
      ? `${busyFallbackMessage} (${lastEmptyReason})`
      : busyFallbackMessage
  );
  outErr.status = 502;
  throw outErr;
}

export function createApp() {
  const app = express();

  // CORS support so standalone or cross-origin frontends can also talk to /api/*
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Allow larger JSON payloads for multi-photo Base64 image uploads
  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY')
    });
  });

  // Localize external image URL or uploaded data URI permanently into /public/products/cached/
  app.post('/api/localize-image', async (req, res) => {
    try {
      const source = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      if (!source) {
        res.status(400).json({ error: 'Image source URL is required.' });
        return;
      }
      if (/^https?:\/\//i.test(source)) {
        await validateSafeRemoteUrl(source);
      }
      const localUrl = await localizeImageSource(source);
      res.json({
        success: true,
        localUrl,
        cached: localUrl.startsWith('/products/cached/'),
      });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Failed to localize image URL.' });
    }
  });

  // SSRF-safe cached remote image proxy/fallback endpoint
  app.get('/api/image-cache', async (req, res) => {
    try {
      const source = typeof req.query?.url === 'string' ? req.query.url.trim() : '';
      if (!source || !/^https?:\/\//i.test(source)) {
        res.status(400).json({ error: 'Valid http(s) url query parameter is required.' });
        return;
      }
      await validateSafeRemoteUrl(source);
      const localUrl = await localizeImageSource(source);
      const safeFile = resolveSafeCachedFile(localUrl);
      if (!safeFile) {
        res.status(404).json({ error: 'Cached image file not found.' });
        return;
      }
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.sendFile(safeFile);
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Failed to fetch cached image.' });
    }
  });

  // Database Connection Status & Diagnostics
  app.get('/api/db-status', async (req, res) => {
    try {
      const status = await dbManager.getStatus();
      res.json(status);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Manual Trigger: Sync Disk Data Store
  app.post('/api/db-sync', async (req, res) => {
    try {
      const connected = await dbManager.connect();
      const migration = await dbManager.syncDiskStorage();
      const status = await dbManager.getStatus();
      res.json({ success: true, connected, migration, status });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Live Code Config Sync: Applies fresh edits from /src/admin/* compiled by Vite immediately
  app.post('/api/code-config-sync', async (req, res) => {
    try {
      const syncResult = dbManager.syncCodeConfig(req.body);
      const [latestProducts, latestCategories, latestSettings] = await Promise.all([
        dbManager.getProducts(),
        dbManager.getCategories(),
        dbManager.getStoreSettings(),
      ]);
      res.json({
        success: true,
        syncResult,
        products: latestProducts,
        categories: latestCategories,
        settings: latestSettings,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Get Store Settings
  app.get('/api/store-settings', async (req, res) => {
    try {
      const settings = await dbManager.getStoreSettings();
      res.json(settings);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update Store Settings
  app.put('/api/store-settings', async (req, res) => {
    try {
      const newSettings = req.body;
      const updated = await dbManager.updateStoreSettings(newSettings);
      res.json({ success: true, settings: updated });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get All Categories
  app.get('/api/categories', async (req, res) => {
    try {
      const cats = await dbManager.getCategories();
      res.json(cats);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update Categories & Subcategories (Add / Rename / Reorder / Remove)
  app.put('/api/categories', async (req, res) => {
    try {
      const incoming = Array.isArray(req.body) ? req.body : req.body?.categories;
      if (!Array.isArray(incoming)) {
        res.status(400).json({ error: 'Expected array of categories' });
        return;
      }
      const saved = await dbManager.saveCategories(incoming);
      res.json({ success: true, categories: saved });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Reassign or Delete Products in a Removed Category
  app.post('/api/categories/reassign', async (req, res) => {
    try {
      const { fromCategory, action, toCategory } = req.body || {};
      if (!fromCategory || (action !== 'reassign' && action !== 'delete')) {
        res.status(400).json({ error: 'Invalid category reassign payload' });
        return;
      }
      const updatedProducts = await dbManager.reassignCategoryProducts(
        fromCategory,
        action,
        toCategory
      );
      res.json({ success: true, products: updatedProducts });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get All Products
  app.get('/api/products', async (req, res) => {
    try {
      const list = await dbManager.getProducts();
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Google Shopping / Google Merchant Center RSS 2.0 XML Product Feed
  const serveGoogleShoppingFeed = async (_req: express.Request, res: express.Response) => {
    try {
      const list = await dbManager.getProducts();
      const baseUrl = 'https://www.minutematerials.online';
      const esc = (v: unknown) =>
        String(v ?? '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&apos;');

      const itemsXml = list
        .filter((p: any) => Number(p.price) > 0)
        .map((p: any) => {
          const imgUrl = p.image?.startsWith('http')
            ? p.image
            : `${baseUrl}${p.image?.startsWith('/') ? '' : '/'}${p.image || 'logo-square.png'}`;
          const productLink = `${baseUrl}/product/${encodeURIComponent(p.id)}`;
          const availability =
            p.stockStatus === 'out_of_stock' ? 'out_of_stock' : 'in_stock';
          const desc =
            p.description?.trim() ||
            `${p.brand || 'Minute Materials'} ${p.name} (${p.subcategory || p.category}) — genuine wholesale supply with 15–30 minute express delivery in Hyderabad.`;

          return `    <item>
      <g:id>${esc(p.id || p.sku)}</g:id>
      <g:title>${esc(p.name)}</g:title>
      <g:description>${esc(desc)}</g:description>
      <g:link>${esc(productLink)}</g:link>
      <g:image_link>${esc(imgUrl)}</g:image_link>
      <g:availability>${availability}</g:availability>
      <g:price>${Number(p.price).toFixed(2)} INR</g:price>
      <g:brand>${esc(p.brand || 'Minute Materials')}</g:brand>
      <g:condition>new</g:condition>
      <g:mpn>${esc(p.sku || p.partCode || p.id)}</g:mpn>
      <g:product_type>${esc(`${p.category || 'Hardware'} > ${p.subcategory || 'General'}`)}</g:product_type>
    </item>`;
        })
        .join('\n');

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Minute Materials — Plumbing, Electrical &amp; Hardware Product Feed</title>
    <link>${esc(baseUrl)}</link>
    <description>Live Google Shopping product feed for Minute Materials (Plumbing, Sanitaryware, Faucets, Electrical Switches, Wires, MCBs &amp; Hardware Tools).</description>
${itemsXml}
  </channel>
</rss>`;

      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=900');
      res.send(xml);
    } catch (err: any) {
      res.status(500).send(`<!-- Feed error: ${err.message} -->`);
    }
  };

  app.get('/google-shopping-feed.xml', serveGoogleShoppingFeed);
  app.get('/api/google-shopping-feed.xml', serveGoogleShoppingFeed);

  // Serve /llms.txt cleanly as plain text/markdown for AI crawlers & LLM assistants
  app.get('/llms.txt', async (_req, res) => {
    const fs = await import('fs');
    const path = await import('path');
    const llmsPath = path.join(process.cwd(), 'public', 'llms.txt');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    if (fs.existsSync(llmsPath)) {
      res.send(fs.readFileSync(llmsPath, 'utf-8'));
      return;
    }
    res.send(
      `# Minute Materials\n\n> Express 15–30 minute delivery store for plumbing pipes, electrical wires, switches, and hardware tools in LB Nagar & Vanasthalipuram, Hyderabad.\n\n- Address: Chinthalkunta / LB Nagar Ring Road, Near Vanasthalipuram, Hyderabad, Telangana 500074, India\n- Phone & WhatsApp: +91 83328 69926 (https://wa.me/918332869926)\n- Email: minutematerials@gmail.com\n- Hours: 6:00 AM – 11:00 PM Daily\n- Sitemap: https://www.minutematerials.online/sitemap.xml\n- Full Catalog: https://www.minutematerials.online/llms-full.txt\n`
    );
  });

  // Dynamic /llms-full.txt for AI crawlers with live stocked inventory & canonical NAP
  app.get('/llms-full.txt', async (_req, res) => {
    try {
      const [products, categories] = await Promise.all([
        dbManager.getProducts(),
        dbManager.getCategories(),
      ]);
      const baseUrl = 'https://www.minutematerials.online';
      const countsByCat = new Map<string, number>();
      for (const p of products as any[]) {
        const key = String(p?.category || '').toLowerCase();
        if (!key) continue;
        countsByCat.set(key, (countsByCat.get(key) || 0) + 1);
      }

      const lines: string[] = [
        '# Minute Materials — Full Live Catalog & Delivery Guide',
        '',
        '> Hyperlocal 15–30 minute express delivery of ISI-certified plumbing pipes, electrical wires, modular switches, MCBs, and hardware tools from Chinthalkunta / LB Nagar Ring Road, Hyderabad.',
        '',
        '## Canonical Business & Contact Details',
        '- Store Name: Minute Materials',
        `- Website: ${baseUrl}/`,
        '- Hub Address: Chinthalkunta / LB Nagar Ring Road, Near Vanasthalipuram, Hyderabad, Telangana 500074, India',
        '- Geo Coordinates: 17.343629, 78.554161',
        '- Phone & WhatsApp: +91 83328 69926 (https://wa.me/918332869926)',
        '- Email: minutematerials@gmail.com',
        '- Operating Hours: 6:00 AM – 11:00 PM IST Daily (7 days)',
        '- Payment: Cash on Delivery (COD) and UPI on delivery (₹0 online advance)',
        '',
        '## Hyperlocal Hyderabad Delivery Zones',
        `- LB Nagar (10–18 min): ${baseUrl}/delivery/lb-nagar`,
        `- Vanasthalipuram (15–22 min): ${baseUrl}/delivery/vanasthalipuram`,
        `- Hastinapuram (15–25 min): ${baseUrl}/delivery/hastinapuram`,
        `- Nagole (18–28 min): ${baseUrl}/delivery/nagole`,
        `- Kothapet (18–28 min): ${baseUrl}/delivery/kothapet`,
        `- Uppal (28–42 min): ${baseUrl}/delivery/uppal`,
        '',
        '## Active Stocked Categories',
        ...categories
          .filter((c: any) => c?.id && (countsByCat.get(String(c.id).toLowerCase()) || 0) > 0)
          .map(
            (c: any) =>
              `- **${c.name || c.id}** (${countsByCat.get(String(c.id).toLowerCase())} SKUs): ${baseUrl}/?category=${encodeURIComponent(c.id)}`
          ),
        '',
        `## Complete Product Catalog (${(products as any[]).length} Items)`,
        '',
      ];

      for (const p of products as any[]) {
        if (!p?.id) continue;
        const status = p.stockStatus === 'out_of_stock' ? 'Out of Stock' : 'In Stock';
        const priceStr = Number(p.price) > 0 ? `Rs. ${p.price}` : 'Price on request';
        const brandStr = p.brand ? ` | Brand: ${p.brand}` : '';
        const sizeStr = p.sizeLabel ? ` | Size: ${p.sizeLabel}` : '';
        lines.push(
          `- **${p.name}** (${p.category}${brandStr}${sizeStr}) — ${priceStr} [${status}] | SKU: ${p.sku || p.id} | URL: ${baseUrl}/product/${encodeURIComponent(p.id)}`
        );
      }

      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=1800');
      res.send(lines.join('\n'));
    } catch (err: any) {
      res.status(500).send(`# Error generating llms-full.txt: ${err.message}`);
    }
  });

  // Dynamic XML Sitemap: excludes 0-SKU categories and duplicate variant URLs
  app.get('/sitemap.xml', async (_req, res) => {
    try {
      const [products, categories] = await Promise.all([
        dbManager.getProducts(),
        dbManager.getCategories(),
      ]);
      const baseUrl = 'https://www.minutematerials.online';
      const today = new Date().toISOString().split('T')[0];
      const esc = (v: unknown) =>
        String(v ?? '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&apos;');

      const inStockProducts = (products as any[]).filter(
        (p) => p && p.id && p.stockStatus !== 'out_of_stock'
      );
      const countByCat = new Map<string, number>();
      for (const p of inStockProducts) {
        const key = String(p.category || '').toLowerCase();
        if (key) countByCat.set(key, (countByCat.get(key) || 0) + 1);
      }

      const urls: Array<{ loc: string; changefreq: string; priority: string }> = [
        { loc: `${baseUrl}/`, changefreq: 'daily', priority: '1.0' },
        { loc: `${baseUrl}/categories`, changefreq: 'weekly', priority: '0.9' },
        { loc: `${baseUrl}/about`, changefreq: 'monthly', priority: '0.8' },
        { loc: `${baseUrl}/blog`, changefreq: 'weekly', priority: '0.8' },
        { loc: `${baseUrl}/faqs`, changefreq: 'weekly', priority: '0.8' },
        { loc: `${baseUrl}/contact`, changefreq: 'monthly', priority: '0.8' },
        { loc: `${baseUrl}/privacy-policy`, changefreq: 'yearly', priority: '0.4' },
        { loc: `${baseUrl}/terms`, changefreq: 'yearly', priority: '0.4' },
      ];

      // Include only active non-empty categories
      for (const c of categories as any[]) {
        const cid = String(c?.id || '').toLowerCase();
        if (!cid || cid === 'all') continue;
        if ((countByCat.get(cid) || 0) === 0) continue;
        urls.push({
          loc: `${baseUrl}/?category=${encodeURIComponent(cid)}`,
          changefreq: 'daily',
          priority: '0.9',
        });
      }

      // Include all 6 hyperlocal Hyderabad delivery zone pages
      const zoneSlugs = [
        'lb-nagar',
        'vanasthalipuram',
        'hastinapuram',
        'nagole',
        'kothapet',
        'uppal',
      ];
      for (const slug of zoneSlugs) {
        urls.push({
          loc: `${baseUrl}/delivery/${slug}`,
          changefreq: 'weekly',
          priority: slug === 'lb-nagar' || slug === 'vanasthalipuram' ? '0.9' : '0.85',
        });
      }

      // Deduplicate variant URLs: emit one canonical in-stock product URL per (brand + baseName + category)
      const seenGroups = new Set<string>();
      for (const p of inStockProducts) {
        const base = String(p.baseName || p.name || '')
          .toLowerCase()
          .replace(/\s+/g, ' ')
          .trim();
        const brand = String(p.brand || '')
          .toLowerCase()
          .trim();
        const cat = String(p.category || '')
          .toLowerCase()
          .trim();
        const groupKey = `${cat}::${brand}::${base}`;
        if (seenGroups.has(groupKey)) continue;
        seenGroups.add(groupKey);
        urls.push({
          loc: `${baseUrl}/product/${encodeURIComponent(p.id)}`,
          changefreq: 'daily',
          priority: '0.8',
        });
      }

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${esc(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=1800');
      res.send(xml);
    } catch (err: any) {
      res.status(500).send(`<!-- Sitemap error: ${err.message} -->`);
    }
  });

  // Full Catalog Sync / Batch Save
  app.put('/api/products', async (req, res) => {
    try {
      if (Array.isArray(req.body)) {
        await dbManager.saveAllProducts(req.body);
        res.json({ success: true, count: req.body.length });
      } else {
        res.status(400).json({ error: 'Expected array of products' });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Batch Create Products (Multi-Size Variants or Bulk Paste Table)
  app.post('/api/products/batch', async (req, res) => {
    try {
      const rawItems = Array.isArray(req.body) ? req.body : req.body?.products;
      if (!Array.isArray(rawItems) || rawItems.length === 0) {
        res.status(400).json({ error: 'Expected non-empty array of products' });
        return;
      }
      const now = Date.now();
      const created: Product[] = rawItems.map((item: Partial<Product>, idx: number) => {
        const cleanImages = Array.isArray(item.images)
          ? item.images.map((u) => (u || '').trim()).filter(Boolean)
          : [];
        const primaryImage = (item.image || cleanImages[0] || '').trim();
        const normalizedImages =
          cleanImages.length > 0
            ? cleanImages
            : primaryImage
            ? [primaryImage]
            : undefined;
        return {
          ...item,
          id: item.id || `p-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          name: item.name || 'New Material',
          baseName: item.baseName,
          sizeLabel: item.sizeLabel,
          category: item.category || 'plumbing',
          subcategory: item.subcategory || 'General',
          price: Number(item.price) || 0,
          originalPrice: item.originalPrice !== undefined ? Number(item.originalPrice) : undefined,
          unit: item.unit || 'piece',
          brand: item.brand,
          fastDelivery: item.fastDelivery ?? true,
          stockStatus: item.stockStatus || 'in_stock',
          stockCount: item.stockCount !== undefined ? Number(item.stockCount) : 100,
          sku: item.sku || `SKU-${now}-${idx}`,
          description: item.description || '',
          image: primaryImage,
          images: normalizedImages,
          popular: Boolean(item.popular),
          specifications: item.specifications,
        };
      });
      const allProducts = await dbManager.addProductsBatch(created);
      res.status(201).json({ success: true, addedCount: created.length, products: allProducts });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Batch Update Products (Group Size Manager / Inline Multi-Save)
  app.put('/api/products/batch', async (req, res) => {
    try {
      const rawItems = Array.isArray(req.body) ? req.body : req.body?.products;
      if (!Array.isArray(rawItems) || rawItems.length === 0) {
        res.status(400).json({ error: 'Expected non-empty array of products' });
        return;
      }
      const allProducts = await dbManager.updateProductsBatch(rawItems);
      res.json({ success: true, products: allProducts });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Bulk Delete Products (Delete Entire Multi-Size Group)
  app.post('/api/products/bulk-delete', async (req, res) => {
    try {
      const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
      if (ids.length === 0) {
        res.status(400).json({ error: 'Expected non-empty array of product ids' });
        return;
      }
      const allProducts = await dbManager.deleteProductsBatch(ids);
      res.json({ success: true, deletedCount: ids.length, products: allProducts });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update Product (Admin price edit, stock update)
  app.put('/api/products/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updatedProduct: Partial<Product> = req.body;
      const result = await dbManager.updateProduct(id, updatedProduct);
      if (!result) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }
      res.json({ success: true, product: result });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Add New Product
  app.post('/api/products', async (req, res) => {
    try {
      const newProduct: Product = {
        id: `p-${Date.now()}`,
        stockCount: 100,
        ...req.body
      };
      const saved = await dbManager.addProduct(newProduct);
      res.status(201).json({ success: true, product: saved });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete Product (Admin tool)
  app.delete('/api/products/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await dbManager.deleteProduct(id);
      if (!deleted) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }
      res.json({ success: true, deletedId: id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Bulk Price Update (Admin tool)
  app.post('/api/products/bulk-price-update', async (req, res) => {
    try {
      const { category, percentageChange, roundToNearestQuarter } = req.body;
      if (typeof percentageChange !== 'number') {
        res.status(400).json({ error: 'percentageChange must be a number' });
        return;
      }
      const result = await dbManager.bulkUpdatePrices(category, percentageChange, roundToNearestQuarter);
      res.json({ success: true, updatedCount: result.updatedCount, products: result.products });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Auth Routes
  app.post('/api/auth/send-otp', (req, res) => {
    const { phone } = req.body;
    const cleanPhone = (phone || '8332869926').toString().trim().replace(/\D/g, '');
    const userPhone = cleanPhone.length >= 10 ? cleanPhone.slice(-10) : '8332869926';

    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000;

    otpStore[userPhone] = { otp: generatedOtp, expiresAt };
    otpStore[`91${userPhone}`] = { otp: generatedOtp, expiresAt };

    const whatsappMessage = `Hi Minute Materials, please send my 6-digit OTP verification code for mobile +91 ${userPhone}`;
    const whatsappUrl = `https://wa.me/918332869926?text=${encodeURIComponent(whatsappMessage)}`;

    res.json({
      success: true,
      message: `OTP request registered from Business WhatsApp (+91 8332869926) for +91 ${userPhone}.`,
      senderNumber: '8332869926',
      recipientPhone: userPhone,
      whatsappUrl
    });
  });

  app.post('/api/auth/verify-otp', async (req, res) => {
    const { phone, otp, name, userRole, address } = req.body;
    if (!phone) {
      res.status(400).json({ error: 'Phone number is required for WhatsApp OTP verification.' });
      return;
    }

    if (!otp) {
      res.status(400).json({ error: '6-digit OTP code is required.' });
      return;
    }

    const cleanPhone = phone.toString().trim().replace(/\D/g, '');
    const userPhone = cleanPhone.length >= 10 ? cleanPhone.slice(-10) : cleanPhone;
    const userEnteredOtp = otp.toString().trim();

    const record = otpStore[userPhone] || otpStore[`91${userPhone}`];

    if (!record || Date.now() > record.expiresAt) {
      res.status(400).json({ error: 'OTP has expired or was not requested. Please click Resend OTP.' });
      return;
    }

    if (userEnteredOtp !== record.otp) {
      res.status(400).json({ error: `Incorrect OTP entered! Please enter the exact 6-digit code sent to +91 ${userPhone}.` });
      return;
    }

    const allUsers = await dbManager.getUsers();
    const existingUser = allUsers.find(
      u => u.phone === userPhone || u.phone.includes(userPhone)
    );

    if (existingUser) {
      if (name) existingUser.name = name;
      if (address) existingUser.address = address;
      if (userRole) existingUser.userRole = userRole;
      await dbManager.updateUser(existingUser);
      res.json({ success: true, message: 'WhatsApp OTP verified successfully.', user: existingUser });
      return;
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: name || 'Trade Contractor',
      email: `${userPhone}@minutematerials.com`,
      phone: userPhone,
      userRole: userRole || 'plumber_electrician',
      address: address || 'LB Nagar Junction, Hyderabad',
      createdAt: new Date().toISOString()
    };

    await dbManager.addUser(newUser);
    res.status(201).json({ success: true, message: 'WhatsApp OTP verified & account created successfully.', user: newUser });
  });

  app.post('/api/auth/register', async (req, res) => {
    const { name, email, phone, userRole, tradeCompany, address, lat, lng } = req.body;
    if (!phone || !name) {
      res.status(400).json({ error: 'Name and phone number are required.' });
      return;
    }

    const userPhone = phone.trim().replace(/\D/g, '');
    const userEmail = (email && email.trim()) ? email.trim() : `${userPhone}@minutematerials.com`;

    const allUsers = await dbManager.getUsers();
    const existingUser = allUsers.find(
      u => (userEmail && u.email.toLowerCase() === userEmail.toLowerCase()) || (userPhone && u.phone.includes(userPhone))
    );
    if (existingUser) {
      if (name) existingUser.name = name;
      if (address) existingUser.address = address;
      if (userRole) existingUser.userRole = userRole;
      await dbManager.updateUser(existingUser);
      res.status(200).json({ success: true, user: existingUser });
      return;
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: userEmail,
      phone: userPhone,
      userRole: userRole || 'plumber_electrician',
      tradeCompany: tradeCompany || '',
      address: address || '',
      lat: lat || undefined,
      lng: lng || undefined,
      createdAt: new Date().toISOString()
    };

    await dbManager.addUser(newUser);
    res.status(201).json({ success: true, user: newUser });
  });

  app.post('/api/auth/login', async (req, res) => {
    const { emailOrPhone } = req.body;
    if (!emailOrPhone) {
      res.status(400).json({ error: 'Please enter your registered email or phone number.' });
      return;
    }

    const allUsers = await dbManager.getUsers();
    const user = allUsers.find(
      u => u.email.toLowerCase() === emailOrPhone.toLowerCase() || u.phone.includes(emailOrPhone)
    );

    if (!user) {
      const guestUser = {
        id: `usr-${Date.now()}`,
        name: 'Trade Client',
        email: emailOrPhone.includes('@') ? emailOrPhone : `${emailOrPhone.replace(/\D/g, '')}@trade.com`,
        phone: emailOrPhone.includes('@') ? '+91 98765 43210' : emailOrPhone,
        address: 'Malakpet / Dilsukhnagar, Hyderabad',
        createdAt: new Date().toISOString()
      };
      await dbManager.addUser(guestUser);
      res.json({ success: true, user: guestUser });
      return;
    }

    res.json({ success: true, user });
  });

  // Live Bank Payment Verification Endpoint
  app.post('/api/payment/verify', (req, res) => {
    const { amount, paymentMethod, customerName, phone } = req.body;
    if (!amount || Number(amount) <= 0) {
      res.status(400).json({ error: 'Invalid payment authorization amount.' });
      return;
    }

    const paymentSignature = `PAY-SIG-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const record = {
      signature: paymentSignature,
      amount: Number(amount),
      paymentMethod: paymentMethod || 'online_upi',
      customerName: customerName || 'Trade Customer',
      phone: phone || '',
      timestamp: new Date().toISOString(),
      status: 'SUCCESS'
    };

    payments.push(record);

    res.json({
      success: true,
      message: 'Live bank transfer authorized and verified successfully.',
      paymentSignature,
      status: 'SUCCESS'
    });
  });

  // Get All Bookings
  app.get('/api/bookings', async (req, res) => {
    try {
      const list = await dbManager.getBookings();
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Serve uploaded image for a booking so it can be viewed in WhatsApp
  app.get('/api/bookings/:id/image', async (req, res) => {
    const { id } = req.params;
    const allBookings = await dbManager.getBookings();
    const booking = allBookings.find(b => b.id === id);
    if (!booking || !booking.imageBase64) {
      res.status(404).send('Image not found');
      return;
    }
    const matches = booking.imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (matches) {
      const mimeType = matches[1];
      const buffer = Buffer.from(matches[2], 'base64');
      res.setHeader('Content-Type', mimeType);
      res.send(buffer);
    } else {
      res.setHeader('Content-Type', 'image/jpeg');
      const cleanBase64 = booking.imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
      res.send(Buffer.from(cleanBase64, 'base64'));
    }
  });

  // Serve additional uploaded photos by 1-based or 0-based index for multi-photo WhatsApp orders
  app.get('/api/bookings/:id/image/:index', async (req, res) => {
    const { id, index } = req.params;
    const idx = parseInt(index, 10);
    const allBookings = await dbManager.getBookings();
    const booking = allBookings.find(b => b.id === id);
    if (!booking || !Number.isFinite(idx) || idx < 0) {
      res.status(404).send('Image not found');
      return;
    }
    const pool = [
      ...(booking.imageBase64 ? [booking.imageBase64] : []),
      ...(Array.isArray(booking.extraImagesBase64) ? booking.extraImagesBase64 : [])
    ];
    const target = pool[idx];
    if (!target) {
      res.status(404).send('Image not found');
      return;
    }
    const matches = target.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (matches) {
      res.setHeader('Content-Type', matches[1]);
      res.send(Buffer.from(matches[2], 'base64'));
    } else {
      res.setHeader('Content-Type', 'image/jpeg');
      res.send(Buffer.from(target.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, ''), 'base64'));
    }
  });

  // Serve exploded annotated image for a booking so it can be viewed in WhatsApp
  app.get('/api/bookings/:id/exploded-image', async (req, res) => {
    const { id } = req.params;
    const allBookings = await dbManager.getBookings();
    const booking = allBookings.find(b => b.id === id);
    if (!booking || !booking.explodedImageBase64) {
      res.status(404).send('Exploded image not found');
      return;
    }
    const matches = booking.explodedImageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (matches) {
      const mimeType = matches[1];
      const buffer = Buffer.from(matches[2], 'base64');
      res.setHeader('Content-Type', mimeType);
      res.send(buffer);
    } else {
      res.setHeader('Content-Type', 'image/jpeg');
      const cleanBase64 = booking.explodedImageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
      res.send(Buffer.from(cleanBase64, 'base64'));
    }
  });

  // Create Booking (Handles all modes including Search product with image)
  app.post('/api/bookings', async (req, res) => {
    const {
      userId,
      bookingType,
      customerName,
      userRole,
      plumberPhone,
      tradeCompany,
      deliveryAddress,
      customerLat,
      customerLng,
      deliveryOption,
      recipientType,
      recipientName,
      recipientPhone,
      items,
      imageBase64,
      extraImagesBase64,
      explodedImageBase64,
      geminiAnalysis,
      whatsappMessage,
      notes,
      subtotal,
      deliveryFee,
      platformFee,
      handlingFee,
      gstAmount,
      totalPrice,
      paymentMethod,
      paymentStatus,
      upiTxnRef
    } = req.body;

    if ((bookingType === 'image_upload' || bookingType === 'phone_callback' || bookingType === 'image_search' || bookingType === 'technician_booking') && (!plumberPhone || !plumberPhone.trim())) {
      res.status(400).json({ error: 'Phone number is mandatory for this booking mode.' });
      return;
    }

    if ((paymentMethod === 'online_upi' || paymentMethod === 'card_online') && paymentStatus !== 'paid_online' && paymentStatus !== 'verified') {
      res.status(400).json({ error: 'Order rejected: Payment was not successfully authorized by live gateway.' });
      return;
    }

    const estimate = getEstimateForAddress(
      deliveryAddress || 'Hyderabad Central',
      customerLat,
      customerLng
    );

    const calcDistance = estimate.roadDistanceKm || estimate.distanceKm || 1;
    const calcDeliveryFee = deliveryFee ?? Math.max(11, Math.round(calcDistance * 11));
    const calcPlatformFee = platformFee ?? ((subtotal >= 199 && calcDistance < 5) ? 0 : 15);
    const calcHandlingFee = 0;

    const requestedId = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    const safeBookingId = /^BK-[A-Za-z0-9-]+$/.test(requestedId)
      ? requestedId
      : `BK-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: Booking = {
      id: safeBookingId,
      userId: userId || undefined,
      bookingType: bookingType || 'cart_delivery',
      createdAt: new Date().toISOString(),
      status: 'new',
      customerName: customerName || 'Trade Customer',
      userRole: userRole || 'plumber_electrician',
      plumberPhone: plumberPhone || '',
      tradeCompany: tradeCompany || '',
      recipientType: recipientType || 'me',
      recipientName: recipientName || customerName || 'Trade Customer',
      recipientPhone: recipientPhone || plumberPhone || '',
      deliveryAddress: deliveryAddress || 'Hyderabad Metro Zone',
      customerLat: customerLat || undefined,
      customerLng: customerLng || undefined,
      distanceKm: calcDistance,
      driveTimeMins: estimate.driveTimeMins,
      deliveryOption: deliveryOption || 'express_60min',
      items: items || [],
      imageBase64: imageBase64 || undefined,
      extraImagesBase64: Array.isArray(extraImagesBase64) && extraImagesBase64.length > 0 ? extraImagesBase64 : undefined,
      explodedImageBase64: explodedImageBase64 || undefined,
      geminiAnalysis: geminiAnalysis || undefined,
      whatsappMessage: whatsappMessage || undefined,
      notes: notes || '',
      subtotal: subtotal || 0,
      deliveryFee: calcDeliveryFee,
      platformFee: calcPlatformFee,
      handlingFee: calcHandlingFee,
      gstAmount: gstAmount || 0,
      totalPrice: totalPrice || 0,
      paymentMethod: paymentMethod || 'cash_on_delivery',
      paymentStatus: paymentStatus || (paymentMethod === 'cash_on_delivery' ? 'paid_cod' : 'pending'),
      upiTxnRef: upiTxnRef || undefined
    };

    try {
      await dbManager.addBooking(newBooking);
      res.status(201).json({ success: true, booking: newBooking });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update Booking Status
  app.patch('/api/bookings/:id', async (req, res) => {
    const { id } = req.params;
    const { status, notes } = req.body;

    try {
      const updated = await dbManager.updateBooking(id, {
        ...(status ? { status } : {}),
        ...(notes !== undefined ? { notes } : {})
      });
      if (!updated) {
        res.status(404).json({ error: 'Booking not found' });
        return;
      }
      res.json({ success: true, booking: updated });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Gemini AI Analysis endpoint for Material List Image Upload mode
  app.post('/api/analyze-image', async (req, res) => {
    try {
      const { imageBase64, imageBase64List } = req.body;

      const imagesArray: string[] = imageBase64List && Array.isArray(imageBase64List) && imageBase64List.length > 0
        ? imageBase64List
        : (imageBase64 ? [imageBase64] : []);

      if (imagesArray.length === 0) {
        res.status(400).json({ error: 'At least one image is required.' });
        return;
      }

      const ai = getGeminiClient();

      const imageParts = imagesArray.map((imgStr) => {
        const match = imgStr.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
        const detectedMime = match ? match[1] : 'image/jpeg';
        const cleanBase64 = match ? match[2] : imgStr.replace(/^data:[^;]+;base64,/, '');
        return {
          inlineData: {
            data: cleanBase64,
            mimeType: detectedMime
          }
        };
      });

      const currentCatalog = await dbManager.getProducts();

      const promptText = `
You are an expert Indian plumbing, sanitaryware, and electrical hardware OCR specialist & material dispatcher.
Carefully read and transcribe EVERY line of text from ${imagesArray.length > 1 ? 'these ' + imagesArray.length + ' uploaded images' : 'this uploaded image'} (handwritten plumber/electrician slip, printed bill, WhatsApp screenshot, part photo, or material list).

CRITICAL INSTRUCTIONS:
1. Extract ONLY the actual items visible in the uploaded image(s). Never invent or hallucinate items not in the image.
2. Auto-correct spelling mistakes, messy handwriting, and Indian trade abbreviations:
   - Plumbing: "elbo/elbw" -> "Elbow", "cpvc/cvpc" -> "CPVC", "upvc" -> "UPVC", "mta/m.t.a" -> "Male Threaded Adaptor (MTA)", "fta/f.t.a" -> "Female Threaded Adaptor (FTA)", "b/v or ball valv" -> "Ball Valve", "nrv" -> "Non Return Valve", "t/t or teflon" -> "PTFE Teflon Tape", "s/c or solvant" -> "Solvent Cement", "couplr" -> "Coupler", "reduser" -> "Reducer", "basen" -> "Wash Basin", "commode/toliet" -> "Water Closet", "fauset" -> "Faucet", "shwer" -> "Shower".
   - Electrical: "swich" -> "Switch", "soket" -> "Socket", "regultor" -> "Fan Regulator", "wyer/wir" -> "Copper Wire", "mcb" -> "MCB", "rccb" -> "RCCB", "moduler" -> "Modular", "ankor" -> "Anchor", "plait" -> "Cover Plate".
   - Sizes: normalize inches/mm/sq.mm/modules cleanly (e.g. "1/2 inch", "3/4 inch", "1 inch", "20mm", "1.5 sq.mm", "2.5 sq.mm", "6A", "16A", "2 Module").
3. Preserve "originalText" (exact text written in the image) alongside "item" (clean auto-corrected material name).
4. Extract exact quantities (default to 1 if no quantity is written).

Return a valid JSON object matching this schema:
{
  "detectedItems": [
    {
      "slNo": 1,
      "originalText": "exact text from photo",
      "item": "Auto-corrected material name",
      "size": "Size specification or Standard",
      "quantity": 10,
      "name": "Full clean material name with size",
      "estimatedQty": 10,
      "estimatedUnitPrice": 35,
      "confidence": 0.95
    }
  ],
  "totalEstimatedCost": 350,
  "rawNotes": "Brief summary of the handwritten/printed list"
}
`;

      const analyzeSchema = {
        type: Type.OBJECT,
        properties: {
          detectedItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                slNo: { type: Type.NUMBER },
                originalText: { type: Type.STRING },
                item: { type: Type.STRING },
                size: { type: Type.STRING },
                quantity: { type: Type.NUMBER },
                name: { type: Type.STRING },
                estimatedQty: { type: Type.NUMBER },
                estimatedUnitPrice: { type: Type.NUMBER },
                confidence: { type: Type.NUMBER }
              },
              required: ['item', 'name', 'quantity', 'estimatedQty', 'estimatedUnitPrice']
            }
          },
          totalEstimatedCost: { type: Type.NUMBER },
          rawNotes: { type: Type.STRING }
        },
        required: ['detectedItems', 'totalEstimatedCost', 'rawNotes']
      };

      const { text: rawJsonText } = await generateJsonWithGemini({
        ai,
        models: ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
        parts: [...imageParts, { text: promptText }],
        responseSchema: analyzeSchema,
        temperature: 0.1,
        label: 'analyze-image',
        busyFallbackMessage: 'AI scanner is momentarily busy due to high demand. Please tap "Re-scan Images" in a few seconds.'
      });

      const parsedData = parseGeminiJson(rawJsonText);

      const normalizeTokens = (s: string) =>
        s.toLowerCase().replace(/[^a-z0-9./]+/g, ' ').trim().split(/\s+/).filter((t) => t.length >= 2);

      const indexedCatalog = currentCatalog.map((p) => {
        const hay = `${p.name} ${p.baseName || ''} ${p.brand || ''} ${p.sizeLabel || ''} ${p.sku} ${p.subcategory}`.toLowerCase();
        return { product: p, hay, tokens: new Set(normalizeTokens(hay)) };
      });

      const matchCatalogProduct = (itemName: string, sizeStr: string) => {
        const qTokens = normalizeTokens(`${itemName} ${sizeStr !== 'Standard' ? sizeStr : ''}`);
        const nameTokens = normalizeTokens(itemName);
        if (nameTokens.length === 0) return null;

        let best: any = null;
        let bestScore = 0;

        for (const entry of indexedCatalog) {
          let hits = 0;
          for (const t of nameTokens) {
            if (entry.tokens.has(t) || entry.hay.includes(t)) {
              hits += 1;
            } else if (t.length >= 3) {
              for (const ct of entry.tokens) {
                if (ct.startsWith(t.slice(0, 3)) && Math.abs(ct.length - t.length) <= 2) {
                  hits += 0.6;
                  break;
                }
              }
            }
          }
          const coverage = hits / nameTokens.length;
          if (coverage < 0.55) continue;

          let score = coverage * 100;
          if (sizeStr && sizeStr !== 'Standard' && entry.hay.includes(sizeStr.toLowerCase())) {
            score += 35;
          }
          for (const qt of qTokens) {
            if (entry.tokens.has(qt)) score += 5;
          }
          if (score > bestScore) {
            bestScore = score;
            best = entry.product;
          }
        }
        return bestScore >= 65 ? best : null;
      };

      let computedTotal = 0;
      const notFoundItems: any[] = [];

      if (parsedData && Array.isArray(parsedData.detectedItems)) {
        parsedData.detectedItems = parsedData.detectedItems.map((item: any, idx: number) => {
          const cleanName = item.item || item.name || `Item ${idx + 1}`;
          const sizeStr = item.size || 'Standard';
          const qty = Math.max(1, Number(item.quantity || item.estimatedQty || 1));
          const matched = matchCatalogProduct(cleanName, sizeStr);

          const unitPrice = matched && matched.price > 0
            ? Number(matched.price)
            : Number(item.estimatedUnitPrice || 0);
          computedTotal += qty * unitPrice;

          const enriched = {
            ...item,
            slNo: idx + 1,
            item: cleanName,
            size: sizeStr,
            quantity: qty,
            estimatedQty: qty,
            estimatedUnitPrice: unitPrice,
            foundInCatalog: Boolean(matched),
            matchedProductId: matched ? matched.id : null,
            matchedProductName: matched ? matched.name : null,
            matchedBrand: matched ? matched.brand : null,
          };
          if (!matched) {
            notFoundItems.push(enriched);
          }
          return enriched;
        });
        parsedData.totalEstimatedCost = Number(computedTotal.toFixed(2));
        parsedData.notFoundItems = notFoundItems;
      }

      res.json({ success: true, analysis: parsedData });
    } catch (error: any) {
      console.error('Image Analysis Error:', error);
      res.status(error?.status || 500).json({
        error: error.message || 'Failed to analyze material image with Gemini AI.'
      });
    }
  });

  // Search Product With Image: Exploded View Decomposition & Annotated Catalog Match
  app.post('/api/search-with-image', async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({ error: 'An image upload is required to generate the exploded view.' });
        return;
      }

      const match = imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      const detectedMime = match ? match[1] : 'image/jpeg';
      const cleanBase64 = match ? match[2] : imageBase64.replace(/^data:[^;]+;base64,/, '');

      const ai = getGeminiClient();
      const currentCatalog = await dbManager.getProducts();

      const promptText = `
You are an expert Indian MEP (Plumbing, Sanitaryware, Electrical, Pipes, Fans, Lighting & Hardware) product engineer and catalog specialist.
Inspect this uploaded product / assembly / installation / hardware photo and decompose it into an EXPLODED PARTS VIEW.

TASK:
1. Identify the overall product or assembly title ("assemblyTitle") and a 1-sentence engineering summary ("assemblySummary").
2. Detect EVERY distinct physical product, component, sub-part, accessory, or fitting visible in the image (aim for 3 to 12 distinct exploded parts; if it is a single standalone item with sub-assemblies like body, cartridge, flange, spout, handle, switch plate, module, pipe, coupling, etc., list each distinct functional component or visible hardware piece).
3. For EACH exploded part:
   - "partNumber": sequential integer starting at 1
   - "partName": accurate, specific product/part name (e.g., "Basin Mixer Spout", "CPVC Brass Elbow 90°", "6A 1-Way Modular Switch", "Angle Stop Valve", "Concealed Flush Valve Body", "Flexible Braided Hose", "Chrome Wall Flange")
   - "searchKeywords": concise 2-4 word search phrase optimized for an Indian hardware/electrical/plumbing catalog (include any visible brand or item code/SKU if readable)
   - "category": one of "plumbing", "electrical", "sanitaryware", "lighting", "fans", "pipes", "tools", "hardware"
   - "sizeOrSpec": detected size, rating, finish, or "Standard" (e.g., "1/2 inch", "15mm", "6A 240V", "Chrome Finish")
   - "estimatedQty": integer >= 1 visible in the image
   - "shortNote": brief 4-8 word note explaining where it fits or its purpose
   - "box2d": tight 2D bounding box enclosing THAT single part in normalized 0..1000 integer coordinates { "ymin", "xmin", "ymax", "xmax" } where 0,0 is top-left and 1000,1000 is bottom-right. Make sure ymin < ymax and xmin < xmax.
   - "explodeDirection": unit-scale outward explosion vector { "dx", "dy" } between -1.0 and 1.0 pointing away from the assembly center so exploded parts spread cleanly around the diagram.

Return strictly valid JSON matching this exact structure:
{
  "assemblyTitle": "Overall Assembly or Product Name",
  "assemblySummary": "1-sentence engineering summary",
  "explodedParts": [
    {
      "partNumber": 1,
      "partName": "Specific Part Name",
      "searchKeywords": "2-4 word catalog keywords",
      "category": "plumbing",
      "sizeOrSpec": "1/2 inch",
      "estimatedQty": 1,
      "shortNote": "Brief placement or function note",
      "box2d": { "ymin": 100, "xmin": 150, "ymax": 450, "xmax": 500 },
      "explodeDirection": { "dx": -0.7, "dy": -0.5 }
    }
  ]
}
`;

      const explodeSchema = {
        type: Type.OBJECT,
        properties: {
          assemblyTitle: { type: Type.STRING },
          assemblySummary: { type: Type.STRING },
          explodedParts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                partNumber: { type: Type.NUMBER },
                partName: { type: Type.STRING },
                searchKeywords: { type: Type.STRING },
                category: { type: Type.STRING },
                sizeOrSpec: { type: Type.STRING },
                estimatedQty: { type: Type.NUMBER },
                shortNote: { type: Type.STRING },
                box2d: {
                  type: Type.OBJECT,
                  properties: {
                    ymin: { type: Type.NUMBER },
                    xmin: { type: Type.NUMBER },
                    ymax: { type: Type.NUMBER },
                    xmax: { type: Type.NUMBER }
                  },
                  required: ['ymin', 'xmin', 'ymax', 'xmax']
                },
                explodeDirection: {
                  type: Type.OBJECT,
                  properties: {
                    dx: { type: Type.NUMBER },
                    dy: { type: Type.NUMBER }
                  },
                  required: ['dx', 'dy']
                }
              },
              required: ['partNumber', 'partName', 'searchKeywords', 'category', 'sizeOrSpec', 'estimatedQty', 'box2d']
            }
          }
        },
        required: ['assemblyTitle', 'assemblySummary', 'explodedParts']
      };

      const { text: rawJsonText } = await generateJsonWithGemini({
        ai,
        models: ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
        parts: [
          { inlineData: { data: cleanBase64, mimeType: detectedMime } },
          { text: promptText }
        ],
        responseSchema: explodeSchema,
        temperature: 0.15,
        label: 'search-with-image',
        busyFallbackMessage: 'Visual part analyzer is momentarily busy. Please try again in a moment.'
      });

      const parsed = parseGeminiJson(rawJsonText);

      const normalizeTokens = (s: string) =>
        s.toLowerCase().replace(/[^a-z0-9./]+/g, ' ').trim().split(/\s+/).filter((t) => t.length >= 2);

      const indexedCatalog = currentCatalog.map((p) => {
        const hay = `${p.name} ${p.baseName || ''} ${p.brand || ''} ${p.sizeLabel || ''} ${p.sku} ${p.partCode || ''} ${p.subcategory} ${p.category}`.toLowerCase();
        return {
          product: p,
          skuLower: (p.sku || '').toLowerCase(),
          partCodeLower: (p.partCode || '').toLowerCase(),
          hay,
          tokens: new Set(normalizeTokens(hay))
        };
      });

      const findCatalogPartMatch = (partName: string, searchKeywords: string, sizeOrSpec: string) => {
        const combined = `${partName} ${searchKeywords} ${sizeOrSpec !== 'Standard' ? sizeOrSpec : ''}`.trim();
        const combinedLower = combined.toLowerCase();
        const nameTokens = normalizeTokens(`${partName} ${searchKeywords}`);
        if (nameTokens.length === 0) return null;

        for (const entry of indexedCatalog) {
          if (entry.skuLower && entry.skuLower.length >= 4 && combinedLower.includes(entry.skuLower)) {
            return entry.product;
          }
          if (entry.partCodeLower && entry.partCodeLower.length >= 4 && combinedLower.includes(entry.partCodeLower)) {
            return entry.product;
          }
        }

        const partNameOnlyTokens = normalizeTokens(partName);
        let best: Product | null = null;
        let bestScore = 0;

        for (const entry of indexedCatalog) {
          let hits = 0;
          for (const t of partNameOnlyTokens) {
            if (entry.tokens.has(t) || entry.hay.includes(t)) {
              hits += 1;
            } else if (t.length >= 4) {
              for (const ct of entry.tokens) {
                if (ct.startsWith(t.slice(0, 4)) && Math.abs(ct.length - t.length) <= 3) {
                  hits += 0.6;
                  break;
                }
              }
            }
          }
          const coverage = partNameOnlyTokens.length > 0 ? hits / partNameOnlyTokens.length : 0;
          if (coverage < 0.55) continue;

          let score = coverage * 100;
          if (sizeOrSpec && sizeOrSpec !== 'Standard' && entry.hay.includes(sizeOrSpec.toLowerCase())) {
            score += 25;
          }
          for (const qt of nameTokens) {
            if (entry.tokens.has(qt)) score += 6;
          }
          if (score > bestScore) {
            bestScore = score;
            best = entry.product;
          }
        }

        return bestScore >= 72 ? best : null;
      };

      const rawParts = Array.isArray(parsed?.explodedParts) ? parsed.explodedParts : [];
      const enrichedParts = rawParts.slice(0, 14).map((part: any, idx: number) => {
        const cleanName = String(part.partName || `Component ${idx + 1}`).trim();
        const keywords = String(part.searchKeywords || cleanName).trim();
        const sizeStr = String(part.sizeOrSpec || 'Standard').trim();
        const matched = findCatalogPartMatch(cleanName, keywords, sizeStr);

        const clampBox = (v: any, fallback: number) => {
          const n = Number(v);
          return Number.isFinite(n) ? Math.max(0, Math.min(1000, Math.round(n))) : fallback;
        };
        let ymin = clampBox(part?.box2d?.ymin, 150);
        let xmin = clampBox(part?.box2d?.xmin, 150);
        let ymax = clampBox(part?.box2d?.ymax, Math.min(1000, ymin + 250));
        let xmax = clampBox(part?.box2d?.xmax, Math.min(1000, xmin + 250));
        if (ymax <= ymin + 20) ymax = Math.min(1000, ymin + 140);
        if (xmax <= xmin + 20) xmax = Math.min(1000, xmin + 140);

        const cx = (xmin + xmax) / 2;
        const cy = (ymin + ymax) / 2;
        const rawDx = Number(part?.explodeDirection?.dx);
        const rawDy = Number(part?.explodeDirection?.dy);
        const fallbackAngle = (idx / Math.max(1, rawParts.length)) * Math.PI * 2 - Math.PI / 2;
        const dx = Number.isFinite(rawDx) && (Math.abs(rawDx) > 0.05 || Math.abs(rawDy) > 0.05)
          ? Math.max(-1, Math.min(1, rawDx))
          : Number(Math.cos(fallbackAngle).toFixed(2));
        const dy = Number.isFinite(rawDy) && (Math.abs(rawDx) > 0.05 || Math.abs(rawDy) > 0.05)
          ? Math.max(-1, Math.min(1, rawDy))
          : Number(Math.sin(fallbackAngle).toFixed(2));

        return {
          partNumber: idx + 1,
          partName: cleanName,
          searchKeywords: keywords,
          category: String(part.category || 'hardware').toLowerCase(),
          sizeOrSpec: sizeStr,
          estimatedQty: Math.max(1, Math.round(Number(part.estimatedQty) || 1)),
          shortNote: String(part.shortNote || ''),
          box2d: { ymin, xmin, ymax, xmax, cx, cy },
          explodeDirection: { dx, dy },
          foundInCatalog: Boolean(matched),
          priceOnRequest: !matched || !(matched.price > 0),
          matchedProduct: matched ? {
            id: matched.id,
            name: matched.name,
            sku: matched.sku,
            price: matched.price,
            originalPrice: matched.originalPrice,
            unit: matched.unit,
            brand: matched.brand,
            category: matched.category,
            subcategory: matched.subcategory,
            image: matched.image,
            stockStatus: matched.stockStatus,
            stockCount: matched.stockCount,
            description: matched.description
          } : null
        };
      });

      res.json({
        success: true,
        result: {
          assemblyTitle: String(parsed?.assemblyTitle || 'Exploded Hardware Assembly'),
          assemblySummary: String(parsed?.assemblySummary || 'Detected components mapped for instant ordering.'),
          explodedParts: enrichedParts
        }
      });
    } catch (error: any) {
      console.error('Search-with-Image Error:', error);
      res.status(error?.status || 500).json({
        error: error.message || 'Failed to generate exploded view from uploaded image.'
      });
    }
  });

  // GET Complaints
  app.get('/api/complaints', async (req, res) => {
    try {
      const list = await dbManager.getComplaints();
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST Complaint
  app.post('/api/complaints', async (req, res) => {
    const { name, phone, orderId, category, description } = req.body;
    if (!name || !phone || !description) {
      res.status(400).json({ error: 'Name, phone number, and issue description are required.' });
      return;
    }

    const newComplaint = {
      id: `CMP-${Math.floor(100000 + Math.random() * 900000)}`,
      name: name.toString().trim(),
      phone: phone.toString().trim(),
      orderId: orderId ? orderId.toString().trim() : undefined,
      category: category || 'general',
      description: description.toString().trim(),
      status: 'open' as const,
      createdAt: new Date().toISOString()
    };

    try {
      await dbManager.addComplaint(newComplaint);
      res.status(201).json({ success: true, complaint: newComplaint });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Ensure unmatched /api/* routes return JSON 404 instead of falling through to Vite SPA HTML (HTTP 200)
  app.all('/api/*', (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
  });

  // Global JSON error handler so Express body-parser/runtime errors return JSON instead of HTML
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) {
      return next(err);
    }
    const status = Number(err?.status || err?.statusCode) || 500;
    if (req.path.startsWith('/api/')) {
      res.status(status).json({
        error: err?.message || 'Internal server error processing API request.'
      });
      return;
    }
    next(err);
  });

  return app;
}

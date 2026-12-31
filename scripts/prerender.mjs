import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const ssrOutDir = path.join(rootDir, 'dist-ssr');

const STATIC_ROUTES = [
  '/',
  '/about',
  '/categories',
  '/blog',
  '/faqs',
  '/contact',
  '/privacy-policy',
  '/terms',
  '/scanner',
];

async function runPrerender() {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build before prerender.mjs.');
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, 'utf-8');

  console.log('[Prerender] Building SSR bundle...');
  await build({
    configFile: path.join(rootDir, 'vite.config.ts'),
    logLevel: 'silent',
    build: {
      ssr: path.join(rootDir, 'src/entry-server.tsx'),
      outDir: ssrOutDir,
      emptyOutDir: true,
      rollupOptions: {
        output: {
          entryFileNames: 'entry-server.mjs',
        },
      },
    },
  });

  const serverEntryUrl = pathToFileURL(path.join(ssrOutDir, 'entry-server.mjs')).href;
  const {
    renderRoute,
    injectSsrIntoHtml,
    ACTIVE_CATEGORY_IDS,
    getProductPrerenderEntries,
    generateStaticSitemapXml,
  } = await import(serverEntryUrl);

  // 1. Prerender core homepage, info pages & unlisted /scanner
  for (const routePath of STATIC_ROUTES) {
    const rendered = renderRoute(routePath);
    const fullHtml = injectSsrIntoHtml(templateHtml, rendered);
    const outFile =
      routePath === '/'
        ? indexHtmlPath
        : path.join(distDir, routePath.replace(/^\/+/, ''), 'index.html');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, fullHtml, 'utf-8');
  }
  console.log(`[Prerender] Generated ${STATIC_ROUTES.length} static HTML routes.`);

  // 2. Prerender real category catalog views (/?category=...) served via Vercel query rewrite
  const catIds = Array.isArray(ACTIVE_CATEGORY_IDS) ? ACTIVE_CATEGORY_IDS : [];
  for (const catId of catIds) {
    const rendered = renderRoute(`/?category=${encodeURIComponent(catId)}`);
    const fullHtml = injectSsrIntoHtml(templateHtml, rendered);
    const outFile = path.join(distDir, '_categories', catId, 'index.html');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, fullHtml, 'utf-8');
  }
  console.log(`[Prerender] Generated ${catIds.length} category view HTML snapshots (${catIds.join(', ')}).`);

  // 3. Fast per-product static SEO HTML pages (/products/[category]/[product-slug]/index.html)
  const productEntries =
    typeof getProductPrerenderEntries === 'function' ? getProductPrerenderEntries() : [];
  for (const entry of productEntries) {
    const fullHtml = injectSsrIntoHtml(templateHtml, entry);
    const outFile = path.join(distDir, entry.routePath.replace(/^\/+/, ''), 'index.html');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, fullHtml, 'utf-8');
  }
  console.log(`[Prerender] Generated ${productEntries.length} per-product SEO HTML files.`);

  // 4. Generate clean XML sitemap (dist + public)
  if (typeof generateStaticSitemapXml === 'function') {
    const sitemapXml = generateStaticSitemapXml();
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
    fs.writeFileSync(path.join(rootDir, 'public', 'sitemap.xml'), sitemapXml, 'utf-8');
    console.log('[Prerender] Generated dist/sitemap.xml and public/sitemap.xml.');
  }

  fs.rmSync(ssrOutDir, { recursive: true, force: true });
  console.log('[Prerender] Static prerendering complete.');
}

runPrerender().catch((err) => {
  console.error('[Prerender] Failed:', err);
  process.exit(1);
});

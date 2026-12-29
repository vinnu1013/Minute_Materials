import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const ssrOutDir = path.join(rootDir, 'dist-ssr');

const ROUTES_TO_PRERENDER = [
  '/',
  '/plumbing-materials-lb-nagar',
  '/electrical-materials-lb-nagar',
  '/hardware-supplies-lb-nagar',
  '/plumbers-electricians-lb-nagar',
  '/bulk-orders-hyderabad',
  '/about',
  '/categories',
  '/blog',
  '/faqs',
  '/contact',
  '/privacy-policy',
  '/terms',
  '/delivery/lb-nagar',
  '/delivery/vanasthalipuram',
  '/delivery/hastinapuram',
  '/delivery/nagole',
  '/delivery/kothapet',
  '/delivery/uppal',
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
    LOCATION_SLUGS,
    generateStaticSitemapXml,
  } = await import(serverEntryUrl);

  const locationRoutes = Array.isArray(LOCATION_SLUGS)
    ? LOCATION_SLUGS.map((slug) => `/locations/${slug}`)
    : [];

  const allRoutes = [...ROUTES_TO_PRERENDER, ...locationRoutes];

  for (const routePath of allRoutes) {
    const rendered = renderRoute(routePath);
    const fullHtml = injectSsrIntoHtml(templateHtml, rendered);

    const outFile =
      routePath === '/'
        ? indexHtmlPath
        : path.join(distDir, routePath.replace(/^\/+/, ''), 'index.html');

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, fullHtml, 'utf-8');
  }
  console.log(`[Prerender] Generated ${allRoutes.length} prerendered HTML routes.`);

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

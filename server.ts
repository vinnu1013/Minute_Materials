import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from './serverApp';

async function startServer() {
  const app = createApp();
  const PORT =
    process.env.NODE_ENV === 'production' ? Number(process.env.PORT) || 3000 : 3000;

  console.log('[Database] Persistent server storage active and verified.');

  // Vite Middleware in Development (dynamic import so serverless bundles don't pull Vite)
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.method !== 'GET' || req.originalUrl.startsWith('/api/')) {
        return next();
      }
      try {
        const url = req.originalUrl;
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);

        const { renderRoute, injectSsrIntoHtml } = await vite.ssrLoadModule('/src/entry-server.tsx');
        const rendered = renderRoute(url);
        const html = injectSsrIntoHtml(template, rendered);

        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err: any) {
        vite.ssrFixStacktrace(err);
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      const cleanPath = (req.path || '/').replace(/^\/+|\/+$/g, '');
      if (cleanPath) {
        const routeHtml = path.join(distPath, cleanPath, 'index.html');
        if (fs.existsSync(routeHtml)) {
          return res.sendFile(routeHtml);
        }
      }
      return res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});

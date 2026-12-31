import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl = document.getElementById('root')!;
const appTree = (
  <StrictMode>
    <App />
  </StrictMode>
);

const isStaticSeoFallback =
  rootEl.firstElementChild?.getAttribute('data-seo-fallback') === 'true';

if (rootEl.hasChildNodes() && rootEl.firstElementChild && !isStaticSeoFallback) {
  hydrateRoot(rootEl, appTree);
} else {
  createRoot(rootEl).render(appTree);
}

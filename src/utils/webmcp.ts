export interface WebMcpRegistrationHandlers {
  onSearch: (query: string) => void;
  onSelectCategory: (category: string) => void;
  onNavigatePage: (page: 'home' | 'about' | 'categories' | 'blog' | 'faqs' | 'contact' | 'privacy' | 'terms') => void;
  getCatalogSnapshot: () => Array<{
    id: string;
    name: string;
    brand?: string;
    category: string;
    price: number;
    unit: string;
    stockStatus: string;
  }>;
}

let toolsRegistered = false;

export function registerWebMcpTools(handlers: WebMcpRegistrationHandlers): void {
  if (typeof navigator === 'undefined') return;
  const mc = (navigator as unknown as {
    modelContext?: {
      registerTool?: (tool: {
        name: string;
        description: string;
        inputSchema: Record<string, unknown>;
        execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
      }) => void;
    };
  }).modelContext;

  if (!mc || typeof mc.registerTool !== 'function' || toolsRegistered) {
    return;
  }

  try {
    toolsRegistered = true;

    mc.registerTool({
      name: 'siteSearch',
      description:
        'Search Minute Materials catalog by product name, brand, pipe diameter, wire gauge, or SKU code and return matching items with INR pricing.',
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Material name, brand, size, or SKU to search (e.g., CPVC elbow, FRLS wire, ceiling fan)',
          },
          category: {
            type: 'string',
            description: 'Optional category filter: all, plumbing, electrical, fans, lights, or tools',
          },
        },
        required: ['query'],
      },
      execute: async (args) => {
        const query = String(args?.query || '').trim();
        const category = typeof args?.category === 'string' ? args.category.trim().toLowerCase() : '';
        if (category) {
          handlers.onSelectCategory(category);
        }
        handlers.onSearch(query);

        const qLower = query.toLowerCase();
        const matches = handlers
          .getCatalogSnapshot()
          .filter((item) => {
            const catOk = !category || category === 'all' || item.category.toLowerCase() === category;
            if (!catOk) return false;
            if (!qLower) return true;
            return `${item.name} ${item.brand || ''} ${item.category} ${item.id}`
              .toLowerCase()
              .includes(qLower);
          })
          .slice(0, 12);

        return {
          query,
          matchCount: matches.length,
          results: matches,
        };
      },
    });

    mc.registerTool({
      name: 'navigateToSection',
      description:
        'Navigate to a storefront page (/about, /categories, /blog, /faqs, /contact, /privacy-policy, /terms) or scroll to an in-page section (#catalog, #buying-guide, #how-to-order, #comparison, #faq).',
      inputSchema: {
        type: 'object',
        properties: {
          target: {
            type: 'string',
            description: 'Target path or section anchor (e.g., /categories, /faqs, #buying-guide, #comparison, #faq)',
          },
        },
        required: ['target'],
      },
      execute: async (args) => {
        const target = String(args?.target || '/').trim();
        if (target.startsWith('#')) {
          const anchor = target.slice(1).toLowerCase();
          const targetPage =
            anchor === 'how-to-order' || anchor === 'comparison' || anchor === 'glossary'
              ? 'blog'
              : anchor === 'faq' || anchor === 'faq-answers'
              ? 'faqs'
              : 'home';
          handlers.onNavigatePage(targetPage);
          if (typeof document !== 'undefined') {
            setTimeout(() => {
              document.getElementById(target.slice(1))?.scrollIntoView({ behavior: 'smooth' });
            }, 80);
          }
          return { navigatedTo: target, page: targetPage };
        }
        const clean = target.toLowerCase().replace(/\/+$/, '') || '/';
        const pageMap: Record<string, 'home' | 'about' | 'categories' | 'blog' | 'faqs' | 'contact' | 'privacy' | 'terms'> = {
          '/': 'home',
          '/about': 'about',
          '/categories': 'categories',
          '/blog': 'blog',
          '/faqs': 'faqs',
          '/contact': 'contact',
          '/privacy-policy': 'privacy',
          '/terms': 'terms',
        };
        const page = pageMap[clean] || 'home';
        handlers.onNavigatePage(page);
        return { navigatedTo: clean, page };
      },
    });
  } catch {
    // Gracefully ignore if host browser restricts WebMCP registration
  }
}

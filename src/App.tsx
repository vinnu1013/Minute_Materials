import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { ProductCatalog } from './components/ProductCatalog';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { PhoneBookingModal } from './components/PhoneBookingModal';
import { ImageBookingModal } from './components/ImageBookingModal';
import { TechnicianBookingModal } from './components/TechnicianBookingModal';
import { AdminPanel } from './components/AdminPanel';
import { PriceDropModal } from './components/PriceDropModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { DeliveryAreasModal } from './components/DeliveryAreasModal';
import { CompanyPages, CompanyPageId } from './components/CompanyPages';
import { ProductDetailPage } from './components/ProductDetailPage';
import { HomeAeoGeoGuide } from './components/HomeAeoGeoGuide';
import { DeliveryZonePage } from './components/DeliveryZonePage';
import { SeoLandingPage } from './components/SeoLandingPage';
import { LocationPage } from './components/LocationPage';
import { ScannerPage } from './components/ScannerPage';
import { registerWebMcpTools } from './utils/webmcp';
import { initGlobalClickFeedback } from './utils/clickFeedback';
import {
  DEFAULT_ROBOTS,
  NOINDEX_FOLLOW_ROBOTS,
  ROUTE_META,
  PAGE_PATHS,
  SITE_URL,
  getCategorySeoInfo,
  getDeliveryZoneMeta,
  getSeoLandingMeta,
  resolvePageFromPath,
} from './utils/seoMeta';
import { getDeliveryZoneBySlug, resolveDeliveryZoneFromPath } from './data/deliveryZones';
import { getLocationBySlug, resolveLocationFromPath } from './data/locations';
import {
  buildProductSeoMetadata,
  findProductFromSeoPath,
  getCanonicalProductPath,
} from './utils/productSeo';
import {
  getSeoLandingBySlug,
  resolveSeoLandingFromPath,
  type SeoLandingSlug,
} from './data/seoLandingPages';

import { Product, CartItem, Booking, StoreSettings, CategoryConfig, VisualSearchAttachments } from './types';
import { generateDirectWhatsAppChatUrl, openDirectWhatsAppChat } from './utils/whatsapp';
import {
  ADMIN_STORE_SETTINGS,
  ADMIN_CATEGORIES,
  BASE_INITIAL_PRODUCTS,
  MY_PRODUCTS,
  PRODUCT_UPDATES,
  REMOVE_PRODUCTS,
  CATEGORY_BULK_PRICE_PERCENT,
  buildCompiledInitialProducts,
  computeProductsHashMap,
  getCodeConfigSignature,
} from './admin/compiledCatalog';
import { groupProductsByBaseName, getProductGroupKey } from './utils/productGrouping';
import { WhatsAppDancingAnimeIcon } from './components/BrandIcons';

function resolveProductIdFromPath(pathname: string, allProducts: Product[]): string | null {
  const cleanPath = (pathname || '').split('?')[0].split('#')[0];
  const legacyMatch = cleanPath.match(/^\/product\/([^/?#]+)/i);
  if (legacyMatch && legacyMatch[1]) {
    try {
      return decodeURIComponent(legacyMatch[1]);
    } catch {
      return legacyMatch[1];
    }
  }
  const seoMatch = findProductFromSeoPath(cleanPath, allProducts);
  if (seoMatch) return seoMatch.id;
  return null;
}

function isProductSeoPath(pathname: string): boolean {
  const cleanPath = (pathname || '').split('?')[0].split('#')[0];
  return /^\/products\/[^/?#]+\/[^/?#]+\/?$/i.test(cleanPath);
}

function isScannerPath(pathname: string): boolean {
  const cleanPath = (pathname || '').split('?')[0].split('#')[0].toLowerCase();
  return cleanPath === '/scanner' || cleanPath === '/scanner/';
}

function resolveCategoryFromUrl(urlOrSearch?: string): string {
  if (!urlOrSearch) return 'all';
  const queryPart = urlOrSearch.includes('?') ? urlOrSearch.split('?')[1].split('#')[0] : urlOrSearch;
  try {
    const params = new URLSearchParams(queryPart);
    const cat = params.get('category');
    return cat && cat.trim() ? cat.trim().toLowerCase() : 'all';
  } catch {
    return 'all';
  }
}

interface AppProps {
  initialPath?: string;
}

export default function App({ initialPath }: AppProps = {}) {
  const currentCodeSig = getCodeConfigSignature();

  const [products, setProducts] = useState<Product[]>(() => buildCompiledInitialProducts());
  const [categories, setCategories] = useState<CategoryConfig[]>(() => ADMIN_CATEGORIES);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => ADMIN_STORE_SETTINGS);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [hasHydratedStorage, setHasHydratedStorage] = useState(false);

  // Modal Visibility States
  const [isPriceDropOpen, setIsPriceDropOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  const [deliveryAddress, setDeliveryAddress] = useState<string>('LB Nagar Ring Road Junction, Hyderabad');
  const [cart, setCart] = useState<CartItem[]>([]);

  // Hydrate persisted cart, categories, settings, bookings & delivery address post-mount to match SSR cleanly
  useEffect(() => {
    try {
      const savedSig = localStorage.getItem('instant_supply_code_sig');
      if (savedSig === currentCodeSig) {
        const savedCats = localStorage.getItem('instant_supply_categories');
        if (savedCats) {
          const parsedCats = JSON.parse(savedCats);
          if (Array.isArray(parsedCats)) setCategories(parsedCats);
        }
        const savedSettings = localStorage.getItem('instant_supply_settings');
        if (savedSettings) {
          const parsedSettings = JSON.parse(savedSettings);
          setStoreSettings({ ...ADMIN_STORE_SETTINGS, ...parsedSettings });
        }
      }
      const savedBookings = localStorage.getItem('instant_supply_bookings');
      if (savedBookings) {
        const parsedBookings = JSON.parse(savedBookings);
        if (Array.isArray(parsedBookings)) setBookings(parsedBookings);
      }
      const savedAddr = localStorage.getItem('instant_supply_delivery_address');
      if (savedAddr) setDeliveryAddress(savedAddr);
      const savedCart = localStorage.getItem('instant_supply_cart');
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        if (Array.isArray(parsedCart)) {
          setCart(
            parsedCart.filter(
              item => item && item.product && item.product.id && typeof item.quantity === 'number' && item.quantity > 0
            )
          );
        }
      }
    } catch {}
    setHasHydratedStorage(true);
  }, [currentCodeSig]);

  // Mount global smooth click feedback micro-animation listener
  useEffect(() => {
    return initGlobalClickFeedback();
  }, []);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      if (deliveryAddress) {
        localStorage.setItem('instant_supply_delivery_address', deliveryAddress);
      }
    } catch {}
  }, [deliveryAddress, hasHydratedStorage]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeBookingModal, setActiveBookingModal] = useState<
    'cart_delivery' | 'phone_callback' | 'image_upload' | 'whatsapp_order' | 'technician_booking' | null
  >(null);
  const [visualSearchAttachments, setVisualSearchAttachments] = useState<VisualSearchAttachments | null>(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  
  // Lock body scroll whenever ANY modal or overlay is open (phone, whatsapp, image scan, cart, checkout, etc)
  const isAnyModalActive = Boolean(
    isCartOpen ||
    isCheckoutOpen ||
    activeBookingModal ||
    isPriceDropOpen
  );

  useEffect(() => {
    if (isAnyModalActive) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isAnyModalActive]);

  const resolvedBootPath =
    initialPath ??
    (typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search}`
      : '/');
  const resolvedBootPathname = resolvedBootPath.split('?')[0].split('#')[0] || '/';

  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState(() =>
    resolveCategoryFromUrl(resolvedBootPath)
  );
  const [activeSubcategory, setActiveSubcategory] = useState('all');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(() =>
    resolveProductIdFromPath(resolvedBootPathname, buildCompiledInitialProducts())
  );
  const [hasMissingProductUrl, setHasMissingProductUrl] = useState<boolean>(
    () =>
      isProductSeoPath(resolvedBootPathname) &&
      !resolveProductIdFromPath(resolvedBootPathname, buildCompiledInitialProducts())
  );
  const [activeDeliveryZoneSlug, setActiveDeliveryZoneSlug] = useState<string | null>(() =>
    resolveDeliveryZoneFromPath(resolvedBootPathname)
  );
  const [activeLocationSlug, setActiveLocationSlug] = useState<string | null>(() =>
    resolveLocationFromPath(resolvedBootPathname)
  );
  const [activeLandingSlug, setActiveLandingSlug] = useState<SeoLandingSlug | null>(() =>
    resolveSeoLandingFromPath(resolvedBootPathname)
  );
  const [adminInitialEditProduct, setAdminInitialEditProduct] = useState<Product | null>(null);
  const [activePage, setActivePage] = useState<CompanyPageId>(() =>
    resolvePageFromPath(resolvedBootPathname)
  );
  const [isScannerRoute, setIsScannerRoute] = useState<boolean>(() =>
    isScannerPath(resolvedBootPathname)
  );

  const handleOpenProductDetail = (targetProduct: Product) => {
    if (!targetProduct || !targetProduct.id) return;
    setActiveDeliveryZoneSlug(null);
    setActiveLocationSlug(null);
    setActiveLandingSlug(null);
    setHasMissingProductUrl(false);
    setSelectedProductId(targetProduct.id);
    setActivePage('home');
    if (isAdmin) {
      setIsAdmin(false);
    }
    if (typeof window !== 'undefined') {
      const targetUrl = getCanonicalProductPath(targetProduct);
      if (window.location.pathname !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigateDeliveryZone = (slug: string) => {
    setSelectedProductId(null);
    setHasMissingProductUrl(false);
    setActiveLocationSlug(null);
    setActiveLandingSlug(null);
    setActivePage('home');
    setActiveDeliveryZoneSlug(slug);
    if (isAdmin) {
      setIsAdmin(false);
    }
    if (typeof window !== 'undefined') {
      const targetUrl = `/delivery/${slug}`;
      if (window.location.pathname !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigateLocation = (slug: string) => {
    setSelectedProductId(null);
    setHasMissingProductUrl(false);
    setActiveDeliveryZoneSlug(null);
    setActiveLandingSlug(null);
    setActivePage('home');
    setActiveLocationSlug(slug);
    if (isAdmin) {
      setIsAdmin(false);
    }
    if (typeof window !== 'undefined') {
      const targetUrl = `/locations/${slug}`;
      if (window.location.pathname !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigateLandingPage = (slug: SeoLandingSlug) => {
    setSelectedProductId(null);
    setHasMissingProductUrl(false);
    setActiveDeliveryZoneSlug(null);
    setActiveLocationSlug(null);
    setActivePage('home');
    setActiveLandingSlug(slug);
    if (isAdmin) {
      setIsAdmin(false);
    }
    if (typeof window !== 'undefined') {
      const targetUrl = `/${slug}`;
      if (window.location.pathname !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigatePage = (page: CompanyPageId, skipScroll = false) => {
    setSelectedProductId(null);
    setHasMissingProductUrl(false);
    setActiveDeliveryZoneSlug(null);
    setActiveLocationSlug(null);
    setActiveLandingSlug(null);
    setActivePage(page);
    if (isAdmin) {
      setIsAdmin(false);
    }
    if (typeof window !== 'undefined') {
      const targetPath = PAGE_PATHS[page];
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
      if (!skipScroll) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  // Check URL route for /admin, /delivery/:area, /product/:id, and Company subpages
  useEffect(() => {
    const syncRouteFromUrl = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();
      
      if (isScannerPath(window.location.pathname)) {
        setIsScannerRoute(true);
        setActiveDeliveryZoneSlug(null);
        setActiveLocationSlug(null);
        setActiveLandingSlug(null);
        setSelectedProductId(null);
        setHasMissingProductUrl(false);
        setActivePage('home');
        return;
      }
      setIsScannerRoute(false);

      if (
        path.endsWith('/admin') ||
        path.endsWith('/admin/') ||
        path === '/admin' ||
        hash === '#admin' ||
        hash === '#/admin' ||
        search.includes('admin=true')
      ) {
        setShowAdminPinModal(true);
        return;
      }

      const landingSlug = resolveSeoLandingFromPath(window.location.pathname);
      if (landingSlug) {
        setActiveLandingSlug(landingSlug);
        setActiveLocationSlug(null);
        setActiveDeliveryZoneSlug(null);
        setSelectedProductId(null);
        setHasMissingProductUrl(false);
        setActivePage('home');
        return;
      }

      const locSlug = resolveLocationFromPath(window.location.pathname);
      if (locSlug) {
        setActiveLocationSlug(locSlug);
        setActiveLandingSlug(null);
        setActiveDeliveryZoneSlug(null);
        setSelectedProductId(null);
        setHasMissingProductUrl(false);
        setActivePage('home');
        return;
      }

      const zoneSlug = resolveDeliveryZoneFromPath(window.location.pathname);
      if (zoneSlug) {
        setActiveLandingSlug(null);
        setActiveLocationSlug(null);
        setActiveDeliveryZoneSlug(zoneSlug);
        setSelectedProductId(null);
        setHasMissingProductUrl(false);
        setActivePage('home');
        return;
      }

      const prodId = resolveProductIdFromPath(window.location.pathname, productsRef.current);
      if (prodId) {
        setActiveLandingSlug(null);
        setActiveLocationSlug(null);
        setActiveDeliveryZoneSlug(null);
        setSelectedProductId(prodId);
        setHasMissingProductUrl(false);
        setActivePage('home');
        return;
      }

      if (isProductSeoPath(window.location.pathname)) {
        setActiveLandingSlug(null);
        setActiveLocationSlug(null);
        setActiveDeliveryZoneSlug(null);
        setSelectedProductId(null);
        setHasMissingProductUrl(true);
        setActivePage('home');
        return;
      }

      const urlParams = new URLSearchParams(window.location.search);
      const qParam = urlParams.get('q');
      const catParam = urlParams.get('category');
      if (qParam !== null && qParam.trim()) {
        setSearchTerm(qParam.trim());
      }
      if (catParam !== null && catParam.trim()) {
        setActiveCategory(catParam.trim().toLowerCase());
      }

      setActiveLandingSlug(null);
      setActiveLocationSlug(null);
      setActiveDeliveryZoneSlug(null);
      setSelectedProductId(null);
      setHasMissingProductUrl(false);
      setActivePage(resolvePageFromPath(window.location.pathname));
    };

    syncRouteFromUrl();

    window.addEventListener('popstate', syncRouteFromUrl);
    window.addEventListener('hashchange', syncRouteFromUrl);
    return () => {
      window.removeEventListener('popstate', syncRouteFromUrl);
      window.removeEventListener('hashchange', syncRouteFromUrl);
    };
  }, []);

  const productsRef = useRef(products);
  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  // Register WebMCP declarative/imperative site search & navigation tools
  useEffect(() => {
    registerWebMcpTools({
      onSearch: (q) => {
        setSearchTerm(q);
        setSelectedProductId(null);
        setActivePage('home');
      },
      onNavigatePage: (page) => {
        handleNavigatePage(page);
      },
      onSelectCategory: (cat) => {
        setActiveCategory(cat);
        setActiveSubcategory('all');
        handleNavigatePage('home', true);
      },
      getCatalogSnapshot: () =>
        productsRef.current.map((p) => ({
          id: p.id,
          name: p.name,
          brand: p.brand,
          category: p.category,
          price: p.price,
          unit: p.unit,
          stockStatus: p.stockStatus,
        })),
    });
  }, []);

  // Handle Search submit
  const handleSearchSubmit = (term: string) => {
    setSearchTerm(term);
    if (term.trim() && (activePage !== 'home' || selectedProductId)) {
      handleNavigatePage('home', true);
    }
  };

  // Sync cart to localStorage
  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem('instant_supply_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [cart, hasHydratedStorage]);

  // Sync bookings to localStorage
  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem('instant_supply_bookings', JSON.stringify(bookings));
    } catch (e) {
      console.error('Failed to save bookings to localStorage', e);
    }
  }, [bookings, hasHydratedStorage]);

  // Sync store settings to localStorage
  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem('instant_supply_settings', JSON.stringify(storeSettings));
    } catch (e) {
      console.error('Failed to save settings to localStorage', e);
    }
  }, [storeSettings, hasHydratedStorage]);

  // Clear legacy oversized catalog key from localStorage so cart/settings never hit quota limits
  useEffect(() => {
    try {
      localStorage.removeItem('instant_supply_products');
    } catch {}
  }, []);

  // Sync categories to localStorage
  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem('instant_supply_categories', JSON.stringify(categories));
    } catch (e) {
      console.error('Failed to save categories to localStorage', e);
    }
  }, [categories, hasHydratedStorage]);

  // Fetch live products, categories, settings, and bookings from Express backend
  const fetchData = async () => {
    try {
      const [prodRes, catRes, settingsRes, bookingsRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
        fetch('/api/store-settings'),
        fetch('/api/bookings')
      ]);

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        if (Array.isArray(prodData)) {
          setProducts(prodData);
        }
      }

      if (catRes.ok) {
        const catData = await catRes.json();
        if (Array.isArray(catData)) {
          setCategories(catData);
        }
      }

      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setStoreSettings(settingsData);
      }

      if (bookingsRes.ok) {
        const bookingsData = await bookingsRes.json();
        if (Array.isArray(bookingsData)) {
          setBookings(bookingsData);
        }
      }
    } catch (e) {
      console.warn('API sync fallback to local initial state:', e);
    }
  };

  useEffect(() => {
    const initSyncAndFetch = async () => {
      try {
        const savedSig = localStorage.getItem('instant_supply_code_sig');
        if (savedSig !== currentCodeSig) {
          const baseHashes = computeProductsHashMap(BASE_INITIAL_PRODUCTS);
          const syncRes = await fetch('/api/code-config-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              storeSettings: ADMIN_STORE_SETTINGS,
              categories: ADMIN_CATEGORIES,
              myProducts: MY_PRODUCTS,
              productUpdates: PRODUCT_UPDATES,
              removeProducts: REMOVE_PRODUCTS,
              categoryBulkPricePercent: CATEGORY_BULK_PRICE_PERCENT,
              baseProductsHashes: baseHashes,
              baseProducts: BASE_INITIAL_PRODUCTS,
            }),
          });
          if (syncRes.ok) {
            const syncData = await syncRes.json();
            if (Array.isArray(syncData.products)) setProducts(syncData.products);
            if (Array.isArray(syncData.categories)) setCategories(syncData.categories);
            if (syncData.settings) setStoreSettings(syncData.settings);
            localStorage.setItem('instant_supply_code_sig', currentCodeSig);
            return;
          }
        }
      } catch (err) {
        console.warn('Code config sync fallback:', err);
      }
      await fetchData();
    };

    initSyncAndFetch();
    // Auto refresh data every 15 seconds for customer views, but pause polling while in admin mode to protect active edits
    const interval = setInterval(() => {
      if (!isAdmin) {
        fetchData();
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [isAdmin, currentCodeSig]);

  // Count active grouped price drop deals
  const priceDropCount = groupProductsByBaseName(
    products.filter(p => p.originalPrice && p.originalPrice > p.price && p.price > 0)
  ).length;

  // Cart operations
  const handleAddToCart = (product: Product, quantity = 1) => {
    if (!product || !product.id || product.id.startsWith('custom-')) {
      console.warn('Only catalog-listed products can be added to the cart.');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item && item.product && item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item && item.product && item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => {
      return prev
        .map(item => {
          if (item && item.product && item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item && item.product && item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
    setVisualSearchAttachments(null);
  };

  // Open booking modal
  const handleOpenBookingMode = (mode: 'cart_delivery' | 'phone_callback' | 'image_upload' | 'whatsapp_order' | 'technician_booking') => {
    if (mode === 'cart_delivery') {
      setIsCartOpen(true);
    } else {
      setActiveBookingModal(mode);
    }
  };

  // Quick WhatsApp for individual product
  const handleOpenWhatsAppForProduct = (product: Product) => {
    const priceLabel = product.price > 0 ? `, ₹${product.price.toFixed(2)}/${product.unit}` : '';
    const text = `Hi Minute Materials, I need an urgent quote & express delivery for: ${product.name} (SKU: ${product.sku}${priceLabel}). Please confirm stock & dispatch time!`;
    openDirectWhatsAppChat(generateDirectWhatsAppChatUrl('8332869926', text));
  };

  // Admin Operations
  const handleUpdateProduct = async (updatedProduct: Product) => {
    setProducts(prev => {
      const next = prev.map(p => p.id === updatedProduct.id ? updatedProduct : p);
      return next;
    });

    try {
      const res = await fetch(`/api/products/${updatedProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.product) {
          setProducts(prev => prev.map(p => p.id === data.product.id ? data.product : p));
        }
      }
    } catch (e) {
      console.error('Failed to update product via API:', e);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setProducts(prev => {
      const next = prev.filter(p => p.id !== productId);
      return next;
    });
    setCart(prev => prev.filter(item => item.product.id !== productId));

    try {
      await fetch(`/api/products/${productId}`, {
        method: 'DELETE'
      });
    } catch (e) {
      console.error('Failed to delete product via API:', e);
    }
  };

  const handleAddProduct = async (newProductData: Partial<Product>) => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProductData)
      });
      const data = await res.json();
      if (res.ok && data.product) {
        setProducts(prev => {
          const next = [data.product, ...prev];
          try {
            localStorage.setItem('instant_supply_products', JSON.stringify(next));
          } catch (e) {}
          return next;
        });
      }
    } catch (e) {
      console.error('Failed to create product via API:', e);
    }
  };

  const handleAddProductsBatch = async (items: Array<Partial<Product>>) => {
    if (!items || items.length === 0) return;
    try {
      const res = await fetch('/api/products/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: items })
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.products)) {
        setProducts(data.products);
        try {
          localStorage.setItem('instant_supply_products', JSON.stringify(data.products));
        } catch (e) {}
        return;
      }
    } catch (e) {
      console.error('Failed batch product creation via API, falling back to local:', e);
    }

    // Fallback optimistic insertion if offline
    const now = Date.now();
    const createdLocal: Product[] = items.map((item, idx) => ({
      ...item,
      id: `prod-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name: item.name || 'New Material',
      sku: item.sku || `SKU-${now}-${idx}`,
      category: item.category || 'plumbing',
      subcategory: item.subcategory || 'General',
      price: Number(item.price) || 0,
      originalPrice: item.originalPrice ? Number(item.originalPrice) : undefined,
      unit: item.unit || 'piece',
      brand: item.brand,
      stockStatus: item.stockStatus || 'in_stock',
      stockCount: item.stockCount !== undefined ? Number(item.stockCount) : 100,
      fastDelivery: item.fastDelivery ?? true,
      image: item.image || item.images?.[0] || '',
      images: item.images,
      description: item.description || '',
      popular: Boolean(item.popular),
      baseName: item.baseName,
      sizeLabel: item.sizeLabel,
    }));
    setProducts(prev => {
      const next = [...createdLocal, ...prev];
      return next;
    });
  };

  const handleUpdateProductsBatch = async (updatedList: Product[]) => {
    if (!updatedList || updatedList.length === 0) return;
    const mapById = new Map(updatedList.map(p => [p.id, p]));
    setProducts(prev => {
      const next = prev.map(p => mapById.get(p.id) || p);
      return next;
    });

    try {
      const res = await fetch('/api/products/batch', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: updatedList })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
      }
    } catch (e) {
      console.error('Failed to batch update products via API:', e);
    }
  };

  const handleDeleteProductsBatch = async (ids: string[]) => {
    if (!ids || ids.length === 0) return;
    const idSet = new Set(ids);
    setProducts(prev => {
      const next = prev.filter(p => !idSet.has(p.id));
      return next;
    });
    setCart(prev => prev.filter(item => !idSet.has(item.product.id)));

    try {
      const res = await fetch('/api/products/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
      }
    } catch (e) {
      console.error('Failed to bulk delete products via API:', e);
    }
  };

  const handleUpdateCategories = async (nextCategories: CategoryConfig[]) => {
    setCategories(nextCategories);
    if (
      activeCategory !== 'all' &&
      !nextCategories.some(c => c.id.toLowerCase() === activeCategory.toLowerCase())
    ) {
      setActiveCategory('all');
      setActiveSubcategory('all');
    }

    try {
      const res = await fetch('/api/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories: nextCategories })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.categories)) {
          setCategories(data.categories);
        }
      }
    } catch (e) {
      console.error('Failed to save categories via API:', e);
    }
  };

  const handleReassignCategory = async (
    fromCategory: string,
    action: 'reassign' | 'delete',
    toCategory?: string
  ) => {
    const cleanFrom = fromCategory.toLowerCase();
    const cleanTo = (toCategory || '').toLowerCase();

    if (action === 'delete') {
      const removedIds = new Set(
        products.filter(p => (p.category || '').toLowerCase() === cleanFrom).map(p => p.id)
      );
      setProducts(prev => prev.filter(p => (p.category || '').toLowerCase() !== cleanFrom));
      setCart(prev => prev.filter(item => !removedIds.has(item.product.id)));
    } else if (cleanTo) {
      setProducts(prev =>
        prev.map(p =>
          (p.category || '').toLowerCase() === cleanFrom ? { ...p, category: cleanTo } : p
        )
      );
    }

    try {
      const res = await fetch('/api/categories/reassign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromCategory, action, toCategory })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
      }
    } catch (e) {
      console.error('Failed to reassign category products via API:', e);
    }
  };

  const handleBulkUpdatePrices = async (category: string, percentageChange: number) => {
    const factor = 1 + percentageChange / 100;
    setProducts(prev => {
      const next = prev.map(p => {
        if ((category === 'all' || p.category === category) && p.price > 0) {
          const newPrice = Math.round(p.price * factor * 100) / 100;
          return { ...p, originalPrice: p.price, price: Math.max(0.5, newPrice) };
        }
        return p;
      });
      return next;
    });

    try {
      const res = await fetch('/api/products/bulk-price-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, percentageChange, roundToNearestQuarter: false })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
      }
    } catch (e) {
      console.error('Failed bulk price update:', e);
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, status: Booking['status']) => {
    setBookings(prev => {
      const next = prev.map(b => b.id === bookingId ? { ...b, status } : b);
      try {
        localStorage.setItem('instant_supply_bookings', JSON.stringify(next));
      } catch (e) {}
      return next;
    });

    try {
      await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (e) {
      console.error('Failed to update booking status:', e);
    }
  };

  const handleUpdateStoreSettings = async (newSettings: Partial<StoreSettings>) => {
    setStoreSettings(prev => {
      const next = { ...prev, ...newSettings };
      try {
        localStorage.setItem('instant_supply_settings', JSON.stringify(next));
      } catch (e) {}
      return next;
    });

    try {
      const res = await fetch('/api/store-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) {
          setStoreSettings(data.settings);
          try {
            localStorage.setItem('instant_supply_settings', JSON.stringify(data.settings));
          } catch (e) {}
        }
      }
    } catch (e) {
      console.error('Failed to update store settings:', e);
    }
  };

  const cartTotalItems = cart.reduce((sum, item) => sum + (item?.quantity || 0), 0);

  const activeDeliveryZone = activeDeliveryZoneSlug
    ? getDeliveryZoneBySlug(activeDeliveryZoneSlug) || null
    : null;

  const activeLocation = activeLocationSlug
    ? getLocationBySlug(activeLocationSlug) || null
    : null;

  const activeLandingPage = activeLandingSlug
    ? getSeoLandingBySlug(activeLandingSlug) || null
    : null;

  const selectedProduct = selectedProductId
    ? products.find((p) => p.id === selectedProductId) || null
    : null;

  const canonicalProduct = selectedProduct
    ? (() => {
        const key = getProductGroupKey(selectedProduct);
        const siblings = products.filter((p) => getProductGroupKey(p) === key);
        if (siblings.length <= 1) return selectedProduct;
        return (
          siblings.find((s) => s.stockStatus !== 'out_of_stock' && Number(s.price) > 0) ||
          siblings[0] ||
          selectedProduct
        );
      })()
    : null;

  const productSeoMeta =
    selectedProduct && canonicalProduct
      ? buildProductSeoMetadata(selectedProduct, canonicalProduct, categories)
      : null;

  const activeCategorySeo =
    !selectedProduct &&
    !activeDeliveryZone &&
    !activeLocation &&
    !activeLandingPage &&
    activePage === 'home' &&
    activeCategory !== 'all'
      ? getCategorySeoInfo(activeCategory, categories, products)
      : null;

  const zoneMeta = activeDeliveryZone ? getDeliveryZoneMeta(activeDeliveryZone.slug) : null;
  const landingMeta = activeLandingPage ? getSeoLandingMeta(activeLandingPage.slug) : null;
  const routeMeta = ROUTE_META[activePage] || ROUTE_META.home;

  const locationTitle = activeLocation
    ? `Plumbing, Electrical & Hardware in ${activeLocation.name}, Hyderabad | Minute Materials`
    : null;
  const locationDescription = activeLocation
    ? activeLocation.tier === 1
      ? `Express 15–30 min delivery of Ashirvad pipes, Polycab wires, Anchor switches & hardware in ${activeLocation.name}, Hyderabad (${activeLocation.distanceFromHub} from LB Nagar hub). Zero-login WhatsApp ordering (+91 83328 69926).`
      : `Same-day bulk plumbing, electrical & hardware supply in ${activeLocation.name}, Hyderabad for builders, contractors & apartments. Ashirvad, Sudhakar, Polycab & Anchor stock via WhatsApp (+91 83328 69926).`
    : null;

  const pageTitle = isScannerRoute
    ? 'Minute Materials — Quick Links'
    : productSeoMeta
    ? productSeoMeta.title
    : landingMeta
    ? landingMeta.title
    : locationTitle
    ? locationTitle
    : zoneMeta
    ? zoneMeta.title
    : activeCategorySeo
    ? activeCategorySeo.title
    : routeMeta.title;

  const pageDescription = isScannerRoute
    ? 'Connect with Minute Materials on WhatsApp, Instagram, or visit minutematerials.online.'
    : productSeoMeta
    ? productSeoMeta.description
    : landingMeta
    ? landingMeta.description
    : locationDescription
    ? locationDescription
    : zoneMeta
    ? zoneMeta.description
    : activeCategorySeo
    ? activeCategorySeo.description
    : routeMeta.description;

  const canonicalUrl = isScannerRoute
    ? `${SITE_URL}/scanner`
    : productSeoMeta
    ? productSeoMeta.canonicalUrl
    : landingMeta
    ? `${SITE_URL}${landingMeta.canonicalPath}`
    : activeLocation
    ? `${SITE_URL}/locations/${activeLocation.slug}`
    : zoneMeta
    ? `${SITE_URL}${zoneMeta.canonicalPath}`
    : activeCategorySeo
    ? `${SITE_URL}${activeCategorySeo.canonicalPath}`
    : `${SITE_URL}${routeMeta.canonicalPath}`;

  const pageOgImage = productSeoMeta
    ? productSeoMeta.ogImage
    : `${SITE_URL}/og-banner.jpg`;

  const pageRobots = isScannerRoute
    ? 'noindex, nofollow'
    : (selectedProductId && !selectedProduct) || hasMissingProductUrl
    ? NOINDEX_FOLLOW_ROBOTS
    : activeCategorySeo
    ? activeCategorySeo.robots
    : DEFAULT_ROBOTS;

  // Sync document head tags in place without creating duplicate nodes
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = pageTitle;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', pageDescription);
    setMeta('meta[name="robots"]', pageRobots);
    setMeta('meta[name="googlebot"]', pageRobots);
    setMeta('meta[name="bingbot"]', pageRobots);
    setMeta('meta[property="og:title"]', pageTitle);
    setMeta('meta[property="og:description"]', pageDescription);
    setMeta('meta[property="og:url"]', canonicalUrl);
    setMeta('meta[property="og:image"]', pageOgImage);
    setMeta('meta[property="og:image:secure_url"]', pageOgImage);
    setMeta('meta[name="twitter:title"]', pageTitle);
    setMeta('meta[name="twitter:description"]', pageDescription);
    setMeta('meta[name="twitter:image"]', pageOgImage);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);
  }, [pageTitle, pageDescription, pageRobots, canonicalUrl, pageOgImage]);

  if (isScannerRoute) {
    return <ScannerPage />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F5F8FC] via-[#F6F9F7] to-[#FAF5EC] font-sans text-slate-900 flex flex-col justify-between selection:bg-amber-500 selection:text-slate-950 pb-20 sm:pb-0 overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] bg-amber-500 text-slate-950 font-black text-xs px-4 py-2 rounded-lg shadow-lg"
      >
        Skip to main content
      </a>

      {/* Main Top Header */}
      <div>
        <Header
          storeSettings={storeSettings}
          cartCount={cartTotalItems}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenBookingMode={handleOpenBookingMode}
          isAdmin={isAdmin}
          onToggleAdmin={() => setIsAdmin(prev => !prev)}
          searchTerm={searchTerm}
          setSearchTerm={handleSearchSubmit}
          activeCategory={activeCategory}
          setActiveCategory={(cat) => {
            setActiveCategory(cat);
            if (selectedProductId) {
              handleNavigatePage('home', true);
            }
          }}
          showPinModal={showAdminPinModal}
          setShowPinModal={setShowAdminPinModal}
          onNavigateHome={() => {
            setActiveCategory('all');
            setActiveSubcategory('all');
            setSearchTerm('');
            handleNavigatePage('home');
          }}
          products={products}
          categories={categories}
          onSelectProduct={handleOpenProductDetail}
          onSelectCategory={(catId, sub) => {
            setActiveCategory(catId);
            setActiveSubcategory(sub || 'all');
            setSearchTerm('');
            const wasSubpage = Boolean(
              selectedProductId ||
                activePage !== 'home' ||
                activeLandingSlug ||
                activeLocationSlug ||
                activeDeliveryZoneSlug
            );
            handleNavigatePage('home', true);
              if (wasSubpage) {
                setTimeout(() => {
                  document.getElementById('product-catalog')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }
            }}
            onNavigateLandingPage={handleNavigateLandingPage}
          />

        {/* ADMIN DASHBOARD VIEW (If Admin Active) */}
        {isAdmin ? (
          <AdminPanel
            products={products}
            categories={categories}
            bookings={bookings}
            storeSettings={storeSettings}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onAddProduct={handleAddProduct}
            onAddProductsBatch={handleAddProductsBatch}
            onUpdateProductsBatch={handleUpdateProductsBatch}
            onDeleteProductsBatch={handleDeleteProductsBatch}
            onUpdateCategories={handleUpdateCategories}
            onReassignCategory={handleReassignCategory}
            onBulkUpdatePrices={handleBulkUpdatePrices}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            onUpdateStoreSettings={handleUpdateStoreSettings}
            initialEditProduct={adminInitialEditProduct}
            onClearInitialEditProduct={() => setAdminInitialEditProduct(null)}
            onCloseAdmin={() => {
              setIsAdmin(false);
              if (typeof window !== 'undefined') {
                const restorePath = selectedProduct
                  ? getCanonicalProductPath(selectedProduct)
                  : activeLocation
                  ? `/locations/${activeLocation.slug}`
                  : activeLandingPage
                  ? `/${activeLandingPage.slug}`
                  : activeDeliveryZone
                  ? `/delivery/${activeDeliveryZone.slug}`
                  : PAGE_PATHS[activePage];
                window.history.replaceState(null, '', restorePath);
              }
            }}
          />
        ) : selectedProduct ? (
          <main id="main-content" key={`product-${selectedProduct.id}`} className="animate-view-enter">
            <ProductDetailPage
              product={selectedProduct}
              allProducts={products}
              categories={categories}
              cartItems={cart}
              storeSettings={storeSettings}
              onAddToCart={handleAddToCart}
              onUpdateQuantity={handleUpdateCartQuantity}
              onOpenCart={() => setIsCartOpen(true)}
              onOpenWhatsAppForProduct={handleOpenWhatsAppForProduct}
              onSelectProduct={handleOpenProductDetail}
              onNavigateLocation={handleNavigateLocation}
              onNavigateLandingPage={handleNavigateLandingPage}
              onBackToCatalog={(cat, sub) => {
                if (cat) setActiveCategory(cat);
                setActiveSubcategory(sub || 'all');
                handleNavigatePage('home');
              }}
              onNavigateHome={() => {
                setActiveCategory('all');
                setActiveSubcategory('all');
                setSearchTerm('');
                handleNavigatePage('home');
              }}
              isAdmin={isAdmin}
              onEditProductInAdmin={(prod) => {
                setAdminInitialEditProduct(prod);
                setIsAdmin(true);
              }}
            />
          </main>
        ) : activeLandingPage ? (
          <main id="main-content" key={`landing-${activeLandingPage.slug}`} className="animate-view-enter">
            <SeoLandingPage
              page={activeLandingPage}
              onNavigateHome={() => handleNavigatePage('home')}
              onNavigateLandingPage={handleNavigateLandingPage}
              onSelectCatalogCategory={(cat) => {
                setActiveCategory(cat);
                setActiveSubcategory('all');
                setSearchTerm('');
                handleNavigatePage('home', true);
                setTimeout(() => {
                  document.getElementById('product-catalog')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
              onOpenSlipModal={() => setActiveBookingModal('image_upload')}
              onOpenTechnicianModal={() => setActiveBookingModal('technician_booking')}
            />
          </main>
        ) : activeLocation ? (
          <main id="main-content" key={`loc-${activeLocation.slug}`} className="animate-view-enter">
            <LocationPage
              location={activeLocation}
              onNavigateHome={() => handleNavigatePage('home')}
              onNavigateLocation={handleNavigateLocation}
              onNavigateLandingPage={handleNavigateLandingPage}
              onSelectCatalogCategory={(cat) => {
                setActiveCategory(cat);
                setActiveSubcategory('all');
                setSearchTerm('');
                handleNavigatePage('home', true);
                setTimeout(() => {
                  document.getElementById('product-catalog')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
              onOpenSlipModal={() => setActiveBookingModal('image_upload')}
            />
          </main>
        ) : activeDeliveryZone ? (
          <main id="main-content" key={`zone-${activeDeliveryZone.slug}`} className="animate-view-enter">
            <DeliveryZonePage
              zone={activeDeliveryZone}
              onNavigateHome={() => handleNavigatePage('home')}
              onNavigateZone={handleNavigateDeliveryZone}
              onSelectCatalogCategory={(cat, query = '') => {
                setActiveCategory(cat);
                setActiveSubcategory('all');
                setSearchTerm(query);
                handleNavigatePage('home');
              }}
              onOpenSlipModal={() => setActiveBookingModal('image_upload')}
            />
          </main>
        ) : activePage !== 'home' ? (
          <main id="main-content" key={`page-${activePage}`} className="animate-view-enter">
            <CompanyPages
              activePage={activePage}
              onNavigatePage={handleNavigatePage}
              onNavigateLandingPage={handleNavigateLandingPage}
              onSelectCatalogCategory={(cat, query = '', sub = 'all') => {
                setActiveCategory(cat);
                setActiveSubcategory(sub || 'all');
                setSearchTerm(query);
                handleNavigatePage('home', true);
                setTimeout(() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }, 60);
              }}
              onOpenBookingMode={handleOpenBookingMode}
              onOpenLocationModal={() => setIsLocationModalOpen(true)}
              products={products}
              categories={categories}
              storeSettings={storeSettings}
            />
          </main>
        ) : (
          <main id="main-content" key="page-home" className="animate-view-enter">
            {/* Hero Banner (shown on All Materials home view; active category renders its own visible H1 + intro) */}
            {activeCategory === 'all' && (
              <div className="animate-view-enter">
                <HeroBanner onNavigateLandingPage={handleNavigateLandingPage} />
              </div>
            )}

            {/* Product Catalog */}
            <ProductCatalog
              products={products}
              categories={categories}
              storeSettings={storeSettings}
              onAddToCart={handleAddToCart}
              onUpdateQuantity={handleUpdateCartQuantity}
              cartItems={cart}
              onOpenCart={() => setIsCartOpen(true)}
              onOpenWhatsAppForProduct={handleOpenWhatsAppForProduct}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
              activeSubcategory={activeSubcategory}
              setActiveSubcategory={setActiveSubcategory}
              isAdmin={isAdmin}
              onQuickEditPrice={(prod) => {
                if (prod) setAdminInitialEditProduct(prod);
                setIsAdmin(true);
              }}
              onDeleteProduct={handleDeleteProduct}
              onSelectProduct={handleOpenProductDetail}
            />

            {/* AEO / GEO / Voice-Ready Buying Guide, Comparison Table & Zone Links */}
            <HomeAeoGeoGuide
              onNavigatePage={handleNavigatePage}
              onNavigateZone={handleNavigateDeliveryZone}
              onNavigateLocation={handleNavigateLocation}
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                setActiveSubcategory('all');
                setSearchTerm('');
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </main>
        )}
      </div>

      {/* Comprehensive Custom Jobsite Footer */}
      <Footer
        categories={categories}
        onNavigateZone={handleNavigateDeliveryZone}
        onNavigateLandingPage={handleNavigateLandingPage}
        onSelectCategory={(cat) => {
          const normalized = cat.toLowerCase();
          setActiveCategory(normalized);
          setActiveSubcategory('all');
          setSearchTerm('');
          handleNavigatePage('home', true);
          setTimeout(() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }, 60);
        }}
        onNavigatePage={handleNavigatePage}
        activePage={activePage}
        onOpenUploadModal={() => setActiveBookingModal('image_upload')}
        onOpenCallModal={() => setActiveBookingModal('phone_callback')}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
        storeConfig={{
          callNumber: storeSettings.helplineNumber,
          emergencyCallNumber: storeSettings.helplineNumber,
          whatsappNumber: storeSettings.whatsappNumber,
          storeName: storeSettings.storeName
        }}
        location={{
          address: deliveryAddress,
          lat: storeSettings.depotLat,
          lng: storeSettings.depotLng,
          areaName: deliveryAddress
        }}
      />

      {/* Bottom-Right Floating WhatsApp Button */}
      {!isAdmin && !isCartOpen && !isCheckoutOpen && (
        <div
          className={`fixed right-2 sm:right-6 z-40 flex flex-col items-end gap-1.5 sm:gap-2 ${
            selectedProduct ? 'bottom-[124px] lg:bottom-6' : 'bottom-[64px] sm:bottom-6'
          }`}
        >
          <a
            href={generateDirectWhatsAppChatUrl(
              storeSettings.whatsappNumber || '8332869926',
              'Hi Minute Materials, I need help with Bulk Orders or Materials Not Found in the catalog.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="relative overflow-hidden bg-gradient-to-r from-[#064e3b] via-[#065f46] to-[#047857] hover:from-[#047857] hover:via-[#059669] hover:to-[#047857] text-white pl-1.5 pr-2.5 sm:pl-3 sm:pr-5 py-1 sm:py-2.5 rounded-xl sm:rounded-2xl border sm:border-2 border-emerald-400/70 flex items-center gap-1.5 sm:gap-3 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 group animate-whatsapp-cta shadow-xl sm:shadow-2xl"
            title="Reach us on WhatsApp for Bulk Orders or Materials Not Found"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-whatsapp-sheen"
            />
            <span className="relative flex items-center justify-center w-7 h-7 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-emerald-950/60 border border-emerald-300/35 shrink-0 transition-transform duration-300 group-hover:scale-110">
              <WhatsAppDancingAnimeIcon className="w-7 h-7 sm:w-12 sm:h-12" />
            </span>
            <span className="relative flex flex-col text-left leading-[1.15] sm:leading-tight">
              <span className="font-extrabold text-[10px] sm:text-[15px] tracking-tight text-white whitespace-nowrap drop-shadow-xs">
                Bulk Orders?
              </span>
              <span className="font-extrabold text-[10px] sm:text-[15px] tracking-tight text-emerald-100 whitespace-nowrap drop-shadow-xs">
                Materials Not Found?
              </span>
            </span>
          </a>
        </div>
      )}

      {/* MODALS & OVERLAYS */}

      {/* Price Drop Notifications Modal */}
      <PriceDropModal
        isOpen={isPriceDropOpen}
        onClose={() => setIsPriceDropOpen(false)}
        products={products}
        categories={categories}
        onAddToCart={handleAddToCart}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onOpenWhatsAppForProduct={handleOpenWhatsAppForProduct}
        onSelectProduct={handleOpenProductDetail}
      />
      
      {/* 1. Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={(addr) => {
          if (addr) setDeliveryAddress(addr);
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        storeSettings={storeSettings}
        deliveryAddress={deliveryAddress}
        setDeliveryAddress={setDeliveryAddress}
        visualSearchAttachments={visualSearchAttachments}
        products={products}
        onAddToCart={handleAddToCart}
      />

      {/* 2. Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onBackToCart={() => {
          setIsCheckoutOpen(false);
          setIsCartOpen(true);
        }}
        cartItems={cart}
        storeSettings={storeSettings}
        deliveryAddress={deliveryAddress}
        setDeliveryAddress={setDeliveryAddress}
        visualSearchAttachments={visualSearchAttachments}
        onOrderCompleted={() => {
          handleClearCart();
          fetchData();
        }}
      />

      {/* 3. Phone Call Booking Modal */}
      <PhoneBookingModal
        isOpen={activeBookingModal === 'phone_callback'}
        onClose={() => setActiveBookingModal(null)}
        storeSettings={storeSettings}
        onBookingCreated={() => {
          fetchData();
        }}
      />

      {/* 4. Unified WhatsApp & Material List Booking Modal */}
      <ImageBookingModal
        isOpen={activeBookingModal === 'image_upload' || activeBookingModal === 'whatsapp_order'}
        onClose={() => setActiveBookingModal(null)}
        products={products}
        cartItems={cart}
        onAddToCart={handleAddToCart}
        storeSettings={storeSettings}
        onBookingCreated={() => {
          fetchData();
        }}
      />

      {/* 6. Book Electrician / Plumber & Know Required Materials */}
      <TechnicianBookingModal
        isOpen={activeBookingModal === 'technician_booking'}
        onClose={() => setActiveBookingModal(null)}
        storeSettings={storeSettings}
        onBookingCreated={() => {
          fetchData();
        }}
      />

      {/* 6. Live Delivery Areas & Timings Modal */}
      <DeliveryAreasModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentAddress={deliveryAddress}
        onSelectAddress={(addr) => setDeliveryAddress(addr)}
        storeSettings={storeSettings}
      />

      {/* 7. Mobile Bottom Navigation */}
      <MobileBottomNav
        cartCount={cartTotalItems}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateHome={() => handleNavigatePage('home')}
        onOpenBookingMode={handleOpenBookingMode}
        onOpenPriceDrops={() => setIsPriceDropOpen(true)}
        priceDropCount={priceDropCount}
        isAdmin={isAdmin}
        onToggleAdmin={() => setIsAdmin(prev => !prev)}
      />

    </div>
  );
}


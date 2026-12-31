import React, { useState, useEffect, useMemo, useRef, useDeferredValue } from 'react';
import { createPortal } from 'react-dom';
import { buildSearchIndex, scoreProductMatch, getCorrectedQuery } from '../utils/searchUtils';
import { getCanonicalProductPath } from '../utils/productSeo';
import { Product, CartItem, CategoryConfig, StoreSettings } from '../types';
import {
  ShoppingCart,
  MessageSquare,
  MessageCircle,
  Phone,
  Check,
  ArrowUpDown,
  Filter,
  Edit2,
  Plus,
  Minus,
  Trash2,
  AlertTriangle,
  X,
  Droplets,
  Zap,
  Fan,
  Lightbulb,
  Wrench,
  Package,
  Layers,
  Tag,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  groupProductsByBaseName,
  getGroupVariantSummary,
  getVariantSizeLabel,
} from '../utils/productGrouping';
import { SizeSelectorModal } from './SizeSelectorModal';
import {
  DEFAULT_CATEGORIES,
  getCategoryDisplayName,
  isDetailPageCategory,
  getProductGalleryImages,
} from '../data/categories';
import { getCategorySeoInfo } from '../utils/seoMeta';
import { CANONICAL_NAP } from '../data/seoContent';
import { flyToBasket } from '../utils/basketFly';

interface ProductCatalogProps {
  products: Product[];
  categories?: CategoryConfig[];
  storeSettings?: StoreSettings;
  onAddToCart: (product: Product, quantity: number) => void;
  onUpdateQuantity?: (productId: string, delta: number) => void;
  cartItems?: CartItem[];
  onOpenCart?: () => void;
  onOpenWhatsAppForProduct: (product: Product) => void;
  searchTerm: string;
  setSearchTerm?: (term: string) => void;
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  activeSubcategory?: string;
  setActiveSubcategory?: (sub: string) => void;
  isAdmin: boolean;
  onQuickEditPrice?: (product?: Product) => void;
  onDeleteProduct?: (productId: string) => void;
  onSelectProduct?: (product: Product) => void;
}

function getCategoryIcon(categoryId: string, className = 'w-3.5 h-3.5') {
  const cat = (categoryId || '').toLowerCase();
  if (cat === 'all') return <Layers className={className} />;
  if (cat === 'plumbing') return <Droplets className={className} />;
  if (cat === 'electrical') return <Zap className={className} />;
  if (cat === 'fans') return <Fan className={className} />;
  if (cat === 'lights') return <Lightbulb className={className} />;
  if (cat === 'tools') return <Wrench className={className} />;
  return <Package className={className} />;
}

const CatalogCardAutoImage: React.FC<{
  images: string[];
  alt: string;
  priority?: boolean;
  onUserSwipe?: () => void;
}> = ({ images, alt, priority = false, onUserSwipe }) => {
  const [idx, setIdx] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [pausedUntil, setPausedUntil] = useState(0);
  const singleImgRef = useRef<HTMLImageElement | null>(null);
  const visibleImages = useMemo(
    () => images.filter((u) => u && !failedUrls[u]),
    [images, failedUrls]
  );
  const pointerStartRef = useRef<{
    x: number;
    y: number;
    pointerId: number | null;
    isTouch: boolean;
    active: boolean;
    lockedAxis: 'x' | 'y' | null;
  }>({
    x: 0,
    y: 0,
    pointerId: null,
    isTouch: false,
    active: false,
    lockedAxis: null,
  });

  useEffect(() => {
    setIdx(0);
  }, [images.length, images[0]]);

  useEffect(() => {
    if (visibleImages.length <= 1 || isDragging) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      if (Date.now() < pausedUntil) return;
      setIdx((prev) => (prev + 1) % visibleImages.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [visibleImages.length, isDragging, pausedUntil]);

  const goTo = (nextIdx: number) => {
    if (visibleImages.length === 0) return;
    const wrapped = (nextIdx + visibleImages.length) % visibleImages.length;
    setIdx(wrapped);
    setPausedUntil(Date.now() + 6000);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (images.length <= 1 || e.touches.length !== 1) return;
    const t = e.touches[0];
    pointerStartRef.current = {
      x: t.clientX,
      y: t.clientY,
      pointerId: null,
      isTouch: true,
      active: true,
      lockedAxis: null,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current.active || !pointerStartRef.current.isTouch) return;
    const t = e.touches[0];
    const dx = t.clientX - pointerStartRef.current.x;
    const dy = t.clientY - pointerStartRef.current.y;
    if (!pointerStartRef.current.lockedAxis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      pointerStartRef.current.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    if (pointerStartRef.current.lockedAxis === 'x') {
      setIsDragging(true);
      setDragOffsetX(dx);
    }
  };

  const finishSwipe = (dx: number) => {
    if (Math.abs(dx) > 10) {
      onUserSwipe?.();
    }
    if (Math.abs(dx) > 26) {
      if (dx < 0) {
        goTo(idx + 1);
      } else {
        goTo(idx - 1);
      }
    }
    pointerStartRef.current.active = false;
    pointerStartRef.current.lockedAxis = null;
    setIsDragging(false);
    setDragOffsetX(0);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current.active || !pointerStartRef.current.isTouch) return;
    const dx = e.changedTouches[0]
      ? e.changedTouches[0].clientX - pointerStartRef.current.x
      : dragOffsetX;
    finishSwipe(dx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (images.length <= 1 || e.pointerType === 'touch' || e.button !== 0) return;
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
      isTouch: false,
      active: true,
      lockedAxis: null,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current.active || pointerStartRef.current.isTouch) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    if (!pointerStartRef.current.lockedAxis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      pointerStartRef.current.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    if (pointerStartRef.current.lockedAxis === 'x') {
      setIsDragging(true);
      setDragOffsetX(dx);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current.active || pointerStartRef.current.isTouch) return;
    const dx = e.clientX - pointerStartRef.current.x;
    finishSwipe(dx);
  };

  const [isGalleryExpanded, setIsGalleryExpanded] = useState(false);
  const [loadedSrcs, setLoadedSrcs] = useState<Record<string, boolean>>({});

  const activeSingleSrc =
    visibleImages.length > 0 ? visibleImages[idx % visibleImages.length] : '';

  // Catch images that already finished loading (or failed) during SSR before React attached onLoad/onError
  useEffect(() => {
    const el = singleImgRef.current;
    if (!el || !activeSingleSrc) return;
    if (el.complete) {
      if (el.naturalWidth > 0) {
        setLoadedSrcs((prev) =>
          prev[activeSingleSrc] ? prev : { ...prev, [activeSingleSrc]: true }
        );
      } else {
        setFailedUrls((prev) =>
          prev[activeSingleSrc] ? prev : { ...prev, [activeSingleSrc]: true }
        );
      }
    }
  }, [activeSingleSrc, isGalleryExpanded]);

  if (visibleImages.length === 0) {
    return (
      <img
        src="/logo-square.png"
        alt={alt}
        width={300}
        height={300}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="w-full h-full object-contain p-3 opacity-75"
      />
    );
  }

  if (visibleImages.length <= 1 || (!isGalleryExpanded && idx === 0)) {
    const activeIdx = idx % visibleImages.length;
    const singleSrc = visibleImages[activeIdx];
    const isSingleLoaded = Boolean(loadedSrcs[singleSrc]);
    if (visibleImages.length <= 1) {
      return (
        <div className={`relative w-full h-full ${isSingleLoaded ? '' : 'mm-shimmer'}`}>
          <img
            ref={singleImgRef}
            src={singleSrc}
            alt={alt}
            width={300}
            height={300}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            onLoad={() => setLoadedSrcs((prev) => (prev[singleSrc] ? prev : { ...prev, [singleSrc]: true }))}
            onError={() => setFailedUrls((prev) => ({ ...prev, [singleSrc]: true }))}
            className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ${
              isSingleLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      );
    }
    return (
      <div
        className={`relative w-full h-full overflow-hidden touch-pan-y select-none ${
          isSingleLoaded ? '' : 'mm-shimmer'
        }`}
        onMouseEnter={() => setIsGalleryExpanded(true)}
        onTouchStart={(e) => {
          setIsGalleryExpanded(true);
          handleTouchStart(e);
        }}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <img
          ref={singleImgRef}
          src={singleSrc}
          alt={alt}
          width={300}
          height={300}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setLoadedSrcs((prev) => (prev[singleSrc] ? prev : { ...prev, [singleSrc]: true }))}
          onError={() => setFailedUrls((prev) => ({ ...prev, [singleSrc]: true }))}
          className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ${
            isSingleLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          className="absolute bottom-1 right-1 flex items-center gap-0.5 bg-white/85 px-1 py-0.5 rounded-full shadow-2xs z-10"
          onClick={(e) => e.stopPropagation()}
        >
          {images.slice(0, 5).map((_, dotIdx) => (
            <button
              key={dotIdx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUserSwipe?.();
                setIsGalleryExpanded(true);
                goTo(dotIdx);
              }}
              aria-label={`View image ${dotIdx + 1}`}
              className={`h-1 rounded-full transition-all cursor-pointer ${
                dotIdx === 0 ? 'w-2.5 bg-amber-500' : 'w-1 bg-slate-300'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden touch-pan-y select-none"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div
        className={`flex h-full w-full ${
          isDragging ? '' : 'transition-transform duration-300 ease-out'
        }`}
        style={{
          transform: `translate3d(calc(-${(idx % visibleImages.length) * 100}% + ${dragOffsetX}px), 0, 0)`,
        }}
      >
        {visibleImages.map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt={`${alt} ${i + 1}`}
            width={300}
            height={300}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setFailedUrls((prev) => ({ ...prev, [src]: true }))}
            className="w-full h-full shrink-0 object-cover"
          />
        ))}
      </div>

      {/* Subtle hover arrows for quick desktop stepping */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onUserSwipe?.();
          goTo(idx - 1);
        }}
        aria-label="Previous image"
        className="hidden sm:flex opacity-0 group-hover:opacity-100 absolute left-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/90 hover:bg-white border border-slate-200 shadow-xs items-center justify-center text-slate-700 transition z-10 cursor-pointer"
      >
        <ChevronLeft className="w-3 h-3" />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onUserSwipe?.();
          goTo(idx + 1);
        }}
        aria-label="Next image"
        className="hidden sm:flex opacity-0 group-hover:opacity-100 absolute right-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/90 hover:bg-white border border-slate-200 shadow-xs items-center justify-center text-slate-700 transition z-10 cursor-pointer"
      >
        <ChevronRight className="w-3 h-3" />
      </button>

      {/* Interactive pagination dots */}
      <div
        className="absolute bottom-1 right-1 flex items-center gap-0.5 bg-white/85 px-1 py-0.5 rounded-full shadow-2xs z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {images.slice(0, 5).map((_, dotIdx) => (
          <button
            key={dotIdx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUserSwipe?.();
              goTo(dotIdx);
            }}
            aria-label={`View image ${dotIdx + 1}`}
            className={`h-1 rounded-full transition-all cursor-pointer ${
              dotIdx === idx % 5 ? 'w-2.5 bg-amber-500' : 'w-1 bg-slate-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  categories = DEFAULT_CATEGORIES,
  storeSettings,
  onAddToCart,
  onUpdateQuantity,
  cartItems = [],
  onOpenCart,
  onOpenWhatsAppForProduct,
  searchTerm,
  setSearchTerm,
  activeCategory,
  setActiveCategory,
  activeSubcategory: externalSubcategory,
  setActiveSubcategory: setExternalSubcategory,
  isAdmin,
  onQuickEditPrice,
  onDeleteProduct,
  onSelectProduct,
}) => {
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc' | 'name'>('popular');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const addedTimeoutsRef = useRef<Record<string, number>>({});
  const lastCardSwipeAtRef = useRef<number>(0);
  const [catalogProductToDelete, setCatalogProductToDelete] = useState<Product | null>(null);
  const [activeSizeGroupKey, setActiveSizeGroupKey] = useState<string | null>(null);
  const [selectedVariantByGroup, setSelectedVariantByGroup] = useState<Record<string, string>>({});
  const [sizeWarningGroupKey, setSizeWarningGroupKey] = useState<string | null>(null);
  const sizeWarningTimeoutRef = useRef<number | null>(null);

  // Category-specific Filter States
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [internalSubcategory, setInternalSubcategory] = useState('all');
  const selectedSubcategory = externalSubcategory !== undefined ? externalSubcategory : internalSubcategory;
  const setSelectedSubcategory = setExternalSubcategory || setInternalSubcategory;

  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low_stock'>('all');
  const [priceRange, setPriceRange] = useState<'all' | 'under_50' | '50_200' | '200_500' | 'above_500'>('all');
  const [showFullAllCatalog, setShowFullAllCatalog] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(15);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const requiredAllIds = useMemo(
    () => (storeSettings?.allMaterialsProductIds || []).filter(Boolean),
    [storeSettings?.allMaterialsProductIds]
  );
  const allMaterialsMode = storeSettings?.allMaterialsMode || 'required_only';

  useEffect(() => {
    setVisibleLimit(15);
    if (activeCategory !== 'all') {
      setShowFullAllCatalog(false);
    }
  }, [activeCategory, selectedSubcategory, selectedBrand, searchTerm, requiredAllIds.length]);

  // Clear "Added" feedback immediately if item leaves cart (e.g. decremented to 0 via "-")
  useEffect(() => {
    const activeCartIds = new Set(
      (cartItems || [])
        .filter((i) => i && i.product && i.quantity > 0)
        .map((i) => i.product.id)
    );
    setAddedIds((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const id of Object.keys(next)) {
        if (next[id] && !activeCartIds.has(id)) {
          delete next[id];
          changed = true;
          if (addedTimeoutsRef.current[id]) {
            window.clearTimeout(addedTimeoutsRef.current[id]);
            delete addedTimeoutsRef.current[id];
          }
        }
      }
      return changed ? next : prev;
    });
  }, [cartItems]);

  useEffect(() => {
    return () => {
      Object.keys(addedTimeoutsRef.current).forEach((id) => {
        window.clearTimeout(addedTimeoutsRef.current[id]);
      });
      if (sizeWarningTimeoutRef.current) {
        window.clearTimeout(sizeWarningTimeoutRef.current);
      }
    };
  }, []);

  const promptSizeSelectionForGroup = (groupKey: string) => {
    setSizeWarningGroupKey(groupKey);
    if (sizeWarningTimeoutRef.current) {
      window.clearTimeout(sizeWarningTimeoutRef.current);
    }
    sizeWarningTimeoutRef.current = window.setTimeout(() => {
      setSizeWarningGroupKey((prev) => (prev === groupKey ? null : prev));
    }, 2600);
    setActiveSizeGroupKey(groupKey);
  };

  const getCartQuantity = (productId: string) => {
    if (!cartItems || !Array.isArray(cartItems)) return 0;
    const item = cartItems.find((i) => i && i.product && i.product.id === productId);
    return item ? item.quantity : 0;
  };

  const prevActiveCategoryRef = useRef<string>(activeCategory);
  useEffect(() => {
    if (prevActiveCategoryRef.current !== activeCategory) {
      if (activeCategory === 'all') {
        setSelectedBrand('all');
      }
      prevActiveCategoryRef.current = activeCategory;
    }
  }, [activeCategory]);

  const handleCategoryClick = (cat: string) => {
    setActiveCategory(cat);
    if (setSearchTerm) {
      setSearchTerm('');
    }
    setSelectedSubcategory('all');
    if (cat === 'all') {
      setSelectedBrand('all');
    }
  };

  const handleAddWithFeedback = (product: Product, sourceEl?: HTMLElement | null) => {
    onAddToCart(product, 1);
    flyToBasket(sourceEl, product.image);
    if (addedTimeoutsRef.current[product.id]) {
      window.clearTimeout(addedTimeoutsRef.current[product.id]);
    }
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    addedTimeoutsRef.current[product.id] = window.setTimeout(() => {
      setAddedIds((prev) => {
        if (!prev[product.id]) return prev;
        const next = { ...prev };
        delete next[product.id];
        return next;
      });
      delete addedTimeoutsRef.current[product.id];
    }, 5000);
  };

  // Merge configured subcategories for the active category with any subcategories on products
  const activeCategoryConfig = useMemo(
    () => categories.find((c) => c.id.toLowerCase() === activeCategory.toLowerCase()),
    [categories, activeCategory]
  );

  const categoryProducts = useMemo(
    () =>
      activeCategory === 'all'
        ? products
        : products.filter((p) => p.category.toLowerCase() === activeCategory.toLowerCase()),
    [products, activeCategory]
  );

  const availableSubcategories = useMemo(() => {
    const ordered: string[] = [];
    const seen = new Set<string>();
    const addSub = (s?: string) => {
      const clean = (s || '').trim();
      if (!clean) return;
      const lower = clean.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        ordered.push(clean);
      }
    };

    if (activeCategory === 'all') {
      categories.forEach((c) => c.subcategories.forEach(addSub));
      products.forEach((p) => addSub(p.subcategory));
    } else {
      activeCategoryConfig?.subcategories.forEach(addSub);
      categoryProducts.forEach((p) => addSub(p.subcategory));
    }
    return ordered;
  }, [activeCategory, activeCategoryConfig, categories, categoryProducts, products]);

  const subcategoryScopedProducts = useMemo(() => {
    if (selectedSubcategory === 'all') return categoryProducts;
    return categoryProducts.filter(
      (p) => (p.subcategory || '').toLowerCase() === selectedSubcategory.toLowerCase()
    );
  }, [categoryProducts, selectedSubcategory]);

  const availableBrands = useMemo(() => {
    const brandMap = new Map<string, { name: string; count: number }>();
    const scopedGroups = groupProductsByBaseName(subcategoryScopedProducts);
    for (const grp of scopedGroups) {
      const rawBrand = (grp.brand || grp.variants[0]?.brand || '').trim();
      if (!rawBrand) continue;
      const key = rawBrand.toLowerCase();
      const existing = brandMap.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        brandMap.set(key, { name: rawBrand, count: 1 });
      }
    }
    return Array.from(brandMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [subcategoryScopedProducts]);

  // Reset selectedSubcategory if activeCategory changes and current subcategory is not in new list
  useEffect(() => {
    if (
      selectedSubcategory !== 'all' &&
      !availableSubcategories.some((s) => s.toLowerCase() === selectedSubcategory.toLowerCase())
    ) {
      setSelectedSubcategory('all');
    }
  }, [activeCategory, availableSubcategories, selectedSubcategory, setSelectedSubcategory]);

  // Reset selectedBrand if current brand has no items in active category/subcategory
  useEffect(() => {
    if (
      selectedBrand !== 'all' &&
      !availableBrands.some((b) => b.name.toLowerCase() === selectedBrand.toLowerCase())
    ) {
      setSelectedBrand('all');
    }
  }, [availableBrands, selectedBrand]);

  const hasActiveFilters =
    selectedSubcategory !== 'all' ||
    selectedBrand !== 'all' ||
    stockFilter !== 'all' ||
    priceRange !== 'all';

  const clearAllFilters = () => {
    setSelectedSubcategory('all');
    setSelectedBrand('all');
    setStockFilter('all');
    setPriceRange('all');
  };

  // Deferred search term keeps typing 60fps smooth across 2,000+ SKUs
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const correctedSearchLabel = useMemo(() => getCorrectedQuery(deferredSearchTerm), [deferredSearchTerm]);

  // Pre-build normalized search index once per catalog change
  const searchIndexById = useMemo(() => {
    const entries = buildSearchIndex(products);
    const map = new Map<string, (typeof entries)[number]>();
    for (const entry of entries) {
      map.set(entry.product.id, entry);
    }
    return map;
  }, [products]);

  // Group all catalog products by baseName + brand so same products from different brands stay distinct
  const allGroups = useMemo(() => groupProductsByBaseName(products), [products]);

  const getProductSearchScore = (product: Product): number => {
    const q = deferredSearchTerm.trim();
    if (!q) return 1;
    const entry = searchIndexById.get(product.id);
    if (!entry) return 0;
    return scoreProductMatch(entry, q);
  };

  const matchesProductCriteria = (product: Product): boolean => {
    const matchesCategory =
      activeCategory === 'all' || product.category.toLowerCase() === activeCategory.toLowerCase();
    const matchesSubcategory =
      selectedSubcategory === 'all' ||
      (product.subcategory || '').toLowerCase() === selectedSubcategory.toLowerCase();
    const matchesBrand =
      selectedBrand === 'all' ||
      (product.brand || '').trim().toLowerCase() === selectedBrand.toLowerCase();

    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'in_stock' && product.stockStatus === 'in_stock') ||
      (stockFilter === 'low_stock' && product.stockStatus === 'low_stock');

    let matchesPrice = true;
    if (priceRange === 'under_50') matchesPrice = product.price > 0 && product.price < 50;
    else if (priceRange === '50_200') matchesPrice = product.price >= 50 && product.price <= 200;
    else if (priceRange === '200_500') matchesPrice = product.price > 200 && product.price <= 500;
    else if (priceRange === 'above_500') matchesPrice = product.price > 500;

    const matchesSearch = getProductSearchScore(product) > 0;

    return (
      matchesCategory &&
      matchesSubcategory &&
      matchesBrand &&
      matchesStock &&
      matchesPrice &&
      matchesSearch
    );
  };

  // Filter Groups where at least one size variant matches active criteria
  const filteredGroups = useMemo(() => {
    return allGroups
      .map((group) => {
        const matchingVariants = group.variants.filter(matchesProductCriteria);
        const bestScore =
          matchingVariants.length > 0
            ? Math.max(...matchingVariants.map((v) => getProductSearchScore(v)))
            : 0;
        return { group, matchingVariants, bestScore };
      })
      .filter((entry) => entry.matchingVariants.length > 0);
  }, [
    allGroups,
    activeCategory,
    selectedSubcategory,
    selectedBrand,
    stockFilter,
    priceRange,
    deferredSearchTerm,
    searchIndexById,
  ]);

  // Sort Product Groups (prioritize search relevance when searching; balance all brands equally in default view)
  const sortedGroups = useMemo(() => {
    const hasQuery = deferredSearchTerm.trim().length > 0;
    if (hasQuery || sortBy !== 'popular') {
      return [...filteredGroups].sort((a, b) => {
        if (hasQuery && b.bestScore !== a.bestScore) {
          return b.bestScore - a.bestScore;
        }
        if (sortBy === 'price_asc') {
          const aPositive = a.matchingVariants.filter((v) => v.price > 0).map((v) => v.price);
          const bPositive = b.matchingVariants.filter((v) => v.price > 0).map((v) => v.price);
          const aMin = aPositive.length > 0 ? Math.min(...aPositive) : -1;
          const bMin = bPositive.length > 0 ? Math.min(...bPositive) : -1;
          if (aMin <= 0 && bMin > 0) return 1;
          if (bMin <= 0 && aMin > 0) return -1;
          return aMin - bMin;
        }
        if (sortBy === 'price_desc') {
          const aMax = Math.max(...a.matchingVariants.map((v) => v.price));
          const bMax = Math.max(...b.matchingVariants.map((v) => v.price));
          return bMax - aMax;
        }
        if (sortBy === 'name') {
          return a.group.baseName.localeCompare(b.group.baseName);
        }
        if (a.group.popular && !b.group.popular) return -1;
        if (!a.group.popular && b.group.popular) return 1;
        return 0;
      });
    }

    const interleaveEquallyByBrand = (entries: typeof filteredGroups) => {
      if (entries.length <= 1) return entries;

      // 1. Group entries by brand, and within each brand round-robin by subcategory
      const byBrand = new Map<string, typeof filteredGroups>();
      for (const entry of entries) {
        const brandKey = (entry.group.brand || entry.group.variants[0]?.brand || 'other')
          .trim()
          .toLowerCase();
        const bucket = byBrand.get(brandKey);
        if (bucket) bucket.push(entry);
        else byBrand.set(brandKey, [entry]);
      }

      const brandQueues = new Map<string, typeof filteredGroups>();
      const brandPrimaryCat = new Map<string, string>();

      for (const [brandKey, list] of byBrand.entries()) {
        brandPrimaryCat.set(brandKey, (list[0].group.category || 'other').trim().toLowerCase());
        const bySub = new Map<string, typeof filteredGroups>();
        for (const entry of list) {
          const subKey = (entry.group.subcategory || '').trim().toLowerCase();
          const subBucket = bySub.get(subKey);
          if (subBucket) subBucket.push(entry);
          else bySub.set(subKey, [entry]);
        }
        const subQueues = Array.from(bySub.values());
        const interleavedSub: typeof filteredGroups = [];
        let subIdx = 0;
        let hasMore = true;
        while (hasMore) {
          hasMore = false;
          for (const sq of subQueues) {
            if (subIdx < sq.length) {
              interleavedSub.push(sq[subIdx]);
              hasMore = true;
            }
          }
          subIdx++;
        }
        brandQueues.set(brandKey, interleavedSub);
      }

      // 2. Alternate brand order across categories (e.g. Plumbing, Electrical, ...)
      const brandsByCat = new Map<string, string[]>();
      for (const brandKey of brandQueues.keys()) {
        const cat = brandPrimaryCat.get(brandKey) || 'other';
        const catBrands = brandsByCat.get(cat);
        if (catBrands) catBrands.push(brandKey);
        else brandsByCat.set(cat, [brandKey]);
      }

      const catLists = Array.from(brandsByCat.values());
      const orderedBrandKeys: string[] = [];
      let catIdx = 0;
      let hasMoreBrands = true;
      while (hasMoreBrands) {
        hasMoreBrands = false;
        for (const bl of catLists) {
          if (catIdx < bl.length) {
            orderedBrandKeys.push(bl[catIdx]);
            hasMoreBrands = true;
          }
        }
        catIdx++;
      }

      // 3. Round-robin 1 item per brand per round so all brands appear in equal proportion
      const result: typeof filteredGroups = [];
      let roundIdx = 0;
      let hasMoreItems = true;
      while (hasMoreItems) {
        hasMoreItems = false;
        for (const brandKey of orderedBrandKeys) {
          const queue = brandQueues.get(brandKey)!;
          if (roundIdx < queue.length) {
            result.push(queue[roundIdx]);
            hasMoreItems = true;
          }
        }
        roundIdx++;
      }
      return result;
    };

    const requiredOrderMap = new Map<string, number>();
    requiredAllIds.forEach((id, idx) => requiredOrderMap.set(id, idx));

    const isDefaultAllMaterialsOverview =
      activeCategory === 'all' &&
      selectedSubcategory === 'all' &&
      selectedBrand === 'all' &&
      stockFilter === 'all' &&
      priceRange === 'all' &&
      !hasQuery &&
      requiredOrderMap.size > 0;

    if (isDefaultAllMaterialsOverview) {
      const getGroupRequiredIndex = (entry: (typeof filteredGroups)[number]): number => {
        let best = Infinity;
        for (const v of entry.group.variants) {
          const idx = requiredOrderMap.get(v.id);
          if (idx !== undefined && idx < best) {
            best = idx;
          }
        }
        return best;
      };

      const requiredEntries: Array<{ entry: (typeof filteredGroups)[number]; order: number }> = [];
      const remainingEntries: typeof filteredGroups = [];

      for (const entry of filteredGroups) {
        const ord = getGroupRequiredIndex(entry);
        if (ord !== Infinity) {
          requiredEntries.push({ entry, order: ord });
        } else {
          remainingEntries.push(entry);
        }
      }

      if (requiredEntries.length > 0) {
        requiredEntries.sort((a, b) => a.order - b.order);
        const orderedRequired = requiredEntries.map((r) => r.entry);

        if (allMaterialsMode !== 'required_first' && !showFullAllCatalog) {
          return orderedRequired;
        }

        const popularRemaining = remainingEntries.filter((e) => e.group.popular);
        const regularRemaining = remainingEntries.filter((e) => !e.group.popular);
        return [
          ...orderedRequired,
          ...interleaveEquallyByBrand(popularRemaining),
          ...interleaveEquallyByBrand(regularRemaining),
        ];
      }
    }

    const popularEntries = filteredGroups.filter((e) => e.group.popular);
    const regularEntries = filteredGroups.filter((e) => !e.group.popular);
    return [
      ...interleaveEquallyByBrand(popularEntries),
      ...interleaveEquallyByBrand(regularEntries),
    ];
  }, [
    filteredGroups,
    sortBy,
    deferredSearchTerm,
    activeCategory,
    selectedSubcategory,
    selectedBrand,
    stockFilter,
    priceRange,
    requiredAllIds,
    allMaterialsMode,
    showFullAllCatalog,
  ]);

  // Sync Google Shopping Schema.org Product ItemList JSON-LD dynamically when catalog filters change
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const isUnfilteredDefault =
      activeCategory === 'all' &&
      selectedSubcategory === 'all' &&
      selectedBrand === 'all' &&
      !deferredSearchTerm.trim();
    const existingScript = document.getElementById('mm-product-jsonld') as HTMLScriptElement | null;
    if (isUnfilteredDefault && existingScript?.textContent && existingScript.textContent.includes('ItemList')) {
      return;
    }

    const origin = window.location.origin;
    const topProducts = sortedGroups
      .slice(0, 24)
      .map((entry) => entry.matchingVariants[0])
      .filter((p) => p && p.price > 0);

    const ldJson = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Minute Materials Product Catalog',
      numberOfItems: topProducts.length,
      itemListElement: topProducts.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Product',
          name: p.name,
          sku: p.sku,
          mpn: p.partCode || p.sku,
          image: p.image?.startsWith('http')
            ? p.image
            : `${origin}${p.image?.startsWith('/') ? '' : '/'}${p.image || 'logo-square.png'}`,
          brand: {
            '@type': 'Brand',
            name: p.brand || 'Minute Materials',
          },
          category: `${p.category} > ${p.subcategory}`,
          offers: {
            '@type': 'Offer',
            url: `${origin}/?q=${encodeURIComponent(p.sku || p.name)}`,
            priceCurrency: 'INR',
            price: Number(p.price).toFixed(2),
            availability:
              p.stockStatus === 'out_of_stock'
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
          },
        },
      })),
    };

    let script = existingScript;
    if (!script) {
      script = document.createElement('script');
      script.id = 'mm-product-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(ldJson);
  }, [sortedGroups, activeCategory, selectedSubcategory, selectedBrand, deferredSearchTerm]);

  // Suppress unused variable warning when no typo correction is active
  void correctedSearchLabel;

  const displayedGroups = sortedGroups.slice(0, visibleLimit);
  const hasMoreGroups = sortedGroups.length > displayedGroups.length;

  const categoryTitle = getCategoryDisplayName(activeCategory, categories);
  const activeCatSeo =
    activeCategory !== 'all'
      ? getCategorySeoInfo(activeCategory, categories, products)
      : null;

  return (
    <section id="product-catalog" aria-labelledby="catalog" className="w-full px-2 sm:px-4 lg:px-6 py-4 sm:py-6">
      {activeCatSeo ? (
        <div className="mb-3 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 sm:px-4 sm:py-3">
          <h1 id="catalog" className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-snug">
            {activeCatSeo.h1}
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-600 mt-1 leading-relaxed max-w-4xl">
            {activeCatSeo.intro}
          </p>
        </div>
      ) : (
        <h2 id="catalog" className="sr-only">
          Plumbing, Electrical, Hardware &amp; Tools Catalog
        </h2>
      )}

      {/* Compact Filter Toggle & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 mb-3">
          {/* Filter Toggle Button */}
          <button
            type="button"
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 border shrink-0 cursor-pointer ${
              isFilterOpen || hasActiveFilters
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            <Filter className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Filter</span>
            {hasActiveFilters && (
              <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-pulse"></span>
            )}
          </button>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 text-xs">
            <label htmlFor="catalog-sort-select" className="sr-only">
              Sort materials by
            </label>
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <select
              id="catalog-sort-select"
              name="sort"
              aria-label="Sort materials by"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popular' | 'price_asc' | 'price_desc' | 'name')
              }
              className="bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="popular">Popular</option>
              <option value="price_asc">Price: Low-High</option>
              <option value="price_desc">Price: High-Low</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
      </div>

      {/* Immediate Subcategory Bar when a Main Category is selected */}
      {activeCategory !== 'all' && availableSubcategories.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 border-b border-slate-100 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedSubcategory('all')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
              selectedSubcategory === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            All {categoryTitle}
          </button>
          {availableSubcategories.map((sub) => {
            const isSubActive = selectedSubcategory.toLowerCase() === sub.toLowerCase();
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubcategory(sub)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  isSubActive
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>
      )}

      {/* Always-accessible Filter by Brand Bar */}
      {availableBrands.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 border-b border-slate-100 scrollbar-none">
          <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1 mr-0.5">
            <Tag className="w-3 h-3 text-amber-600" />
            <span>Brand:</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedBrand('all')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition cursor-pointer border ${
              selectedBrand === 'all'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-2xs font-extrabold'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            All Brands
          </button>
          {availableBrands.map((b) => {
            const isBrandActive = selectedBrand.toLowerCase() === b.name.toLowerCase();
            return (
              <button
                key={b.name}
                type="button"
                onClick={() => setSelectedBrand(b.name)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition cursor-pointer border ${
                  isBrandActive
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-2xs font-extrabold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {b.name} <span className="opacity-70 font-mono">({b.count})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Category-Specific Filter Panel */}
      {isFilterOpen && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6 shadow-md space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4 text-amber-600" />
              <h3 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider">
                {categoryTitle} Filter Options
              </h3>
              <span className="text-xs text-slate-500">
                · {availableBrands.length} {availableBrands.length === 1 ? 'brand' : 'brands'} ·{' '}
                {availableSubcategories.length} subcategories
              </span>
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-[11px] text-amber-600 hover:text-amber-700 font-bold underline transition"
              >
                Reset Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {/* 1. Brand Filter */}
            <div>
              <label htmlFor="filter-brand" className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                Filter by Brand:
              </label>
              <select
                id="filter-brand"
                name="brand"
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500 font-semibold"
              >
                <option value="all">All Brands ({availableBrands.length})</option>
                {availableBrands.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name} ({b.count})
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Subcategories (Tailored strictly to active category) */}
            <div>
              <label htmlFor="filter-subcategory" className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                Select Subcategory / Type:
              </label>
              <select
                id="filter-subcategory"
                name="subcategory"
                value={selectedSubcategory}
                onChange={(e) => setSelectedSubcategory(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500 font-semibold"
              >
                <option value="all">All Subcategories ({availableSubcategories.length})</option>
                {availableSubcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Stock Availability */}
            <div>
              <label htmlFor="filter-stock" className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                Stock Status:
              </label>
              <select
                id="filter-stock"
                name="stock"
                value={stockFilter}
                onChange={(e) =>
                  setStockFilter(e.target.value as 'all' | 'in_stock' | 'low_stock')
                }
                className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500 font-semibold"
              >
                <option value="all">All Items</option>
                <option value="in_stock">In Stock Only</option>
                <option value="low_stock">Low Stock Alerts</option>
              </select>
            </div>

            {/* 4. Price Filter */}
            <div>
              <label htmlFor="filter-price" className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                Price Filter:
              </label>
              <select
                id="filter-price"
                name="priceRange"
                value={priceRange}
                onChange={(e) =>
                  setPriceRange(
                    e.target.value as 'all' | 'under_50' | '50_200' | '200_500' | 'above_500'
                  )
                }
                className="w-full bg-white border border-slate-300 text-slate-900 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500 font-semibold"
              >
                <option value="all">All Prices</option>
                <option value="under_50">Under ₹50</option>
                <option value="50_200">₹50 - ₹200</option>
                <option value="200_500">₹200 - ₹500</option>
                <option value="above_500">Above ₹500</option>
              </select>
            </div>
          </div>

          {/* Subcategory Pills bar */}
          {availableSubcategories.length > 0 && (
            <div className="pt-2 border-t border-slate-200 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              <span className="text-[10px] text-slate-500 font-bold uppercase shrink-0">
                Quick Type:
              </span>
              <button
                onClick={() => setSelectedSubcategory('all')}
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold whitespace-nowrap transition border ${
                  selectedSubcategory === 'all'
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-black'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                All
              </button>
              {availableSubcategories.map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubcategory(sub)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap transition border ${
                    selectedSubcategory === sub
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeCategory === 'all' &&
        requiredAllIds.length > 0 &&
        selectedSubcategory === 'all' &&
        selectedBrand === 'all' &&
        stockFilter === 'all' &&
        priceRange === 'all' &&
        !deferredSearchTerm.trim() && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 text-xs text-slate-600">
            <span className="font-semibold">
              {allMaterialsMode !== 'required_first' && !showFullAllCatalog
                ? `Showing ${displayedGroups.length} featured materials in All Materials`
                : `Featured materials pinned first in All Materials (${allGroups.length} total)`}
            </span>
            {allMaterialsMode !== 'required_first' && allGroups.length > displayedGroups.length && (
              <button
                type="button"
                onClick={() => setShowFullAllCatalog((prev) => !prev)}
                className="text-amber-700 hover:text-amber-800 font-bold underline cursor-pointer"
              >
                {showFullAllCatalog
                  ? 'Show Required Materials Only'
                  : `Browse Full Catalog (${allGroups.length})`}
              </button>
            )}
          </div>
        )}

      {/* Catalog Grid */}
      {displayedGroups.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 sm:p-12 text-center text-slate-600 space-y-3">
          <div className="w-12 h-12 mx-auto rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            {getCategoryIcon(activeCategory, 'w-6 h-6')}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            {searchTerm || hasActiveFilters
              ? 'No materials match your current filter'
              : `Coming soon — Order ${categoryTitle} via WhatsApp slip`}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            {searchTerm || hasActiveFilters
              ? 'Try searching for broader terms or reset your selected filters.'
              : `${categoryTitle} items are being added to our online catalog. Send your required model, size, or photo slip on WhatsApp (${CANONICAL_NAP.phoneDisplay}) for instant stock check and 15–30 min Hyderabad dispatch.`}
          </p>
          <div className="flex items-center justify-center gap-2.5 pt-1 flex-wrap">
            {!searchTerm && !hasActiveFilters && activeCategory !== 'all' && (
              <a
                href={`${CANONICAL_NAP.whatsappUrl}?text=${encodeURIComponent(
                  `Hi Minute Materials, I want to order ${categoryTitle} items via slip. Please check availability.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition shadow-xs inline-flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Order via WhatsApp Slip
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                clearAllFilters();
                if (setSearchTerm) setSearchTerm('');
              }}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs transition shadow-xs cursor-pointer"
            >
              Browse In-Stock Materials
            </button>
            {isAdmin && onQuickEditPrice && (
              <button
                type="button"
                onClick={() => onQuickEditPrice()}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-lg text-xs transition cursor-pointer"
              >
                + Add Materials in Admin
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div
            key={`${activeCategory}-${selectedSubcategory}`}
            className="grid grid-cols-3 lg:grid-cols-5 gap-1.5 sm:gap-3.5 lg:gap-4 animate-view-enter"
          >
          {displayedGroups.map(({ group, matchingVariants }, cardIndex) => {
            const hasMultipleSizes = group.variants.length > 1;
            const variantSummary = hasMultipleSizes
              ? getGroupVariantSummary(group.variants)
              : null;
            const positiveVariants = group.variants.filter((v) => v.price > 0);
            const sortedPositive = [...positiveVariants].sort((a, b) => a.price - b.price);
            const representativeWithImage = group.variants.find(
              (v) => v.image && v.image.trim() !== ''
            );

            const defaultVariant = hasMultipleSizes
              ? (matchingVariants.length > 0 && matchingVariants.length < group.variants.length
                  ? matchingVariants[0]
                  : sortedPositive[0] || group.variants[0])
              : group.variants[0];

            const selectedVariantId = selectedVariantByGroup[group.key];
            const explicitSelectedVariant =
              hasMultipleSizes && selectedVariantId
                ? group.variants.find((v) => v.id === selectedVariantId) || null
                : null;
            const hasChosenSize = !hasMultipleSizes || Boolean(explicitSelectedVariant);
            const product = hasMultipleSizes
              ? explicitSelectedVariant || defaultVariant
              : group.variants[0];
            const isSizeWarning = sizeWarningGroupKey === group.key;

            const cardGalleryImages = getProductGalleryImages(
              representativeWithImage || product,
              group.variants
            );
            const displayImage = cardGalleryImages[0] || representativeWithImage?.image || product.image;
            const opensDetailPage =
              Boolean(onSelectProduct) && isDetailPageCategory(product.category, categories);

            const qtyInCart = hasChosenSize ? getCartQuantity(product.id) : 0;
            const isAdded = hasChosenSize && Boolean(addedIds[product.id]) && qtyInCart > 0;
            const totalGroupCartQty = hasMultipleSizes
              ? group.variants.reduce((sum, v) => sum + getCartQuantity(v.id), 0)
              : qtyInCart;

            return (
              <div
                key={group.key}
                onClick={
                  opensDetailPage
                    ? () => {
                        if (Date.now() - lastCardSwipeAtRef.current < 350) return;
                        onSelectProduct?.(product);
                      }
                    : undefined
                }
                role={opensDetailPage ? 'button' : undefined}
                tabIndex={opensDetailPage ? 0 : undefined}
                onKeyDown={
                  opensDetailPage
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectProduct?.(product);
                        }
                      }
                    : undefined
                }
                className={`bg-white border border-slate-200/80 hover:border-amber-400/90 rounded-lg sm:rounded-xl p-1.5 sm:p-3 flex flex-col justify-between transition duration-200 hover:shadow-md relative group shadow-2xs ${
                  opensDetailPage ? 'cursor-pointer' : ''
                }`}
              >
                {/* Product Header */}
                <div>
                  <div className="relative mb-1.5 sm:mb-2.5 bg-slate-50 rounded-md sm:rounded-lg overflow-hidden aspect-square flex items-center justify-center border border-slate-200/50">
                    {cardGalleryImages.length > 0 ? (
                      <CatalogCardAutoImage
                        images={cardGalleryImages}
                        alt={hasMultipleSizes ? group.baseName : product.name}
                        priority={cardIndex < 10}
                        onUserSwipe={() => {
                          lastCardSwipeAtRef.current = Date.now();
                        }}
                      />
                    ) : displayImage && displayImage.trim() !== '' ? (
                      <img
                        src={displayImage}
                        alt={hasMultipleSizes ? group.baseName : product.name}
                        width={300}
                        height={300}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-2 text-center">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center mb-1 text-amber-600 shadow-2xs">
                          {getCategoryIcon(product.category, 'w-4 h-4')}
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          {getCategoryDisplayName(product.category, categories)}
                        </span>
                      </div>
                    )}

                    {/* Trade Favorite Badge */}
                    {(group.popular || product.popular) && (
                      <div className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 flex flex-col gap-1 pointer-events-none">
                        <span className="bg-amber-500 text-slate-950 text-[7px] sm:text-[9px] font-extrabold uppercase px-1 sm:px-1.5 py-0.5 rounded shadow-xs">
                          ★ Fav
                        </span>
                      </div>
                    )}

                    {/* Multi-Size / Multi-Colour Count & Total In-Cart Indicator */}
                    {hasMultipleSizes && variantSummary && (
                      <div
                        className="absolute bottom-1 inset-x-1 sm:bottom-1.5 sm:inset-x-1.5 flex items-center justify-between gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveSizeGroupKey(group.key)}
                          className="bg-slate-900/85 hover:bg-slate-950 text-white text-[8px] sm:text-[10px] font-bold px-1 sm:px-1.5 py-0.5 rounded cursor-pointer transition truncate max-w-full"
                          title="Compare and add all sizes"
                        >
                          {variantSummary.badgeLabel}
                        </button>
                        {totalGroupCartQty > 0 && (
                          <span className="hidden sm:inline-block bg-emerald-600 text-white text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 rounded shadow-xs pointer-events-none">
                            {totalGroupCartQty} in cart
                          </span>
                        )}
                      </div>
                    )}

                    {/* Admin Quick Edit & Remove Item Triggers */}
                    {isAdmin && (
                      <div className="absolute top-1.5 right-1.5 flex items-center gap-1 z-10">
                        {hasMultipleSizes ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveSizeGroupKey(group.key);
                            }}
                            className="bg-amber-500 hover:bg-amber-400 text-slate-950 p-1 rounded shadow font-bold text-xs flex items-center gap-1 transition cursor-pointer"
                            title={`Manage sizes for ${group.baseName}`}
                          >
                            <Edit2 className="w-3 h-3" />
                            <span className="text-[9px] font-bold hidden sm:inline">Sizes</span>
                          </button>
                        ) : (
                          <>
                            {onQuickEditPrice && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onQuickEditPrice(product);
                                }}
                                className="bg-amber-500 hover:bg-amber-400 text-slate-950 p-1 rounded shadow font-bold text-xs flex items-center gap-1 transition cursor-pointer"
                                title={`Edit ${product.name}`}
                              >
                                <Edit2 className="w-3 h-3" />
                                <span className="text-[9px] font-bold hidden sm:inline">Edit</span>
                              </button>
                            )}
                            {onDeleteProduct && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCatalogProductToDelete(product);
                                }}
                                className="bg-rose-600 hover:bg-rose-500 text-white p-1 rounded shadow font-bold text-xs flex items-center gap-1 transition cursor-pointer"
                                title={`Remove ${product.name}`}
                              >
                                <Trash2 className="w-3 h-3" />
                                <span className="text-[9px] font-bold hidden sm:inline">Remove</span>
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5 sm:space-y-1">
                    <div className="flex items-center justify-between gap-1 text-[8.5px] sm:text-[10px] leading-tight">
                      <span className="uppercase tracking-wide font-bold text-amber-700 truncate">
                        {getCategoryDisplayName(product.category, categories)}
                        {product.subcategory ? ` · ${product.subcategory}` : ''}
                      </span>
                      {product.brand && (
                        <span className="hidden sm:inline font-extrabold text-slate-700 shrink-0 uppercase tracking-wide max-w-[42%] truncate">
                          {product.brand}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-[11px] sm:text-[13px] text-slate-900 leading-tight sm:leading-snug line-clamp-2 min-h-[1.85rem] sm:min-h-[2.3rem]">
                      {opensDetailPage ? (
                        <a
                          href={getCanonicalProductPath(product)}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onSelectProduct?.(product);
                          }}
                          className="hover:text-amber-700 transition-colors"
                        >
                          {hasMultipleSizes ? group.baseName : product.name}
                        </a>
                      ) : (
                        hasMultipleSizes ? group.baseName : product.name
                      )}
                    </h3>

                    {/* Admin Only Info: HSN Code & Part Code for single-size items */}
                    {isAdmin && !hasMultipleSizes && (product.hsnCode || product.partCode) && (
                      <div className="mt-1 pt-1 border-t border-slate-200 text-[9px] text-amber-700 font-mono flex flex-wrap gap-x-1.5">
                        {product.hsnCode && <span>HSN: {product.hsnCode}</span>}
                        {product.partCode && <span>Part: {product.partCode}</span>}
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline Size Selector Strip + Price & Action Row */}
                <div className="mt-1.5 sm:mt-2.5 pt-1.5 sm:pt-2 border-t border-slate-100 space-y-1.5 sm:space-y-2">
                  {/* Inline Quick Size Picker directly at the Add location */}
                  {hasMultipleSizes && (
                    <div
                      className={`space-y-1 transition-all ${
                        isSizeWarning ? 'ring-2 ring-amber-400 bg-amber-50/70 rounded-lg p-1' : ''
                      }`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] leading-none">
                        <span
                          className={`font-bold truncate ${
                            isSizeWarning
                              ? 'text-rose-600'
                              : hasChosenSize
                              ? 'text-slate-600'
                              : 'text-amber-700'
                          }`}
                        >
                          {isSizeWarning
                            ? 'Pick size *'
                            : hasChosenSize
                            ? getVariantSizeLabel(product)
                            : 'Size *'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveSizeGroupKey(group.key)}
                          className="font-bold text-amber-700 hover:text-amber-800 underline underline-offset-2 cursor-pointer shrink-0"
                        >
                          All ({group.variants.length})
                        </button>
                      </div>
                      <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0.5">
                        {group.variants.map((variant) => {
                          const isSelected = hasChosenSize && variant.id === product.id;
                          const varQty = getCartQuantity(variant.id);
                          const szLabel = getVariantSizeLabel(variant);
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() => {
                                setSelectedVariantByGroup((prev) => ({
                                  ...prev,
                                  [group.key]: variant.id,
                                }));
                                setSizeWarningGroupKey((prev) =>
                                  prev === group.key ? null : prev
                                );
                              }}
                              className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md text-[9px] sm:text-[10px] font-bold font-mono tabular-nums whitespace-nowrap shrink-0 border transition cursor-pointer flex items-center gap-1 ${
                                isSelected
                                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                                  : varQty > 0
                                  ? 'bg-amber-50 text-amber-900 border-amber-300 hover:border-amber-400'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400 hover:bg-white'
                              }`}
                              title={`${szLabel}${variant.price > 0 ? ` — ₹${variant.price.toFixed(2)}` : ''}`}
                            >
                              <span>{szLabel}</span>
                              {varQty > 0 && (
                                <span
                                  className={`text-[8px] sm:text-[9px] px-1 rounded-sm font-black ${
                                    isSelected ? 'bg-amber-400 text-slate-950' : 'bg-amber-200 text-amber-950'
                                  }`}
                                >
                                  {varQty}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col items-stretch gap-1.5 sm:flex-row sm:items-end sm:justify-between sm:gap-2">
                    {/* Price Stack (live for selected size, or starting price until size chosen) */}
                    <div className="flex flex-col justify-center min-w-0">
                      {hasMultipleSizes && !hasChosenSize ? (
                        sortedPositive.length > 0 ? (
                          <>
                            <div className="flex items-baseline gap-1 flex-wrap">
                              <span className="text-[10px] font-bold text-slate-500">From</span>
                              <span className="text-sm sm:text-base font-black font-mono tabular-nums text-slate-900 leading-none">
                                ₹{sortedPositive[0].price.toFixed(2)}
                              </span>
                            </div>
                            <span className="text-[10px] text-amber-700 font-semibold mt-0.5 truncate">
                              Pick size ({group.variants.length})
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-xs font-extrabold text-amber-700 leading-none">
                              Ask Price
                            </span>
                            <span className="text-[10px] text-amber-700 font-medium mt-0.5 truncate">
                              Pick size ({group.variants.length})
                            </span>
                          </>
                        )
                      ) : product.price > 0 ? (
                        <>
                          <div className="flex items-baseline gap-1 flex-wrap">
                            <span className="text-sm sm:text-base font-black font-mono tabular-nums text-slate-900 leading-none">
                              ₹{product.price.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-slate-500 font-semibold">
                              /{product.unit}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 mt-0.5 flex-wrap text-[10px]">
                            {product.originalPrice && product.originalPrice > product.price ? (
                              <>
                                <span className="text-slate-400 line-through font-mono tabular-nums">
                                  ₹{product.originalPrice.toFixed(2)}
                                </span>
                                <span className="font-extrabold text-emerald-700">
                                  {Math.round(
                                    ((product.originalPrice - product.price) /
                                      product.originalPrice) *
                                      100
                                  )}
                                  % off
                                </span>
                              </>
                            ) : (
                              <span className="text-slate-400 font-medium truncate">
                                {hasMultipleSizes
                                  ? getVariantSizeLabel(product)
                                  : `MRP / ${product.unit === 'meter' ? 'mtr' : 'Pc'}`}
                              </span>
                            )}

                            {product.stockStatus !== 'in_stock' && (
                              <span
                                className={`font-bold ${
                                  product.stockStatus === 'low_stock'
                                    ? 'text-amber-700'
                                    : 'text-rose-700'
                                }`}
                              >
                                · {product.stockStatus === 'low_stock' ? 'Low' : 'Out'}
                              </span>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <span className="text-xs font-extrabold text-amber-700 leading-none">
                            Ask Price
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium mt-0.5 truncate">
                            {hasMultipleSizes
                              ? `${getVariantSizeLabel(product)} · Quote`
                              : 'Quote on Request'}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Direct Add / Quantity Stepper (prompts size selector if multi-size item has no chosen size) */}
                    <div className="w-full sm:w-auto shrink-0" onClick={(e) => e.stopPropagation()}>
                      {hasMultipleSizes && !hasChosenSize ? (
                        <button
                          type="button"
                          onClick={() => promptSizeSelectionForGroup(group.key)}
                          className="w-full sm:w-auto h-7 sm:h-9 px-2 sm:px-3.5 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-black flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs cursor-pointer bg-amber-500 hover:bg-amber-400 text-slate-950"
                        >
                          <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.5]" />
                          <span>+ Add</span>
                        </button>
                      ) : product.price <= 0 ? (
                        <button
                          type="button"
                          onClick={() => onOpenWhatsAppForProduct(product)}
                          className="w-full sm:w-auto h-7 sm:h-9 px-2 sm:px-3 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-black flex items-center justify-center gap-1 transition shadow-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer"
                        >
                          <MessageSquare className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          <span>Quote</span>
                        </button>
                      ) : qtyInCart > 0 ? (
                        <div className="w-full sm:w-auto flex items-center justify-between bg-amber-50 text-slate-900 rounded-md sm:rounded-lg p-0.5 shadow-2xs border border-amber-300 h-7 sm:h-9">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity
                                ? onUpdateQuantity(product.id, -1)
                                : onAddToCart(product, -1)
                            }
                            aria-label={`Decrease quantity for ${product.name}`}
                            className="w-6 h-6 sm:w-7.5 sm:h-7.5 rounded bg-white hover:bg-amber-100 text-amber-800 border border-amber-200 flex items-center justify-center font-extrabold transition cursor-pointer"
                          >
                            <Minus className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" />
                          </button>
                          <span className="px-1.5 sm:px-2 font-black font-mono tabular-nums text-[11px] sm:text-xs text-slate-900 min-w-[18px] text-center">
                            {qtyInCart}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              onAddToCart(product, 1);
                              flyToBasket(e.currentTarget, displayImage || product.image);
                            }}
                            disabled={product.stockStatus === 'out_of_stock'}
                            aria-label={`Increase quantity for ${product.name}`}
                            className="btn-squeeze w-6 h-6 sm:w-7.5 sm:h-7.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center font-extrabold transition disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => handleAddWithFeedback(product, e.currentTarget)}
                          disabled={product.stockStatus === 'out_of_stock'}
                          className={`btn-squeeze w-full sm:w-auto h-7 sm:h-9 px-2 sm:px-3.5 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-black flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs cursor-pointer ${
                            isAdded
                              ? 'bg-emerald-600 text-white'
                              : product.stockStatus === 'out_of_stock'
                              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                              : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          }`}
                        >
                          {isAdded ? (
                            <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-tick-pop" />
                          ) : (
                            <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.5]" />
                          )}
                          <span>{isAdded ? 'Added' : '+ Add'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          </div>

          {isLoadingMore && (
            <div
              aria-hidden="true"
              className="grid grid-cols-3 lg:grid-cols-5 gap-1.5 sm:gap-3.5 lg:gap-4 mt-3 sm:mt-4"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={`shimmer-${i}`}
                  className="bg-white border border-slate-200/70 rounded-lg sm:rounded-xl p-1.5 sm:p-3 space-y-2"
                >
                  <div className="aspect-square rounded-md sm:rounded-lg mm-shimmer" />
                  <div className="h-2.5 w-2/3 rounded mm-shimmer" />
                  <div className="h-3.5 w-full rounded mm-shimmer" />
                  <div className="flex items-center justify-between pt-1">
                    <div className="h-4 w-1/3 rounded mm-shimmer" />
                    <div className="h-7 w-14 rounded-md mm-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {hasMoreGroups && (
            <div className="mt-6 sm:mt-8 flex justify-center">
              <button
                type="button"
                disabled={isLoadingMore}
                onClick={() => {
                  setIsLoadingMore(true);
                  window.setTimeout(() => {
                    setVisibleLimit((prev) => prev + 30);
                    setIsLoadingMore(false);
                  }, 220);
                }}
                className="btn-squeeze px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-70 text-white font-bold text-xs sm:text-sm shadow-sm transition cursor-pointer"
              >
                {isLoadingMore ? 'Loading Materials...' : 'Load More Materials'}
              </button>
            </div>
          )}
        </>
      )}

      {/* Compact Category FAQ & Express/Bulk Lead Bar (mirrored verbatim in FAQPage JSON-LD) */}
      {activeCatSeo && !activeCatSeo.isEmpty && (
        <div className="mt-6 rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900">
                {categoryTitle} Delivery &amp; Bulk Supply FAQs
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                15–30 min express near LB Nagar · Same-day bulk orders across all of Hyderabad
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href={`${CANONICAL_NAP.whatsappUrl}?text=${encodeURIComponent(
                  `Hi Minute Materials, I need a quote / express delivery for ${categoryTitle} materials in Hyderabad.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp List</span>
              </a>
              <a
                href={`tel:${CANONICAL_NAP.phoneE164}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Call {CANONICAL_NAP.phoneDisplay}</span>
              </a>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeCatSeo.faqs.map((faq) => (
              <div key={faq.question} className="space-y-1">
                <h3 className="text-xs sm:text-[13px] font-bold text-slate-900">
                  {faq.question}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Multi-Size Prompt Modal (opened when clicking + Add on multi-size products) */}
      {(() => {
        if (!activeSizeGroupKey) return null;
        const foundFiltered = filteredGroups.find((e) => e.group.key === activeSizeGroupKey);
        const targetGroup =
          foundFiltered?.group || allGroups.find((g) => g.key === activeSizeGroupKey) || null;
        if (!targetGroup) return null;

        const hasNarrowedMatches =
          Boolean(searchTerm.trim() || hasActiveFilters) &&
          foundFiltered &&
          foundFiltered.matchingVariants.length > 0 &&
          foundFiltered.matchingVariants.length < targetGroup.variants.length;

        const highlightedIds = hasNarrowedMatches
          ? new Set(foundFiltered.matchingVariants.map((v) => v.id))
          : undefined;

        return (
          <SizeSelectorModal
            group={targetGroup}
            onClose={() => setActiveSizeGroupKey(null)}
            cartItems={cartItems}
            onAddToCart={onAddToCart}
            onUpdateQuantity={onUpdateQuantity}
            onOpenWhatsAppForProduct={onOpenWhatsAppForProduct}
            onOpenCart={onOpenCart}
            onSelectVariant={(variant) => {
              setSelectedVariantByGroup((prev) => ({
                ...prev,
                [targetGroup.key]: variant.id,
              }));
              setSizeWarningGroupKey((prev) => (prev === targetGroup.key ? null : prev));
            }}
            highlightedVariantIds={highlightedIds}
            isAdmin={isAdmin}
            onQuickEditPrice={onQuickEditPrice}
            categories={categories}
            onRequestDeleteProduct={
              onDeleteProduct ? (variant) => setCatalogProductToDelete(variant) : undefined
            }
          />
        );
      })()}

      {/* Admin Delete Item Confirmation Modal (portaled cleanly to document.body) */}
      {catalogProductToDelete &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[80] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-rose-200 rounded-2xl max-w-md w-full p-6 text-slate-900 shadow-2xl relative space-y-4 animate-modal-enter">
              <button
                type="button"
                onClick={() => setCatalogProductToDelete(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-100 p-1 rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 text-rose-600">
                <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center shrink-0 border border-rose-200">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    Remove Item from Catalog?
                  </h3>
                  <p className="text-xs text-rose-600 font-semibold">Admin Live Deletion</p>
                </div>
              </div>

              {/* Product Summary */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center gap-3">
                {catalogProductToDelete.image && catalogProductToDelete.image.trim() !== '' ? (
                  <img
                    src={catalogProductToDelete.image}
                    alt={catalogProductToDelete.name}
                    width={48}
                    height={48}
                    loading="lazy"
                    decoding="async"
                    className="w-12 h-12 rounded-lg object-cover bg-white shrink-0 border border-slate-200"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-white shrink-0 border border-slate-200 flex items-center justify-center text-amber-600">
                    {getCategoryIcon(catalogProductToDelete.category, 'w-5 h-5')}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-xs text-slate-900 truncate">
                    {catalogProductToDelete.name}
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    SKU: {catalogProductToDelete.sku} · ₹{catalogProductToDelete.price.toFixed(2)}/
                    {catalogProductToDelete.unit}
                  </p>
                  <p className="text-[10px] text-amber-600 uppercase font-bold">
                    {getCategoryDisplayName(catalogProductToDelete.category, categories)}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to permanently delete this material variant from the live
                catalog?
              </p>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCatalogProductToDelete(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onDeleteProduct) {
                      onDeleteProduct(catalogProductToDelete.id);
                    }
                    setCatalogProductToDelete(null);
                  }}
                  className="flex-1 bg-rose-600 hover:bg-rose-500 text-white py-2.5 rounded-xl text-xs font-black transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" /> Remove Item
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

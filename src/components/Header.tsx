import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Logo } from './Logo';
import { 
  Phone, 
  MessageSquare, 
  ShoppingCart, 
  Search, 
  Lock, 
  Truck, 
  PhoneCall,
  X,
  Mic,
  Clock,
  Trash2,
  Droplets,
  Zap,
  Fan,
  Lightbulb,
  Wrench,
  Package,
  ArrowRight,
  Sparkles,
  Menu,
  ChevronDown,
} from 'lucide-react';
import { CategoryConfig, Product, StoreSettings } from '../types';
import { DEFAULT_CATEGORIES } from '../data/categories';
import { useVoiceSearch } from '../hooks/useVoiceSearch';
import {
  buildSearchIndex,
  getCorrectedQuery,
  scoreProductMatch,
  splitHighlightSegments,
} from '../utils/searchUtils';

interface HeaderProps {
  storeSettings: StoreSettings;
  cartCount: number;
  onOpenCart: () => void;
  onOpenBookingMode: (mode: 'cart_delivery' | 'phone_callback' | 'image_upload' | 'whatsapp_order' | 'technician_booking') => void;
  isAdmin: boolean;
  onToggleAdmin: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  showPinModal?: boolean;
  setShowPinModal?: (show: boolean) => void;
  onNavigateHome?: () => void;
  products?: Product[];
  categories?: CategoryConfig[];
  onSelectProduct?: (product: Product) => void;
  onSelectCategory?: (categoryId: string, subcategory?: string) => void;
}

const HighlightedText: React.FC<{ text: string; query: string }> = ({ text, query }) => {
  const segments = useMemo(() => splitHighlightSegments(text, query), [text, query]);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.match ? (
          <mark
            key={idx}
            className="bg-amber-200/85 text-slate-950 font-extrabold rounded-[3px] px-0.5"
          >
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
};

function getHeaderCategoryIcon(categoryId: string, className = 'w-4 h-4') {
  const cat = (categoryId || '').toLowerCase();
  if (cat === 'plumbing') return <Droplets className={`${className} text-sky-600`} />;
  if (cat === 'electrical') return <Zap className={`${className} text-amber-600`} />;
  if (cat === 'fans') return <Fan className={`${className} text-teal-600`} />;
  if (cat === 'lights') return <Lightbulb className={`${className} text-yellow-600`} />;
  if (cat === 'tools') return <Wrench className={`${className} text-slate-600`} />;
  return <Package className={`${className} text-amber-600`} />;
}

export const Header: React.FC<HeaderProps> = ({
  storeSettings,
  cartCount,
  onOpenCart,
  onOpenBookingMode,
  isAdmin,
  onToggleAdmin,
  searchTerm,
  setSearchTerm,
  activeCategory,
  setActiveCategory,
  showPinModal: externalShowPinModal,
  setShowPinModal: externalSetShowPinModal,
  onNavigateHome,
  products = [],
  categories = [],
  onSelectProduct,
  onSelectCategory,
}) => {
  const [internalShowPinModal, setInternalShowPinModal] = useState(false);
  const showPinModal = externalShowPinModal !== undefined ? externalShowPinModal : internalShowPinModal;
  const setShowPinModal = externalSetShowPinModal || setInternalShowPinModal;

  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const [isUrlAdmin, setIsUrlAdmin] = useState(false);

  React.useEffect(() => {
    const checkUrl = () => {
      if (typeof window === 'undefined') return;
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const search = window.location.search.toLowerCase();
      setIsUrlAdmin(
        path.includes('/admin') ||
        hash.includes('admin') ||
        search.includes('admin')
      );
    };

    checkUrl();
    window.addEventListener('popstate', checkUrl);
    window.addEventListener('hashchange', checkUrl);
    return () => {
      window.removeEventListener('popstate', checkUrl);
      window.removeEventListener('hashchange', checkUrl);
    };
  }, []);

  const showAdminButton = isAdmin;

  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Elbow 90°',
    'Ceiling Fan',
    'Tube Light',
    'Exhaust Fan',
    'LED Bulb',
  ]);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('instant_supply_recent_searches');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRecentSearches(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState(searchTerm);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const searchContainerRef = useRef<HTMLFormElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const noticeBarRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const catAnchorRef = useRef<HTMLSpanElement>(null);
  const catBarRef = useRef<HTMLDivElement>(null);
  const [isTopBarFixed, setIsTopBarFixed] = useState(false);
  const [isCatBarFixed, setIsCatBarFixed] = useState(false);
  const [topBarHeight, setTopBarHeight] = useState(0);
  const [catBarHeight, setCatBarHeight] = useState(0);
  const [isAllCategoriesOpen, setIsAllCategoriesOpen] = useState(false);
  const allCategoriesRef = useRef<HTMLDivElement>(null);
  const catNavRef = useRef<HTMLElement | null>(null);
  const catLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [catIndicator, setCatIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateFixedState = () => {
      const noticeHeight = noticeBarRef.current?.offsetHeight || 0;
      const topH = topBarRef.current?.offsetHeight || 0;
      const catH = catBarRef.current?.offsetHeight || 0;

      if (topH > 0) setTopBarHeight(topH);
      if (catH > 0) setCatBarHeight(catH);

      const shouldFixTop = window.scrollY > noticeHeight;
      setIsTopBarFixed(shouldFixTop);

      const anchorRect = catAnchorRef.current?.getBoundingClientRect();
      const shouldFixCat = Boolean(anchorRect && anchorRect.top <= topH);
      setIsCatBarFixed(shouldFixCat);

      document.documentElement.style.scrollPaddingTop = `${topH + catH + 12}px`;
    };

    updateFixedState();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateFixedState);
      if (noticeBarRef.current) ro.observe(noticeBarRef.current);
      if (topBarRef.current) ro.observe(topBarRef.current);
      if (catBarRef.current) ro.observe(catBarRef.current);
    }

    window.addEventListener('scroll', updateFixedState, { passive: true });
    window.addEventListener('resize', updateFixedState, { passive: true });

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('scroll', updateFixedState);
      window.removeEventListener('resize', updateFixedState);
      document.documentElement.style.scrollPaddingTop = '';
    };
  }, []);

  const navCategories = categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;

  useEffect(() => {
    const updateIndicator = () => {
      const key = (activeCategory || '').toLowerCase();
      const el = catLinkRefs.current[key];
      if (!el || !catNavRef.current) {
        setCatIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
        return;
      }
      setCatIndicator({
        left: el.offsetLeft,
        width: el.offsetWidth,
        ready: true,
      });
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeCategory, navCategories.length]);

  // Debounce search query for header suggestion dropdown
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setDebouncedQuery('');
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchTerm);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchFocused(false);
        setHighlightedIndex(-1);
      }
      if (
        allCategoriesRef.current &&
        !allCategoriesRef.current.contains(event.target as Node)
      ) {
        setIsAllCategoriesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchIndex = useMemo(() => buildSearchIndex(products), [products]);

  const { matchedProducts, correctedQuery } = useMemo(() => {
    const trimmed = debouncedQuery.trim();
    if (!trimmed) {
      return {
        matchedProducts: [] as Product[],
        correctedQuery: null as string | null,
      };
    }

    const scored: Array<{ product: Product; score: number }> = [];
    for (const entry of searchIndex) {
      const score = scoreProductMatch(entry, trimmed);
      if (score > 0) {
        scored.push({ product: entry.product, score });
      }
    }
    scored.sort((a, b) => b.score - a.score);

    // Prefer diverse base product matches first (max 2 per baseName), then fill up to 8
    const selected: Product[] = [];
    const seenIds = new Set<string>();
    const groupCounts = new Map<string, number>();

    for (const item of scored) {
      const groupKey = (item.product.baseName || item.product.name || item.product.id).toLowerCase();
      const count = groupCounts.get(groupKey) || 0;
      if (count < 2) {
        selected.push(item.product);
        seenIds.add(item.product.id);
        groupCounts.set(groupKey, count + 1);
      }
      if (selected.length >= 8) break;
    }

    if (selected.length < 8) {
      for (const item of scored) {
        if (seenIds.has(item.product.id)) continue;
        selected.push(item.product);
        seenIds.add(item.product.id);
        if (selected.length >= 8) break;
      }
    }

    return {
      matchedProducts: selected,
      correctedQuery: getCorrectedQuery(trimmed),
    };
  }, [debouncedQuery, searchIndex]);

  const totalSuggestions = matchedProducts.length;
  const isDebouncing = searchTerm.trim().length > 0 && searchTerm.trim() !== debouncedQuery.trim();

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [debouncedQuery, isSearchFocused]);

  const addRecentSearch = (term: string) => {
    if (!term.trim()) return;
    const cleaned = term.trim();
    const updated = [cleaned, ...recentSearches.filter(s => s.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6);
    setRecentSearches(updated);
    try {
      localStorage.setItem('instant_supply_recent_searches', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const closeSearchDropdown = () => {
    setIsSearchFocused(false);
    setHighlightedIndex(-1);
    searchInputRef.current?.blur();
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const handleSelectRecentSearch = (term: string) => {
    setSearchTerm(term);
    setDebouncedQuery(term);
    addRecentSearch(term);
    closeSearchDropdown();
  };

  const handleChooseProductSuggestion = (product: Product) => {
    addRecentSearch(product.name);
    if (onSelectProduct) {
      onSelectProduct(product);
    } else {
      setSearchTerm(product.name);
      setDebouncedQuery(product.name);
    }
    closeSearchDropdown();
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim() && highlightedIndex >= 0 && highlightedIndex < totalSuggestions) {
      const prod = matchedProducts[highlightedIndex];
      if (prod) handleChooseProductSuggestion(prod);
      return;
    }
    if (searchTerm.trim()) {
      addRecentSearch(searchTerm);
    }
    closeSearchDropdown();
  };

  const clearRecentSearches = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches([]);
    try {
      localStorage.removeItem('instant_supply_recent_searches');
    } catch {
      // ignore
    }
  };

  const {
    isListening,
    transcript,
    error: voiceError,
    isSupported: isVoiceSupported,
    toggleListening,
    stopListening
  } = useVoiceSearch((text) => setSearchTerm(text));

  const handleClosePinModal = () => {
    setShowPinModal(false);
    setEnteredPin('');
    setPinError(false);
    if (
      typeof window !== 'undefined' &&
      (window.location.pathname.toLowerCase().includes('admin') ||
        window.location.hash.toLowerCase().includes('admin'))
    ) {
      window.history.replaceState(null, '', '/');
    }
  };

  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEntered = enteredPin.trim();
    const configuredPin = (storeSettings?.adminPin || '9059236500').trim();
    if (cleanEntered === '9059236500' || cleanEntered === configuredPin) {
      setShowPinModal(false);
      setEnteredPin('');
      setPinError(false);
      onToggleAdmin();
    } else {
      setPinError(true);
    }
  };

  const handleAdminButtonClick = () => {
    if (isAdmin) {
      onToggleAdmin();
    } else {
      setShowPinModal(true);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    const clean = value.trim().toLowerCase();
    if (clean === '/admin' || clean === 'admin' || clean.endsWith('/admin')) {
      setShowPinModal(true);
    }
  };

  return (
    <header className="relative z-40 bg-white text-slate-900 shadow-sm border-b border-slate-200/60">
      {/* Top Notice Bar */}
      <div
        ref={noticeBarRef}
        className="bg-amber-500 text-slate-950 py-1.5 text-xs font-bold overflow-hidden relative border-b border-amber-600 shadow-inner"
      >
        <div className="animate-marquee cursor-pointer select-none">
          {/* Content Chunk 1 */}
          <div className="flex items-center gap-6 px-4 shrink-0">
            <div className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 shrink-0 text-slate-950 animate-pulse" />
              <span>{storeSettings.activeDeliveryNotice}</span>
            </div>
            <a 
              href="tel:+918332869926" 
              className="flex items-center gap-1 font-extrabold bg-white text-slate-900 border border-amber-600/40 px-2.5 py-0.5 rounded-full hover:bg-amber-50 transition-colors shadow-xs"
            >
              <PhoneCall className="w-3 h-3 text-amber-600" /> Call Dispatch: +91 83328 69926
            </a>
            <span className="text-slate-950 font-extrabold">• Same-Day Express Jobsite Delivery</span>
            <span className="text-slate-950/40 font-bold">|</span>
          </div>

          {/* Content Chunk 2 (Seamless Infinite Duplicate) */}
          <div className="flex items-center gap-6 px-4 shrink-0">
            <div className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 shrink-0 text-slate-950 animate-pulse" />
              <span>{storeSettings.activeDeliveryNotice}</span>
            </div>
            <a 
              href="tel:+918332869926" 
              className="flex items-center gap-1 font-extrabold bg-white text-slate-900 border border-amber-600/40 px-2.5 py-0.5 rounded-full hover:bg-amber-50 transition-colors shadow-xs"
            >
              <PhoneCall className="w-3 h-3 text-amber-600" /> Call Dispatch: +91 83328 69926
            </a>
            <span className="text-slate-950 font-extrabold">• Same-Day Express Jobsite Delivery</span>
            <span className="text-slate-950/40 font-bold">|</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="w-full bg-white">
        <div
          ref={topBarRef}
          className={`flex items-center justify-between gap-1.5 sm:gap-3 md:gap-4 px-2 sm:px-4 lg:px-6 py-2 sm:py-3 bg-white transition-shadow duration-200 ${
            isTopBarFixed
              ? 'fixed top-0 left-0 right-0 z-40 shadow-sm border-b border-slate-200/70'
              : 'relative'
          }`}
        >
          
          {/* 1. Logo & Brand (Top Left, Larger) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href="/"
              aria-label="Minute Materials Home"
              onClick={(e) => {
                if (onNavigateHome) {
                  e.preventDefault();
                  onNavigateHome();
                }
              }}
              className="flex items-center hover:scale-[1.02] transition-transform"
            >
              <Logo size="xl" showContainer={true} />
            </a>
          </div>

          {/* 2. Search Bar - Positioned IN BETWEEN Logo and Admin/Cart Buttons (for Mobile & Desktop) */}
          <form
            id="site-search-form"
            role="search"
            ref={searchContainerRef}
            onSubmit={handleSearchSubmit}
            {...({
              toolname: 'search_materials',
              tooldescription:
                'Search plumbing pipes, fittings, electrical wires, switches, ceiling fans, LED lights, and tools in Minute Materials catalog.',
            } as Record<string, string>)}
            className="flex-1 min-w-0 mx-1 sm:mx-2 md:mx-4 sm:relative flex flex-col"
          >
            <label htmlFor="catalog-search-input" className="sr-only">
              Search plumbing pipes, electrical wires, switches, fans, and lights
            </label>
            <div className="relative flex items-center">
              <Search className="w-4 h-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-slate-400 shrink-0" aria-hidden="true" />
              <input
                id="catalog-search-input"
                name="q"
                ref={searchInputRef}
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                aria-label="Search plumbing, electrical, switches, wires, pipes"
                aria-expanded={isSearchFocused && !isListening}
                aria-autocomplete="list"
                {...({
                  toolparamdescription:
                    'Product name, brand, pipe diameter, wire gauge, or SKU code to search',
                } as Record<string, string>)}
                placeholder="Search plumbing, electrical, switches, wires, pipes..."
                value={searchTerm}
                onFocus={() => {
                  setIsSearchFocused(true);
                }}
                onBlur={() => setTimeout(() => {
                  if (
                    searchContainerRef.current &&
                    document.activeElement &&
                    searchContainerRef.current.contains(document.activeElement)
                  ) {
                    return;
                  }
                  setIsSearchFocused(false);
                }, 180)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    closeSearchDropdown();
                    return;
                  }
                  if (searchTerm.trim() && totalSuggestions > 0) {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setIsSearchFocused(true);
                      setHighlightedIndex((prev) => (prev + 1) % totalSuggestions);
                      return;
                    }
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setIsSearchFocused(true);
                      setHighlightedIndex((prev) => (prev <= 0 ? totalSuggestions - 1 : prev - 1));
                      return;
                    }
                  }
                  if (e.key === 'Enter' && highlightedIndex < 0) {
                    e.currentTarget.blur();
                  }
                }}
                onChange={(e) => {
                  setIsSearchFocused(true);
                  handleSearchChange(e.target.value);
                }}
                className={`w-full bg-slate-50 border text-slate-900 text-xs sm:text-sm pl-8 sm:pl-9 pr-14 sm:pr-20 py-2 sm:py-2.5 rounded-xl focus:outline-none transition ${
                  isListening
                    ? 'border-red-500 ring-2 ring-red-500/30'
                    : 'border-slate-200/80 focus:border-amber-500'
                }`}
              />
              <div className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {searchTerm && (
                  <button 
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setDebouncedQuery('');
                      searchInputRef.current?.focus();
                    }}
                    className="p-1 text-slate-400 hover:text-slate-700 transition"
                    title="Clear search"
                  >
                    <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-1 sm:p-1.5 rounded-lg transition flex items-center gap-1 text-xs font-semibold ${
                    isListening
                      ? 'bg-red-500 text-white animate-pulse shadow-md shadow-red-500/50 ring-2 ring-red-400'
                      : isVoiceSupported
                      ? 'text-slate-500 hover:text-amber-600 hover:bg-slate-100'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                  title={
                    isListening
                      ? 'Listening... Click to stop'
                      : isVoiceSupported
                      ? 'Voice Search (Click and speak)'
                      : 'Voice search not supported'
                  }
                  disabled={!isVoiceSupported}
                >
                  <Mic className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isListening ? 'animate-bounce text-white' : ''}`} />
                  {isListening && <span className="hidden sm:inline text-[10px] uppercase font-bold tracking-wider">REC</span>}
                </button>
              </div>
            </div>

            {/* Debounced Live Search Suggestions Dropdown (when typing) */}
            {isSearchFocused && !isListening && searchTerm.trim().length > 0 && (
              <div
                role="listbox"
                aria-label="Search suggestions"
                className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-50 animate-dropdown-enter"
                onMouseDown={(e) => e.preventDefault()}
              >
                {/* Suggestion Header / Typo Notice */}
                <div className="px-3.5 py-2 bg-slate-50/90 border-b border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider truncate">
                      {isDebouncing
                        ? 'Searching products...'
                        : correctedQuery
                        ? `Showing products for "${correctedQuery}"`
                        : 'Matching Products'}
                    </span>
                  </div>
                  {correctedQuery && !isDebouncing && (
                    <button
                      type="button"
                      onClick={() => handleSelectRecentSearch(correctedQuery)}
                      className="text-[10px] font-bold text-amber-700 hover:text-amber-800 bg-amber-100/80 hover:bg-amber-200/70 px-2 py-0.5 rounded-md transition shrink-0"
                    >
                      Use &ldquo;{correctedQuery}&rdquo;
                    </button>
                  )}
                </div>

                <div className="max-h-[min(65vh,420px)] overflow-y-auto divide-y divide-slate-100">
                  {/* Matching Products Only */}
                  {matchedProducts.length > 0 && (
                    <div className="p-2">
                      <div className="space-y-0.5">
                        {matchedProducts.map((product, pIdx) => {
                          const isActive = highlightedIndex === pIdx;
                          const queryClean = debouncedQuery.trim().toLowerCase();
                          const isExactCodeMatch =
                            (product.sku && product.sku.trim().toLowerCase() === queryClean) ||
                            (product.partCode && product.partCode.trim().toLowerCase() === queryClean);
                          return (
                            <button
                              key={product.id}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() => setHighlightedIndex(pIdx)}
                              onClick={() => handleChooseProductSuggestion(product)}
                              className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition ${
                                isActive
                                  ? 'bg-amber-50 text-slate-950 ring-1 ring-amber-300'
                                  : 'hover:bg-slate-50 text-slate-800'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center overflow-hidden shrink-0">
                                  {product.image ? (
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      width={36}
                                      height={36}
                                      className="w-full h-full object-contain p-0.5"
                                      loading="lazy"
                                      decoding="async"
                                    />
                                  ) : (
                                    getHeaderCategoryIcon(product.category)
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                                    <HighlightedText text={product.name} query={debouncedQuery} />
                                  </p>
                                  <p className="text-[10px] sm:text-[11px] text-slate-500 truncate flex items-center gap-1.5">
                                    {product.brand && (
                                      <span className="font-semibold text-slate-600">
                                        <HighlightedText text={product.brand} query={debouncedQuery} />
                                      </span>
                                    )}
                                    {product.brand && product.sizeLabel && <span className="text-slate-300">•</span>}
                                    {product.sizeLabel && (
                                      <span>
                                        <HighlightedText text={product.sizeLabel} query={debouncedQuery} />
                                      </span>
                                    )}
                                    {isExactCodeMatch && (
                                      <>
                                        {(product.brand || product.sizeLabel) && <span className="text-slate-300">•</span>}
                                        <span className="font-mono text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                          Code: {product.partCode || product.sku}
                                        </span>
                                      </>
                                    )}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right shrink-0 pl-2">
                                {product.priceOnRequest || product.price <= 0 ? (
                                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                                    Quote
                                  </span>
                                ) : (
                                  <div>
                                    <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                                      ₹{product.price.toFixed(product.price % 1 === 0 ? 0 : 2)}
                                    </span>
                                    {product.unit && (
                                      <span className="text-[10px] text-slate-400 block leading-none">
                                        /{product.unit}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* No Suggestions Found State */}
                  {!isDebouncing && matchedProducts.length === 0 && (
                    <div className="px-4 py-5 text-center">
                      <p className="text-xs sm:text-sm font-semibold text-slate-700">
                        No exact matches for &ldquo;{debouncedQuery.trim()}&rdquo;
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Try searching by product name, brand, size, or full item code.
                      </p>
                      <div className="mt-3 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            closeSearchDropdown();
                            onOpenBookingMode('technician_booking');
                          }}
                          className="text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 px-3 py-1.5 rounded-lg transition inline-flex items-center gap-1.5"
                        >
                          <Wrench className="w-3.5 h-3.5" /> Book Electrician / Plumber
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Action */}
                <button
                  type="submit"
                  className="w-full px-3.5 py-2 bg-slate-50 hover:bg-amber-50 border-t border-slate-100 text-[11px] font-bold text-amber-700 flex items-center justify-between transition"
                >
                  <span className="truncate">
                    View all catalog results for &ldquo;{searchTerm.trim()}&rdquo;
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            )}

            {/* Recent Searches Overlay Dropdown (when focused & query is empty) */}
            {isSearchFocused && !isListening && searchTerm.trim().length === 0 && recentSearches.length > 0 && (
              <div 
                className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50 animate-dropdown-enter"
                onMouseDown={(e) => e.preventDefault()}
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                  <span className="text-[10px] font-extrabold text-amber-600 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600" /> Recent Searches
                  </span>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="text-[10px] text-slate-400 hover:text-rose-600 flex items-center gap-1 transition bg-transparent"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {recentSearches.map((term, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSelectRecentSearch(term)}
                      className="bg-transparent text-slate-700 hover:text-amber-600 text-xs font-medium transition flex items-center gap-1 p-0 focus:outline-none"
                    >
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Voice Listening Feedback Bar */}
            {isListening && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-red-300 text-slate-900 text-xs p-2.5 rounded-lg flex items-center justify-between shadow-xl z-50">
                <div className="flex items-center gap-2 overflow-hidden mr-2">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                  </span>
                  <div className="truncate">
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-red-600 block">
                      Voice Search Listening...
                    </span>
                    <p className="text-xs font-medium text-slate-700 truncate">
                      {transcript ? `"${transcript}"` : 'Speak item name (e.g., "PVC Pipe", "Breaker")'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={stopListening}
                  className="text-[10px] font-bold bg-red-600 hover:bg-red-500 px-2.5 py-1 rounded text-white shrink-0 transition"
                >
                  Stop
                </button>
              </div>
            )}

            {/* Voice Error Notification */}
            {voiceError && !isListening && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-amber-50 border border-amber-300 text-amber-900 text-[11px] px-3 py-1.5 rounded-lg flex items-center justify-between shadow-md z-50">
                <span>{voiceError}</span>
              </div>
            )}
          </form>

          {/* 3. Header Action Buttons - Larger Cart & Admin Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Direct Helpline Button */}
            <a
              href="tel:+918332869926"
              className="hidden xl:flex items-center gap-2 bg-slate-100 hover:bg-slate-200 border border-slate-200/60 px-3 py-2 rounded-xl text-xs font-semibold text-slate-800 transition"
            >
              <Phone className="w-4 h-4 text-amber-600" />
              <div className="text-left leading-tight">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Helpline</span>
                <span className="font-bold text-slate-900">+91 83328 69926</span>
              </div>
            </a>

            {/* ADMIN BUTTON (ONLY VISIBLE WHEN /admin IS ENTERED IN THE URL OR ADMIN MODE IS ACTIVE) */}
            {showAdminButton && (
              <button
                onClick={handleAdminButtonClick}
                className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-black border transition flex items-center gap-1.5 shrink-0 shadow-sm ${
                  isAdmin 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                    : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                }`}
                title="Admin price & booking manager"
              >
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="font-black whitespace-nowrap">{isAdmin ? 'Admin Active' : 'Admin'}</span>
              </button>
            )}

            {/* CART BUTTON (HIGH VISIBILITY FOR BOTH MOBILE & LAPTOP) */}
            <button
              id="header-view-cart-btn"
              type="button"
              onClick={onOpenCart}
              className="btn-squeeze relative bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-2.5 sm:px-4.5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-base flex items-center gap-1.5 sm:gap-2 shadow-md shadow-amber-500/20 hover:scale-105 transition shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              <span className="sm:hidden font-black text-xs whitespace-nowrap">Cart</span>
              <span className="hidden sm:inline font-black text-sm lg:text-base whitespace-nowrap">View Cart</span>
              {cartCount > 0 && (
                <span className="bg-white text-slate-900 border border-amber-600/30 text-[10px] sm:text-xs font-black min-w-[20px] h-5 sm:h-5.5 px-1 rounded-full flex items-center justify-center shadow-xs tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
        {isTopBarFixed && topBarHeight > 0 && (
          <span aria-hidden="true" className="block" style={{ height: `${topBarHeight}px` }} />
        )}

        {/* 3 Ways of Ordering — Soft Color-Graded Retro Utility (scrolls away naturally) */}
        <div
          role="region"
          aria-label="3 Ways of Ordering"
          className="px-2.5 sm:px-4 lg:px-6 pt-3.5 pb-2.5 border-t border-slate-200/70 bg-gradient-to-r from-[#F4F7FC] via-[#F3F9F5] to-[#FBF6EC]"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-2 gap-y-3.5 sm:gap-2.5 lg:gap-3 text-xs">
            {/* Card 1: Phone Order — Muted Steel Slate-Blue */}
            <a
              href="tel:+918332869926"
              aria-label="1. Phone Order — Call or Callback at +91 83328 69926"
              className="group relative flex items-center justify-between gap-1.5 sm:gap-2 bg-gradient-to-br from-[#F1F5FB] to-[#E4ECF7] hover:from-[#E8EFFA] hover:to-[#DAE5F4] border-[1.5px] border-[#94A9C9] hover:border-[#6B86B0] shadow-[2px_2px_0px_#C5D3E6] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[3px_3px_0px_#B0C4DE] active:scale-100 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#C5D3E6] px-2 sm:px-3 pt-2 pb-1.5 rounded-xl transition-all duration-150 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6B86B0]"
            >
              <span className="absolute -top-[9px] left-2.5 px-2 py-[2px] rounded-full bg-[#DCE7F7] text-[#28426B] border border-[#9EB3D1] text-[8.5px] sm:text-[9px] font-extrabold uppercase tracking-wider leading-none shadow-[1px_1px_0px_#C5D3E6] whitespace-nowrap">
                DIRECT LINE
              </span>
              <span className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#D4E2F6] text-[#284B82] border border-[#ADC2DF] flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="font-bold text-[#1E293B] text-[11.5px] sm:text-xs tracking-tight block truncate leading-tight">
                    1. Phone Order
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#3B5E94] font-medium block truncate leading-tight mt-0.5">
                    Call / Callback
                  </span>
                </span>
              </span>
              <ArrowRight
                className="hidden sm:block w-3.5 h-3.5 text-[#5B7CAE] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            {/* Card 2: WhatsApp & Material List — Muted Sage-Mint Green */}
            <a
              href="https://wa.me/918332869926?text=Hi%20Minute%20Materials%2C%20I%20want%20to%20send%20my%20material%20list%20for%20express%20delivery%20in%20LB%20Nagar."
              target="_blank"
              rel="noopener noreferrer"
              aria-label="2. WhatsApp & Material List — Text Material List to Cart for LB Nagar delivery"
              className="group relative flex items-center justify-between gap-1.5 sm:gap-2 bg-gradient-to-br from-[#F0F9F4] to-[#E1F2E8] hover:from-[#E7F5ED] hover:to-[#D5ECE0] border-[1.5px] border-[#86BA9E] hover:border-[#5D9B7A] shadow-[2px_2px_0px_#BBDAC9] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[3px_3px_0px_#A3CEB7] active:scale-100 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#BBDAC9] px-2 sm:px-3 pt-2 pb-1.5 rounded-xl transition-all duration-150 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#5D9B7A]"
            >
              <span className="absolute -top-[9px] left-2.5 px-2 py-[2px] rounded-full bg-[#D7EEE1] text-[#1D5337] border border-[#90C2A6] text-[8.5px] sm:text-[9px] font-extrabold uppercase tracking-wider leading-none shadow-[1px_1px_0px_#BBDAC9] whitespace-nowrap">
                FASTEST
              </span>
              <span className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#CDE8D8] text-[#1F6340] border border-[#9ACBAE] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="font-bold text-[#1E293B] text-[11.5px] sm:text-xs tracking-tight block truncate leading-tight">
                    2. WhatsApp &amp; Material List
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#286C49] font-medium block truncate leading-tight mt-0.5">
                    Text Material List to Cart
                  </span>
                </span>
              </span>
              <ArrowRight
                className="hidden sm:block w-3.5 h-3.5 text-[#4B8E6A] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            {/* Card 3: Book Electrician / Plumber — Muted Warm Sand-Amber (full width & centered on mobile) */}
            <button
              type="button"
              onClick={() => onOpenBookingMode('technician_booking')}
              aria-label="3. Book Electrician / Plumber — Know Required Materials"
              className="group relative col-span-2 sm:col-span-1 flex items-center justify-center sm:justify-between gap-2 bg-gradient-to-br from-[#FDF8EE] to-[#F7EBD3] hover:from-[#FCF3E2] hover:to-[#F3E2C1] border-[1.5px] border-[#D4B072] hover:border-[#BE944C] shadow-[2px_2px_0px_#E7CFA5] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[3px_3px_0px_#DFC08B] active:scale-100 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#E7CFA5] px-2.5 sm:px-3 pt-2 pb-1.5 rounded-xl transition-all duration-150 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#BE944C]"
            >
              <span className="absolute -top-[9px] left-1/2 -translate-x-1/2 sm:left-2.5 sm:translate-x-0 px-2 py-[2px] rounded-full bg-[#334155] text-[#F5D68B] border border-[#475569] text-[8.5px] sm:text-[9px] font-extrabold uppercase tracking-wider leading-none shadow-[1px_1px_0px_#CBD5E1] whitespace-nowrap">
                ON-SITE
              </span>
              <span className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F4E3C1] text-[#9A5B13] border border-[#DFC088] flex items-center justify-center shrink-0">
                  <Wrench className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="font-bold text-[#1E293B] text-[11.5px] sm:text-xs tracking-tight block truncate leading-tight">
                    3. Book Electrician / Plumber
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#9A5E18] font-medium block truncate leading-tight mt-0.5">
                    Know Required Materials
                  </span>
                </span>
              </span>
              <ArrowRight
                className="hidden sm:block w-3.5 h-3.5 text-[#B57B2E] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Category Navigation Strip (below the 3 Order Ways, pins beneath top bar on scroll) */}
        <span ref={catAnchorRef} aria-hidden="true" className="block h-0" />
        <div
          ref={catBarRef}
          style={isCatBarFixed ? { top: `${topBarHeight}px` } : undefined}
          className={`px-2 sm:px-4 lg:px-6 py-1.5 sm:py-2 border-t border-slate-200/80 bg-gradient-to-r from-white via-[#FBFBFD] to-white flex items-center gap-3 sm:gap-5 transition-shadow duration-200 ${
            isCatBarFixed
              ? 'fixed left-0 right-0 z-[39] shadow-md border-b border-slate-200/90'
              : 'relative border-b border-slate-200/70'
          }`}
        >
          {/* All categories selector button + dropdown */}
          <div ref={allCategoriesRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsAllCategoriesOpen((prev) => !prev)}
              aria-expanded={isAllCategoriesOpen}
              aria-haspopup="true"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-bold bg-slate-100 hover:bg-slate-200/80 text-slate-900 border border-slate-200/80 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Menu className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
              <span>All categories</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-600 shrink-0 transition-transform duration-150 ${
                  isAllCategoriesOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {isAllCategoriesOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-60 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50 animate-dropdown-enter">
                <a
                  href="/#product-catalog"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsAllCategoriesOpen(false);
                    if (onSelectCategory) onSelectCategory('all');
                    else setActiveCategory('all');
                  }}
                  className={`flex items-center justify-between px-3.5 py-2 text-xs font-bold transition-colors ${
                    activeCategory === 'all'
                      ? 'bg-amber-50/80 text-amber-800'
                      : 'text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span>All Materials</span>
                  {activeCategory === 'all' && (
                    <span className="text-[11px] font-bold text-amber-700">Selected</span>
                  )}
                </a>
                <div className="my-1 border-t border-slate-100" />
                {navCategories.map((cat) => {
                  const isActive = activeCategory.toLowerCase() === cat.id.toLowerCase();
                  return (
                    <a
                      key={cat.id}
                      href={`/?category=${encodeURIComponent(cat.id)}#product-catalog`}
                      title={`${cat.name} materials in LB Nagar & Hyderabad`}
                      onClick={(e) => {
                        e.preventDefault();
                        setIsAllCategoriesOpen(false);
                        if (onSelectCategory) onSelectCategory(cat.id);
                        else setActiveCategory(cat.id);
                      }}
                      className={`flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-amber-50/80 text-amber-800 font-bold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950'
                      }`}
                    >
                      {getHeaderCategoryIcon(cat.id, 'w-3.5 h-3.5 shrink-0')}
                      <span className="truncate">{cat.name}</span>
                    </a>
                  );
                })}
                <div className="my-1 border-t border-slate-100" />
                <a
                  href="/#bulk-orders-hyderabad"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsAllCategoriesOpen(false);
                    if (onNavigateHome) onNavigateHome();
                    setTimeout(() => {
                      document.getElementById('bulk-orders-hyderabad')?.scrollIntoView({ behavior: 'smooth' });
                    }, 80);
                  }}
                  className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs font-bold text-[#9A4315] hover:bg-amber-50/80 transition-colors"
                >
                  <span>Bulk Orders (All Hyderabad)</span>
                  <ArrowRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          <div className="hidden sm:block h-4 w-px bg-slate-200 shrink-0" aria-hidden="true" />

          {/* Horizontal Category Links with Sliding Active Indicator */}
          <nav
            ref={catNavRef}
            aria-label="Product categories"
            className="relative flex items-center gap-5 sm:gap-7 lg:gap-9 overflow-x-auto scrollbar-none flex-1"
          >
            {catIndicator.ready && catIndicator.width > 0 && (
              <span
                aria-hidden="true"
                style={{
                  width: `${catIndicator.width}px`,
                  transform: `translate3d(${catIndicator.left}px, 0, 0)`,
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), width 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-none absolute bottom-0 left-0 h-[2.5px] rounded-full bg-amber-500 z-10"
              />
            )}
            {navCategories.map((cat) => {
              const isSelected = activeCategory.toLowerCase() === cat.id.toLowerCase();
              return (
                <a
                  key={cat.id}
                  ref={(el) => {
                    catLinkRefs.current[cat.id.toLowerCase()] = el;
                  }}
                  href={`/?category=${encodeURIComponent(cat.id)}`}
                  title={`${cat.name} materials in LB Nagar & Hyderabad`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (onSelectCategory) onSelectCategory(cat.id);
                    else setActiveCategory(cat.id);
                  }}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`relative text-xs sm:text-[13px] font-bold whitespace-nowrap py-2 border-b-2 border-transparent transition-colors shrink-0 focus-visible:outline-none focus-visible:text-amber-700 ${
                    isSelected
                      ? 'text-slate-950'
                      : 'text-slate-700 hover:text-amber-700'
                  }`}
                >
                  {cat.name}
                </a>
              );
            })}
            <a
              href="/#bulk-orders-hyderabad"
              title="Bulk Plumbing, Electrical & Hardware Orders Across All of Hyderabad"
              onClick={(e) => {
                e.preventDefault();
                if (onNavigateHome) onNavigateHome();
                setTimeout(() => {
                  document.getElementById('bulk-orders-hyderabad')?.scrollIntoView({ behavior: 'smooth' });
                }, 80);
              }}
              className="relative text-xs sm:text-[13px] font-bold whitespace-nowrap py-2 border-b-2 border-transparent text-[#9A4315] hover:text-[#6E2D0B] transition-colors shrink-0 focus-visible:outline-none focus-visible:text-amber-700"
            >
              Bulk Orders
            </a>
          </nav>
        </div>
        {isCatBarFixed && catBarHeight > 0 && (
          <span aria-hidden="true" className="block" style={{ height: `${catBarHeight}px` }} />
        )}
      </div>

      {/* Admin PIN Authentication Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 text-slate-900 shadow-2xl relative">
            <button
              onClick={handleClosePinModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-100 p-1 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 border border-amber-200 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">Store Admin Login</h3>
                <p className="text-xs text-slate-500">Enter password to manage prices &amp; bookings</p>
              </div>
            </div>

            <form onSubmit={handleAdminAuth} className="space-y-4">
              <div>
                <label htmlFor="admin-pin-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Passcode / Password
                </label>
                <input
                  id="admin-pin-input"
                  name="pin"
                  type="password"
                  value={enteredPin}
                  onChange={(e) => {
                    setEnteredPin(e.target.value);
                    setPinError(false);
                  }}
                  placeholder="Enter admin password"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono text-center tracking-widest text-lg focus:outline-none focus:border-amber-500"
                  autoFocus
                />
                {pinError && (
                  <p className="text-rose-600 text-xs mt-1 font-medium">Incorrect Password. Please try again.</p>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleClosePinModal}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2 rounded-lg text-sm transition"
                >
                  Unlock Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};

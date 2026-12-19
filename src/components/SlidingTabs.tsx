import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface SlidingTabItem<T extends string> {
  id: T;
  label: React.ReactNode;
  href?: string;
  ariaLabel?: string;
}

interface SlidingTabsProps<T extends string> {
  items: ReadonlyArray<SlidingTabItem<T>>;
  activeId: T;
  onChange: (id: T) => void;
  variant?: 'underline' | 'segmented';
  ariaLabel?: string;
  className?: string;
  tabClassName?: string;
  fullWidth?: boolean;
}

/**
 * Reusable Sliding Tabs component with a smooth compositor-only sliding indicator.
 * Works for both underline navigation strips (FAQ / Blog / Categories)
 * and segmented button toggles (Electrician | Plumber, Urgency, User Role).
 */
export function SlidingTabs<T extends string>({
  items,
  activeId,
  onChange,
  variant = 'underline',
  ariaLabel,
  className = '',
  tabClassName = '',
  fullWidth = false,
}: SlidingTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const measure = useCallback(() => {
    const container = containerRef.current;
    const activeEl = tabRefs.current[activeId];
    if (!container || !activeEl) return;
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      ready: true,
    });
  }, [activeId]);

  useLayoutEffect(() => {
    measure();
  }, [measure, items.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    return () => ro.disconnect();
  }, [measure]);

  const isSegmented = variant === 'segmented';

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative flex items-center ${
        isSegmented
          ? 'bg-slate-100 p-1 rounded-xl border border-slate-200/80'
          : 'gap-4 sm:gap-6 border-b border-slate-200 overflow-x-auto scrollbar-none'
      } ${className}`}
    >
      {/* Compositor-only sliding indicator */}
      {indicator.ready && indicator.width > 0 && (
        <span
          aria-hidden="true"
          style={{
            width: `${indicator.width}px`,
            transform: `translate3d(${indicator.left}px, 0, 0)`,
            transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), width 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={
            isSegmented
              ? 'pointer-events-none absolute top-1 bottom-1 left-0 rounded-lg bg-emerald-600 shadow-sm z-0'
              : 'pointer-events-none absolute bottom-0 left-0 h-[2.5px] rounded-full bg-amber-500 z-10'
          }
        />
      )}

      {items.map((item) => {
        const isActive = item.id === activeId;
        const baseCls = isSegmented
          ? `relative z-10 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
              fullWidth ? 'flex-1' : ''
            } ${
              isActive
                ? 'text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`
          : `relative z-10 inline-flex items-center gap-1.5 pb-2.5 pt-1 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              isActive
                ? 'text-slate-950 font-extrabold'
                : 'text-slate-500 hover:text-slate-900 font-medium'
            }`;

        if (item.href) {
          return (
            <a
              key={item.id}
              ref={(el) => {
                tabRefs.current[item.id] = el;
              }}
              href={item.href}
              role="tab"
              aria-selected={isActive}
              aria-label={item.ariaLabel}
              onClick={(e) => {
                e.preventDefault();
                onChange(item.id);
              }}
              className={`${baseCls} ${tabClassName}`}
            >
              {item.label}
            </a>
          );
        }

        return (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[item.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={item.ariaLabel}
            onClick={() => onChange(item.id)}
            className={`${baseCls} ${tabClassName}`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

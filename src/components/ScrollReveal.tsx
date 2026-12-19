import React, { useEffect, useRef, useState } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  as?: 'div' | 'section' | 'article';
}

/**
 * SSR-safe, compositor-only scroll reveal.
 * Renders fully visible during SSR and under prefers-reduced-motion;
 * smoothly lifts and fades in once when entering the viewport on client.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  as = 'div',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    // Elements already in the viewport stay visible immediately (zero-latency content)
    if (rect.top < window.innerHeight * 0.96) {
      return;
    }

    setRevealed(false);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const Tag = as;

  return (
    <Tag
      ref={ref as React.Ref<any>}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`mm-reveal ${revealed ? 'mm-reveal-visible' : 'mm-reveal-hidden'} ${className}`}
    >
      {children}
    </Tag>
  );
};

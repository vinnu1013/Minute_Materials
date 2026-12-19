import React, { useEffect, useState } from 'react';
import { Phone, MessageSquare, Wrench, ShoppingCart } from 'lucide-react';

interface StickyBookBarProps {
  cartCount: number;
  onOpenBookingMode: (
    mode: 'cart_delivery' | 'phone_callback' | 'image_upload' | 'whatsapp_order' | 'technician_booking'
  ) => void;
  onOpenCart: () => void;
  hidden?: boolean;
}

/**
 * Compact, single-line Sticky Book Bar that glides into view once the user
 * scrolls past the top booking shortcuts. Anchored near the top edge so it
 * never overlaps MobileBottomNav, the PDP purchase bar, or the WhatsApp CTA.
 */
export const StickyBookBar: React.FC<StickyBookBarProps> = ({
  cartCount,
  onOpenBookingMode,
  onOpenCart,
  hidden = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleScroll = () => {
      setIsVisible(window.scrollY > 240);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (hidden || !isVisible) return null;

  return (
    <div
      role="region"
      aria-label="Quick booking bar"
      className="fixed top-2 left-1/2 z-40 w-[calc(100%-1rem)] max-w-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg shadow-slate-900/10 rounded-xl px-1.5 sm:px-2 py-1.5 flex items-center justify-between gap-1 sm:gap-1.5 animate-sticky-bar-in"
    >
      <button
        type="button"
        onClick={() => onOpenBookingMode('phone_callback')}
        className="btn-squeeze flex-1 min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-900 text-[11px] sm:text-xs font-extrabold whitespace-nowrap cursor-pointer"
      >
        <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span className="truncate">Call Order</span>
      </button>

      <button
        type="button"
        onClick={() => onOpenBookingMode('image_upload')}
        className="btn-squeeze flex-1 min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/90 text-emerald-900 text-[11px] sm:text-xs font-extrabold whitespace-nowrap cursor-pointer"
      >
        <MessageSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span className="truncate">List / WA</span>
      </button>

      <button
        type="button"
        onClick={() => onOpenBookingMode('technician_booking')}
        className="btn-squeeze flex-1 min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200/90 text-amber-950 text-[11px] sm:text-xs font-extrabold whitespace-nowrap cursor-pointer"
      >
        <Wrench className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
        <span className="truncate">Book Pro</span>
      </button>

      <button
        id="sticky-book-cart-btn"
        type="button"
        onClick={onOpenCart}
        aria-label={`Open cart (${cartCount} items)`}
        className="btn-squeeze shrink-0 inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] sm:text-xs font-black whitespace-nowrap shadow-xs cursor-pointer"
      >
        <ShoppingCart className="w-3.5 h-3.5 stroke-[2.5] shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Cart</span>
        <span className="bg-white text-slate-900 font-black text-[10px] min-w-[18px] h-4 px-1 rounded-full inline-flex items-center justify-center tabular-nums">
          {cartCount}
        </span>
      </button>
    </div>
  );
};

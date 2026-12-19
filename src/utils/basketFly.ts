/**
 * Lightweight, compositor-only "Basket Fly" parabolic animation.
 * Launches a crisp product thumbnail (or amber badge dot) from the clicked
 * Add button straight into the currently visible Cart button and bumps it.
 */

function findVisibleCartTarget(): HTMLElement | null {
  const candidates = [
    document.getElementById('header-view-cart-btn'),
    document.getElementById('mobile-bottom-cart-btn'),
  ].filter(Boolean) as HTMLElement[];

  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.top < window.innerHeight &&
      rect.right > 0 &&
      rect.left < window.innerWidth
    ) {
      return el;
    }
  }
  return candidates[0] || null;
}

export function triggerCartBump(target?: HTMLElement | null): void {
  if (typeof window === 'undefined') return;
  const el = target || findVisibleCartTarget();
  if (!el) return;
  el.classList.remove('animate-cart-bump');
  // Force reflow so rapid consecutive adds replay the bump cleanly
  void el.offsetWidth;
  el.classList.add('animate-cart-bump');
  window.setTimeout(() => {
    el.classList.remove('animate-cart-bump');
  }, 500);
}

export function flyToBasket(
  sourceEl: HTMLElement | null | undefined,
  imageUrl?: string
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    triggerCartBump();
    return;
  }

  const target = findVisibleCartTarget();
  if (!target || !sourceEl) {
    triggerCartBump(target);
    return;
  }

  const from = sourceEl.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (from.width === 0 || to.width === 0) {
    triggerCartBump(target);
    return;
  }

  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  const endX = to.left + to.width / 2;
  const endY = to.top + to.height / 2;

  const size = 38;
  const flyer = document.createElement('div');
  flyer.setAttribute('aria-hidden', 'true');
  flyer.style.position = 'fixed';
  flyer.style.left = `${startX - size / 2}px`;
  flyer.style.top = `${startY - size / 2}px`;
  flyer.style.width = `${size}px`;
  flyer.style.height = `${size}px`;
  flyer.style.borderRadius = '12px';
  flyer.style.zIndex = '9998';
  flyer.style.pointerEvents = 'none';
  flyer.style.overflow = 'hidden';
  flyer.style.backgroundColor = '#f59e0b';
  flyer.style.border = '2px solid #ffffff';
  flyer.style.boxShadow = '0 10px 26px -4px rgba(15, 23, 42, 0.35)';
  flyer.style.willChange = 'transform, opacity';

  if (imageUrl && imageUrl.trim()) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = '';
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    img.onerror = () => {
      img.remove();
      flyer.style.display = 'flex';
      flyer.style.alignItems = 'center';
      flyer.style.justifyContent = 'center';
      flyer.style.fontSize = '15px';
      flyer.style.fontWeight = '900';
      flyer.style.color = '#0f172a';
      flyer.textContent = '+1';
    };
    flyer.appendChild(img);
  } else {
    flyer.style.display = 'flex';
    flyer.style.alignItems = 'center';
    flyer.style.justifyContent = 'center';
    flyer.style.fontSize = '15px';
    flyer.style.fontWeight = '900';
    flyer.style.color = '#0f172a';
    flyer.textContent = '+1';
  }

  document.body.appendChild(flyer);

  const dx = endX - startX;
  const dy = endY - startY;
  // Curved arc peak sits above the higher of start/end
  const arcPeakY = Math.min(0, dy) - Math.max(55, Math.min(130, Math.abs(dx) * 0.22));

  const animation = flyer.animate(
    [
      {
        transform: 'translate3d(0px, 0px, 0) scale(0.88) rotate(0deg)',
        opacity: 1,
      },
      {
        transform: `translate3d(${dx * 0.06}px, -28px, 0) scale(1.16) rotate(-6deg)`,
        opacity: 1,
        offset: 0.18,
      },
      {
        transform: `translate3d(${dx * 0.5}px, ${arcPeakY}px, 0) scale(1.08) rotate(-10deg)`,
        opacity: 1,
        offset: 0.56,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.32) rotate(12deg)`,
        opacity: 0.35,
      },
    ],
    {
      duration: 1400,
      easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)',
      fill: 'forwards',
    }
  );

  animation.onfinish = () => {
    flyer.remove();
    triggerCartBump(target);
  };
  animation.oncancel = () => {
    flyer.remove();
  };
}

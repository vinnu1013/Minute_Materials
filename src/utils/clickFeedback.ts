const INTERACTIVE_SELECTOR = [
  'button:not(:disabled)',
  'a[href]',
  '[role="button"]',
  'select:not(:disabled)',
  'summary',
  'input[type="checkbox"]:not(:disabled)',
  'input[type="radio"]:not(:disabled)',
  'input[type="submit"]:not(:disabled)',
  'input[type="button"]:not(:disabled)',
  'label',
  '.cursor-pointer',
].join(', ');

export function initGlobalClickFeedback(): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }

  const handleClick = (event: MouseEvent) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    // Ignore synthetic keyboard-triggered clicks with zero coordinates
    if (event.clientX === 0 && event.clientY === 0) {
      return;
    }

    const rawTarget = event.target;
    if (!(rawTarget instanceof Element)) return;

    const interactive = rawTarget.closest(INTERACTIVE_SELECTOR);
    if (!interactive || interactive.classList.contains('animate-marquee')) {
      return;
    }

    const burst = document.createElement('span');
    burst.className = 'mm-tap-burst';
    burst.style.left = `${event.clientX}px`;
    burst.style.top = `${event.clientY}px`;
    burst.setAttribute('aria-hidden', 'true');

    document.body.appendChild(burst);

    const cleanup = () => {
      burst.remove();
    };

    burst.addEventListener('animationend', cleanup, { once: true });
    window.setTimeout(cleanup, 420);
  };

  document.addEventListener('click', handleClick, { passive: true });
  return () => {
    document.removeEventListener('click', handleClick);
  };
}

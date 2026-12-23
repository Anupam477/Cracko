import { flushSync } from 'react-dom';

let pendingTransitionTimer = null;

/**
 * Triggers a liquid water-wave theme spread across the viewport
 * using the View Transitions API + optional impact delay for a falling water drop.
 */
export function runWaterThemeTransition(event, applyTheme, options = {}) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || typeof window === 'undefined') {
    applyTheme();
    return;
  }

  if (pendingTransitionTimer) {
    clearTimeout(pendingTransitionTimer);
    pendingTransitionTimer = null;
  }

  const rect = event?.currentTarget?.getBoundingClientRect?.();
  const x = event?.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth - 48);
  const y = event?.clientY || (rect ? rect.top + rect.height / 2 : 36);
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  document.documentElement.style.setProperty('--ck-ripple-x', `${x}px`);
  document.documentElement.style.setProperty('--ck-ripple-y', `${y}px`);
  document.documentElement.style.setProperty('--ck-ripple-r', `${radius}px`);

  const execute = () => {
    pendingTransitionTimer = null;
    if (typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => {
        flushSync(() => {
          applyTheme();
        });
      });
    } else {
      applyTheme();
    }
  };

  const delayMs = Number(options.delayMs || 0);
  if (delayMs > 0) {
    pendingTransitionTimer = setTimeout(execute, delayMs);
  } else {
    execute();
  }
}

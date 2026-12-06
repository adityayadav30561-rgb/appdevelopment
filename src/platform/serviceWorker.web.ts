/**
 * Registers public/sw.js so Chrome installs the web link as a real app (app drawer, no Chrome badge).
 * Skipped during local development so Metro's live reload isn't served stale files.
 */
export function registerServiceWorker(): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  if (process.env.NODE_ENV !== 'production') return;
  const register = () => {
    // A new address each deploy: the host caches /sw.js for an hour, which would delay updates.
    const v = process.env.EXPO_PUBLIC_BUILD_TIME;
    navigator.serviceWorker.register(v ? `/sw.js?v=${encodeURIComponent(v)}` : '/sw.js').catch((error: unknown) => {
      console.warn('Service worker registration failed', error);
    });
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

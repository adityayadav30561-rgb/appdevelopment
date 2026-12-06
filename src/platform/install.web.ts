/**
 * Captures Chrome's install offer (beforeinstallprompt) so the app can show its own
 * Install popup and open Chrome's real install dialog from it. That dialog installs the
 * site as an app (in the app drawer), not as a shortcut.
 */
import { create } from 'zustand';

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
type InstallState = { canInstall: boolean; ios: boolean; installed: boolean };

const standalone = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true);

const isIos = () =>
  typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);

export const useInstall = create<InstallState>(() => ({ canInstall: false, ios: false, installed: standalone() }));

let deferred: BeforeInstallPromptEvent | null = null;

if (typeof window !== 'undefined') {
  // Safari on iPhone never fires the event; the popup there explains Share › Add to Home Screen.
  if (isIos() && !standalone()) useInstall.setState({ ios: true });
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // hold Chrome's own mini bar; our popup offers the install instead
    deferred = e as BeforeInstallPromptEvent;
    useInstall.setState({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    useInstall.setState({ canInstall: false, installed: true });
  });
}

export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferred) return 'unavailable';
  const e = deferred;
  deferred = null; // an event can prompt only once
  useInstall.setState({ canInstall: false });
  await e.prompt();
  const { outcome } = await e.userChoice;
  if (outcome === 'accepted') useInstall.setState({ installed: true });
  return outcome;
}

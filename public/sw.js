// Service worker for the installed web app. Chrome on Android installs a site as a real app
// (WebAPK, listed in the app drawer) only when it has a manifest and a worker with a fetch handler.
// The build fills in VERSION and PRECACHE (scripts/postexport-web.mjs); a new deploy is a new
// worker with a new cache, so the next open loads the latest app.
const VERSION = '__VERSION__';
const PRECACHE = [];
const SHELL = `vardi-shell-${VERSION}`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(PRECACHE))
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('vardi-shell-') && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Pages: the network when it answers within a few seconds, otherwise the cached app. */
async function page(request) {
  try {
    const response = await Promise.race([fetch(request), new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 4000))]);
    if (response && response.ok) return response;
    throw new Error('bad response');
  } catch {
    const cached = (await caches.match('/index.html', { cacheName: SHELL })) || (await caches.match('/', { cacheName: SHELL }));
    return cached || Response.error();
  }
}

/** The app's own files: cache first, network otherwise. */
async function appFile(request) {
  const cached = await caches.match(request, { cacheName: SHELL });
  return cached || fetch(request);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // The install files always come from the network. Chrome sends what it fetched to Google's
  // install server, which fetches them again: a stale cached copy makes the install fail and
  // Chrome falls back to a home-screen shortcut.
  if (url.pathname === '/manifest.json' || url.pathname.startsWith('/icons/') || url.pathname === '/sw.js') return;
  if (request.mode === 'navigate') event.respondWith(page(request));
  else if (!url.pathname.startsWith('/pdfs/')) event.respondWith(appFile(request));
  // Videos, PDFs and the duel broker go straight to the network.
});

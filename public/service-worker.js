/* StudyGrid Production Service Worker — PWABuilder / Play Store TWA Compatible */
const CACHE_VERSION = 'v5';
const SHELL_CACHE = `studygrid-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `studygrid-runtime-${CACHE_VERSION}`;
const FONT_CACHE = `studygrid-fonts-${CACHE_VERSION}`;

const APP_SHELL_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
];

const BYPASS_HOST_PATTERNS = [
  'googlesyndication.com',
  'doubleclick.net',
  'googleadservices.com',
  'google-analytics.com',
  'firestore.googleapis.com',
  'firebaseio.com',
  'identitytoolkit.googleapis.com',
  'supabase.co',
];

const OFFLINE_FALLBACK_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#0b1324" />
  <title>StudyGrid — Offline</title>
  <style>
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; font-family:system-ui,-apple-system,sans-serif; background:#0b1324; color:#f1f5f9; padding:24px; }
    .card { max-width:380px; text-align:center; background:#111c33; border:1px solid #1e293b; border-radius:16px; padding:28px 24px; }
    h1 { margin:0 0 8px; font-size:20px; }
    p { margin:0 0 18px; font-size:14px; color:#94a3b8; line-height:1.5; }
    button { background:#2563eb; color:#fff; border:0; border-radius:10px; padding:10px 18px; font-weight:600; cursor:pointer; }
  </style>
</head>
<body>
  <div class="card">
    <h1>You're Offline</h1>
    <p>StudyGrid could not reach the network. Reconnect and tap retry to load fresh study material.</p>
    <button onclick="location.reload()">Retry</button>
  </div>
</body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(APP_SHELL_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const activeCaches = new Set([SHELL_CACHE, RUNTIME_CACHE, FONT_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !activeCaches.has(key))
            .map((staleKey) => caches.delete(staleKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never intercept Google AdSense, analytics, or Cloud DB API calls
  if (BYPASS_HOST_PATTERNS.some((host) => url.hostname.includes(host))) {
    return;
  }

  // Cache-first strategy for Google Fonts stylesheets & font binaries
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request)
            .then((response) => {
              if (response && (response.status === 200 || response.type === 'opaque')) {
                cache.put(request, response.clone());
              }
              return response;
            })
            .catch(() => new Response('', { status: 408 }));
        })
      )
    );
    return;
  }

  // Network-first strategy for document navigations with offline app shell fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const contentType = response?.headers?.get('content-type') || '';
          if (
            response &&
            response.status === 200 &&
            response.type === 'basic' &&
            (url.pathname === '/' || url.pathname === '/index.html') &&
            contentType.toLowerCase().includes('text/html')
          ) {
            const clone = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('/index.html', clone));
          }
          return response;
        })
        .catch(async () => {
          const cachedShell = await caches.match('/index.html');
          if (cachedShell) return cachedShell;
          return new Response(OFFLINE_FALLBACK_HTML, {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        })
    );
    return;
  }

  // Network-first with cache fallback for same-origin static assets (JS, CSS, SVG, PNG)
  // Ensures fresh UI updates show immediately on reload while remaining offline-ready
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then((cache) =>
        fetch(request)
          .then((response) => {
            if (response && response.status === 200 && response.type === 'basic') {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => caches.match(request).then((cached) => cached || new Response('', { status: 504 })))
      )
    );
  }
});

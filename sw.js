/* QUEST LOG 2027 - offline-first service worker.
 * Bump VERSION on every deploy: that is what tells installed phones to update. */
const VERSION = '1.4.0';
const PREFIX = 'questlog-'; /* github.io origins are shared, so only ever touch caches with this prefix */
const SHELL = `${PREFIX}shell-${VERSION}`, FONTS = 'questlog-fonts-v2';
const FILES = ['./', './index.html', './styles.css', './sprites.js', './audio.js', './data.js', './sync.js', './app.js', './manifest.json', './sw.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-192.png', './icons/maskable-512.png',
  './icons/apple-touch-icon-180.png', './icons/favicon-32.png', './icons/icon.svg'];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400..700&family=Silkscreen:wght@400;700&family=VT323&display=swap';
const isFont = url => url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

/* Best effort: a blocked font host must never stop the app from installing */
async function warmFonts() {
  try {
    const cache = await caches.open(FONTS);
    if (await cache.match(FONT_CSS)) return;
    const res = await fetch(FONT_CSS, { mode: 'cors', credentials: 'omit' });
    if (!res.ok) return;
    const css = await res.clone().text();
    await cache.put(FONT_CSS, res);
    await Promise.all([...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || [])].map(async u => {
      const f = await fetch(u, { mode: 'cors', credentials: 'omit' });
      if (f.ok) await cache.put(u, f);
    }));
  } catch (e) { /* offline or blocked: system monospace fallbacks take over */ }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
    await warmFonts();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== SHELL && k !== FONTS).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => { if (event.data === 'SKIP_WAITING') self.skipWaiting(); });

async function fontFirst(request) {
  const cache = await caches.open(FONTS), hit = await cache.match(request.url);
  if (hit) return hit;
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request.url, res.clone());
    return res;
  } catch (e) { return Response.error(); }
}
async function shellFirst(request) {
  const cache = await caches.open(SHELL), nav = request.mode === 'navigate';
  const hit = await cache.match(request, { ignoreSearch: true }) || (nav && await cache.match('./index.html'));
  if (hit) return hit;
  return fetch(request);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.hostname === 'api.github.com') return;
  if (isFont(url)) event.respondWith(fontFirst(request));
  else if (url.href.startsWith(self.registration.scope)) event.respondWith(shellFirst(request));
});

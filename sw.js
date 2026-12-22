// The app itself is kept on the phone and opens at once; a newer version is fetched in the background and used at the next opening.
// Only the app's own files are stored here. The budget data never passes through this file.
const CACHE = 'budget-app-v5';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('budget-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;      // Google is never touched
  const page = e.request.mode === 'navigate', key = page ? 'index.html' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const fresh = fetch(page ? 'index.html' : e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) return c.put(key, r.clone()).then(() => r); return r; });
    const hit = await c.match(key, { ignoreSearch: true });
    if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
    return fresh;
  }));
});

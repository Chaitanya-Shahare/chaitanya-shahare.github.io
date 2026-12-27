// Keeps a copy of the page and the scanner in the browser, so it works with no connection.
const CACHE = 'pagemender-2968812e', FILES = ["./","support/","privacy/","terms/","guides/change-old-links/","guides/moving-checklist/","assets/app.c1bc7ece.js","assets/visits.b2d18f40.js","assets/engine.76f8b5cb.js","assets/qr.98354cd6.wasm","assets/jbig2.466f45c2.wasm","assets/openjpeg.7ea4b2b0.wasm","assets/cmaps.4f2523bb.zip","assets/samples.20131b6e.zip","assets/icon.svg","assets/andika-400.woff2","assets/andika-700.woff2","assets/licenses.txt"];
const at = (p) => new URL(p, self.registration.scope).href;
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(at(f), { cache: 'reload' }))))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('pagemender-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const saved = () => caches.open(CACHE).then((c) => c.match(request, { ignoreSearch: true }));
  // Pages: newest first, the saved copy when offline. Everything else has its version in its name, so the saved copy is right.
  e.respondWith(request.mode === 'navigate' ? fetch(request).catch(async () => (await saved()) ?? Response.error()) : saved().then((r) => r ?? fetch(request)));
});

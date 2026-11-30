const imageCache = 'wilmas-images-v2';

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('wilmas-images-') && name !== imageCache) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin ||
      !url.pathname.startsWith('/images/web/') || !url.pathname.endsWith('.webp')) return;

  event.respondWith((async () => {
    const cache = await caches.open(imageCache).catch(() => null);
    const cached = await cache?.match(event.request).catch(() => null);
    if (cached) return cached;
    const response = await fetch(event.request);
    if (response.ok && cache) await cache.put(event.request, response.clone()).catch(() => {});
    return response;
  })());
});

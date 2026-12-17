/* EmiX.VI map cache: fast repeat visits without blocking first-time loading. */
const CACHE_NAME = "emixvi-map-v1";
const MAP_PATH = new URL("./map.html", self.registration.scope).pathname;
const DATA_PATH = new URL("./safe-map-data.json", self.registration.scope).pathname;
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("emixvi-map-") && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === DATA_PATH) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request, { ignoreSearch: true });
      const refresh = fetch(request).then(response => {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      }).catch(() => null);
      if (cached) {
        event.waitUntil(refresh);
        return cached;
      }
      const fresh = await refresh;
      return fresh || new Response("Map database is temporarily unavailable.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    })());
    return;
  }
  if (url.pathname === MAP_PATH && request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      const network = fetch(request).then(response => {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      });
      if (!cached) {
        try { return await network; }
        catch (_) { return new Response("Map page unavailable. Check your connection and retry.", { status: 503 }); }
      }
      const fastNetwork = await Promise.race([network, new Promise(resolve => setTimeout(() => resolve(null), 1200))]);
      return fastNetwork || cached;
    })());
  }
});

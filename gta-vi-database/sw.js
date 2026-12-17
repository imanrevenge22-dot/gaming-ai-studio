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
  const TILE_PREFIX = new URL("./map-tiles/", self.registration.scope).pathname;
  if (url.pathname.startsWith(TILE_PREFIX)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cacheKey = new Request(url.origin + url.pathname);
      const cached = await cache.match(cacheKey);
      if (cached) return cached;
      const tilePath = url.pathname.slice(TILE_PREFIX.length);
      const remoteURL = new URL(tilePath, "https://gta6.fbritoferreira.com/");
      const response = await fetch(remoteURL.toString(), { mode: "cors", credentials: "omit" });
      if (response && response.ok) {
        await cache.put(cacheKey, response.clone());
        const keys = await cache.keys();
        const tileKeys = keys.filter(key => new URL(key.url).pathname.startsWith(TILE_PREFIX));
        if (tileKeys.length > 1200) await Promise.all(tileKeys.slice(0, 100).map(key => cache.delete(key)));
      }
      return response;
    })());
    return;
  }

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
      }).catch(() => null);
      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      const fresh = await network;
      return fresh || new Response("Map page unavailable. Check your connection and retry.", { status: 503 });
    })());
  }
});

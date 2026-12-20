// Offline support. The cache is only ever a fallback: if the Cache API is unavailable or throws
// (some in-app browsers and private modes), every request still goes straight to the network.
const CACHE = "drinkif-v3";

const cacheable = (res) => res && res.ok && !res.redirected && res.type === "basic";

async function put(req, res) {
  try {
    const cache = await caches.open(CACHE);
    await cache.put(req, res);
  } catch {
    /* no cache available: carry on without offline support */
  }
}

async function lookup(req) {
  try {
    return await caches.match(req, { ignoreSearch: true });
  } catch {
    return undefined;
  }
}

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .catch(() => {})
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;

  // Pages: network first, so a new deploy shows up straight away; cached copy only when offline.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (cacheable(res)) put(req, res.clone());
          return res;
        })
        .catch(async () => (await lookup(req)) || (await lookup("./")) || Response.error())
    );
    return;
  }

  // Build assets have hashed names and never change: cache first, network otherwise.
  e.respondWith(
    (async () => {
      const cached = await lookup(req);
      if (cached) return cached;
      const res = await fetch(req);
      if (cacheable(res)) put(req, res.clone());
      return res;
    })()
  );
});

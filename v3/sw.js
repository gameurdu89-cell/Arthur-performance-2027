const CACHE = "sportly-v3-rc-1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./theme.css",
  "./storage.js",
  "./opening.js",
  "./dashboard.js",
  "./kitchen.js",
  "./training.js",
  "./budget.js",
  "./connections.js",
  "./quotes.js",
  "./app.js",
  "./scan.min.js",
  "./intro.mp3",
  "./food.webp",
  "./ride.webp",
  "./sport.webp",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll(ASSETS.map((a) => new Request(a, { cache: "reload" }))),
      ),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (/^sportly-v3-(alpha|beta|rc-)/.test(key) && key !== CACHE)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  url.search = "";
  if (
    !ASSETS.some(
      (path) => new URL(path, self.registration.scope).href === url.href,
    )
  )
    return;
  e.respondWith(
    caches
      .open(CACHE)
      .then(async (c) => (await c.match(url.href)) || fetch(e.request)),
  );
});

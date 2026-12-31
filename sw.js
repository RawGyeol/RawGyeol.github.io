// label-player cache v2026-12-31 · activate시 자동 새로고침
const CACHE = "label-player-2026-12-31";
const SHELL = [
  "./",
  "./index.html",
  "./catalog-data.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then((list) => {
        // Reload open tabs after the new version takes over (not awaited: navigation needs this activate to finish)
        list.forEach((c) => setTimeout(() => c.navigate(c.url).catch(() => null), 0));
      })
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Never intercept audio streams or external requests
  if (url.origin !== location.origin) return;
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok && (url.pathname.includes("/covers/") || SHELL.some((p) => url.pathname.endsWith(p.replace("./", ""))))) {
        const clone = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, clone));
      }
      return res;
    }))
  );
});

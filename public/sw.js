const CACHE = "untangle-v1";
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  const html = await (await fetch("./", { cache: "reload" })).text();
  const assets = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(m => m[1]);
  await c.addAll(["./", "./icon-192.png", ...assets]);
  self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(async () => (await caches.match(e.request)) || Response.error()));
});

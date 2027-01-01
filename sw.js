// Cài lên màn hình điện thoại. Luôn lấy bản mới từ mạng trước, mất mạng mới dùng bản đã cất, nên không bị kẹt bản cũ.
const CACHE = "life-game-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin || r.headers.has("range")) return;
  e.respondWith(fetch(r).then(res => { if (res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(hit => hit || Response.error())));
});

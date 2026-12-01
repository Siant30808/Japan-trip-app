/* 離線快取：打開過一次之後，沒網路也能從主畫面打開。
   頁面：先試網路（4 秒內沒回應就用快取）；圖示等小檔案：先用快取。
   匯率、地圖這類外部網站不經過這裡。 */
const CACHE = "trip-app-20261201170929";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if(req.mode === "navigate"){
    const net = fetch(req).then(res => { if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); } return res; });
    const slow = new Promise(r => setTimeout(r, 4000)).then(() => caches.match("./index.html"));
    e.respondWith(Promise.race([net.catch(() => caches.match("./index.html")), slow.then(hit => hit || net)]));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })));
});

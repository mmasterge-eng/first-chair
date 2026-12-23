/* Offline support. Bump VERSION on every release so phones pick up new files. */
const VERSION = "0.1.0";
const CACHE = `first-chair-${VERSION}`;
const FILES = ["./", "index.html", "manifest.webmanifest", "css/app.css", "js/engine.js", "js/app.js",
  "content/levels.js", "content/level2.js", "content/other-levels.js", "content/extras.js",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys()
  .then((keys) => Promise.all(keys.filter((k) => k.startsWith("first-chair-") && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => hit ||
    fetch(e.request).catch(() => (e.request.mode === "navigate" ? c.match("index.html") : Response.error())))));
});

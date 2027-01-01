// Naikkan angka versi setiap kali ada update
const CACHE = "revcal-v8";
const FILES = [
  "./",
  "./css/serbaguna.css",
  "./js/serbaguna.js",
  "./js/serbaguna-ai.js",
  "./js/pwa.js",
  "./js/notif.js",
  "./assets/developer.jpg",
  "./assets/icon-192.png",
  "./assets/apple-touch-icon.png",
  "./assets/icon-512.png",
  "./favicon.svg",
  "./index.html",
  "./css/welcome.css",
  "./css/fx.css",
  "./css/style.css",
  "./css/shell.css",
  "./css/revcal.css",
  "./css/pro.css",
  "./css/final.css",
  "./css/extra.css",
  "./manifest.webmanifest",
  "./js/extra.js",
  "./js/fx.js",
  "./js/lux.js",
  "./js/shell.js",
  "./js/app.js",
  "./js/welcome.js",
  "./js/pro.js",
  "./js/dash.js",
  "./js/final.js",
  "./js/revcal.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("revcal-") && k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Online: ambil yang terbaru. Offline: pakai salinan tersimpan.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok || response.type === "opaque") {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request, { ignoreSearch: request.mode === "navigate" }))
  );
});

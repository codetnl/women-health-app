// 離線快取：先用快取，背景更新。改版時請提高 CACHE 版本號。
const CACHE = 'body-status-v1';
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './src/app.js', './src/ui/theme.css', './src/ui/dom.js',
  './src/core/app-info.js', './src/core/time.js', './src/core/db.js', './src/core/models.js',
  './src/scoring/config.js',
  './src/views/onboarding.js', './src/views/today.js', './src/views/records.js', './src/views/settings.js',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const net = fetch(e.request).then((res) => {
        if (res.ok) caches.open(CACHE).then((c) => c.put(e.request, res.clone()));
        return res;
      }).catch(() => hit);
      return hit || net;
    }));
});

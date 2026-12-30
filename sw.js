/* الباشمرمم - offline cache. Everything the app needs, including the embedded Cairo font. */
var CACHE = 'bashmrmm-v1.0.5';
var ASSETS = ['./', './index.html', './manifest.webmanifest?v=1.0.5',
  './icon-180.png?v=1.0.5', './icon-192.png?v=1.0.5', './icon-512.png?v=1.0.5', './icon-maskable-512.png?v=1.0.5'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(ASSETS);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      return k === CACHE ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match('./index.html');
    });
  }));
});

// ファイルを差し替えたら、下の VERSION を変えること
const VERSION = 'ice-med-bff02d15-6';
const ASSETS = ['./', './index.html', './zxing-reader.js', './zxing_reader.wasm', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(ASSETS.map(u => new Request(u, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('ice-med-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 端末に保存した版を優先（圏外でも同じように動く）。更新は VERSION の変更で配布する
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c =>
    c.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request))));
});

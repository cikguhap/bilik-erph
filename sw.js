// Naikkan VERSI setiap kali fail portal dikemas kini.
const VERSI = 'erph-1.20';
const FAIL = ['watak-bilik.js', 'jam-bilik.js', 'sembang-sm.js', 'rakan-bilik.js', './pengawal.js', './', 'index.html', 'tetapan.js', 'identiti-bilik.js', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(FAIL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((k) => Promise.all(k.filter((n) => n.startsWith('erph-') && n !== VERSI).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// Rangkaian dahulu, simpanan hanya jika luar talian. Permintaan ke Apps Script tidak disentuh.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  // Fail lagu dimainkan terus oleh pelayar (permintaan julat), tidak melalui simpanan.
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/lagu/')) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const salin = r.clone(); caches.open(VERSI).then((c) => c.put(e.request, salin)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

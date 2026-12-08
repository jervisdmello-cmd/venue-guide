/* Venue Guide: lets the page open with no signal. It keeps the last copy of the (locked) page on this phone.
   With a connection it always fetches the newest copy first; with none, or a very slow one, it opens the saved copy. */
const C = 'vg-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== self.location.origin) return;
  if (!(r.mode === 'navigate' || u.pathname.endsWith('.html'))) return;
  const key = u.origin + u.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(C), hit = await cache.match(key);
    const net = fetch(key, { cache: 'no-store' }).then(async res => { if (res.ok) await cache.put(key, res.clone()); return res; });
    if (!hit) return net;
    const first = await Promise.race([net.catch(() => null), new Promise(done => setTimeout(() => done(null), 3500))]);
    if (first && first.ok) return first;
    e.waitUntil(net.catch(() => {}));
    return hit;
  })());
});

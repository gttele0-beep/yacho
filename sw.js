// 野帳:電波のない現場でも開けるように、アプリ本体をiPadに保存しておく
// 開くときはiPadに保存してあるものをすぐ使う(電波を待たない)。新しい版は裏で取ってきて、次に更新したときに切り替わる
const VER = '20261225233500';
const CACHE = 'yacho-' + VER;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-512-mask.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => fetch(new Request(f, { cache: 'reload' })).then((r) => { if (r.ok) return c.put(f, r); })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('yacho-') && k !== CACHE && k !== 'yacho-yoryo').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // 作り直し中の試し版(test/ の下)は、この保存の仕組みを通さない(通すと、試し版を開いたのに前の野帳が出てしまう)
  if (/\/test\//.test(new URL(req.url).pathname)) return;
  const isPage = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = isPage ? ((await c.match('./index.html')) || (await c.match('./'))) : await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(req); } catch (err) { return Response.error(); }
  })());
});

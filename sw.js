'use strict';
const VERSION = '84632c66f4', BOX = 'selfmutate ' + VERSION, HERE = new URL('./', self.location).pathname;
const PAGES = ["", "play/", "privacy/"], FILES = ["g/b08b48c1b0/js/1-base.js", "g/b08b48c1b0/js/2-plugins.js", "g/b08b48c1b0/js/3-organs.js", "g/b08b48c1b0/js/4-kinds.js", "g/b08b48c1b0/js/5-more.js", "g/b08b48c1b0/js/6-game.js", "g/b08b48c1b0/more/late-pit.js", "a/erode-front.c1c1d96d03.woff2", "a/erode-pages.1d88e317dd.woff2", "a/page.3055f188ad.css", "a/pix.d5b116dc14.woff2", "a/reel-bell-tall.22708aded2.webp", "a/reel-bell-wide.9d178bc053.webp", "a/reel-clock-tall.cfa4167ba0.webp", "a/reel-clock-wide.abc0f2727c.webp", "a/reel-giants-tall.42aa141312.webp", "a/reel-giants-wide.258332e03e.webp", "a/reel-glutton-tall.6266b9831d.webp", "a/reel-glutton-wide.88ab1d6152.webp", "a/reel-hand-tall.a07eda68e6.webp", "a/reel-hand-wide.5f4b1c731c.webp", "a/reel-hen-tall.eb245e31da.webp", "a/reel-hen-wide.c27b122b30.webp", "a/reel-pit-still-tall.e0f2ae24de.webp", "a/reel-pit-still-wide.89a304d1a6.webp", "a/reel-pit-tall.03ecb8fc8d.webp", "a/reel-pit-wide.48bc4969c2.webp", "a/reel-stare-tall.0613b766b3.webp", "a/reel-stare-wide.84f377951e.webp", "a/shut.48a5872740.webp", "a/wall-blood.54f538906b.webp", "a/wall-brood.8bcc0b2b73.webp", "a/wall-hide.b98ace56a9.webp", "a/wall-limbs.f11199ce7f.webp", "a/wall-nerves.107f45624d.webp", "a/wall-slime.df5116d2e2.webp", "a/wall-sofar.cdd6e7603d.webp", "a/wall-teeth.a4171f5c7c.webp", "manifest.webmanifest", "icon-192.png", "favicon.svg"];
const named = (path) => /^(a|g)\//.test(path.slice(HERE.length));
self.addEventListener('install', (e) => e.waitUntil((async () => {
const box = await caches.open(BOX);
await Promise.all(PAGES.concat(FILES).map(async (f) => {
const url = HERE + f;
let r = named(url) ? await caches.match(url) : null;
if (!r) r = await fetch(url, named(url) ? {} : { cache: 'no-cache' });
if (!r.ok) r = await fetch(url, { cache: 'reload' });
if (!r.ok || r.redirected) throw new Error('Could not save ' + url);
await box.put(url, r);
}));
await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
const old = (await caches.keys()).filter((k) => k !== BOX), before = old.filter((k) => k.startsWith('selfmutate ')).pop();
for (const k of old) if (k !== before) await caches.delete(k);
await self.clients.claim();
})()));
const saved = async (path) => (await (await caches.open(BOX)).match(path)) || (named(path) ? caches.match(path) : undefined);
self.addEventListener('fetch', (e) => {
const q = e.request, u = new URL(q.url);
if (q.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(HERE)) return;
if (q.mode === 'navigate') e.respondWith(page(q, u.pathname));
else if (named(u.pathname) && !q.headers.has('range')) e.respondWith(file(q, u.pathname));
});
async function page(q, path) {
try {
const r = await fetch(q);
if (r.status < 500) return r;
return (await saved(path)) || r;
} catch (x) {
return (await saved(path)) || (await saved(HERE + 'play/')) || Response.error();
}
}
async function file(q, path) {
const have = await saved(path);
if (have) return have;
const r = await fetch(q);
if (r.status === 200 && FILES.some((f) => named(HERE + f) && path.startsWith(HERE + f.split('/').slice(0, 2).join('/') + '/'))) { const c = r.clone(); caches.open(BOX).then((b) => b.put(path, c)).catch(() => {}); }
return r;
}
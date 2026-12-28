/* 다이어리 앱. 늘 새 판을 먼저 받고, 인터넷이 안 되거나 5초 넘게 늦으면 전에 받아 둔 것을 연다. */
const BOX = "diary";
const own = u => u.origin === location.origin && u.href.startsWith(registration.scope);
const pull = async (request, key) => { const r = await fetch(request); if (r.ok) await (await caches.open(BOX)).put(key, r.clone()); return r; };
addEventListener("install", () => skipWaiting());
addEventListener("activate", e => e.waitUntil(clients.claim()));
addEventListener("message", e => e.waitUntil(Promise.allSettled(e.data.map(p => new URL(p, location)).filter(own).map(async u => await caches.match(u.pathname) || pull(u.href, u.pathname)))));
addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || !own(u)) return;
  e.respondWith((async () => {
    const saved = await caches.match(u.pathname), fresh = pull(e.request, u.pathname);
    e.waitUntil(fresh.catch(() => {}));
    if (!saved || u.search === "?new") return fresh;
    return Promise.race([fresh.catch(() => saved), new Promise(r => setTimeout(r, 5000, saved))]);
  })());
});

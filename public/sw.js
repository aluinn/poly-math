/* Polymath service worker — makes the app work offline.
 *
 * Plain English:
 *  - On install it downloads every page (and the code each page needs) so the
 *    whole app is available with no connection.
 *  - Pages: try the network first (so you get updates), fall back to the saved copy.
 *  - Code, fonts, images: use the saved copy first (fast), refresh it in the background.
 *
 * To force everyone to get a fresh copy after a big change, bump VERSION.
 */
const VERSION = "polymath-v1";
const CACHE = VERSION;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      let pages = ["/"];
      try {
        pages = await (await fetch("/precache.json", { cache: "no-store" })).json();
      } catch (e) {}
      const assets = new Set(["/icons/icon-192.png", "/icons/icon-512.png", "/icons/apple-touch-icon.png"]);
      for (const url of pages) {
        try {
          const res = await fetch(url, { cache: "no-store" });
          if (!res.ok) continue;
          await cache.put(url, res.clone());
          // Find the JS/CSS/font files this page needs so they're saved too.
          const html = await res.text();
          for (const m of html.matchAll(/\/_next\/static\/[^"'\\\s)<>]+/g)) assets.add(m[0]);
        } catch (e) {}
      }
      await Promise.all(
        [...assets].map(async (a) => {
          try {
            if (!(await cache.match(a))) await cache.add(a);
          } catch (e) {}
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;

  // Page loads: network first, fall back to the saved copy.
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res.ok) {
            const cache = await caches.open(CACHE);
            cache.put(url.pathname, res.clone());
          }
          return res;
        } catch (e) {
          const cache = await caches.open(CACHE);
          return (await cache.match(url.pathname)) || (await cache.match("/")) || Response.error();
        }
      })(),
    );
    return;
  }

  // Everything else: saved copy first, refresh in the background.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      const refresh = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => null);
      return hit || (await refresh) || Response.error();
    })(),
  );
});

// PUSU önbelleği (2026-12-11): oyun her açılışta modelleri/dokuları/sesleri yeniden indirmesin, silah önizlemesi anında açılsın.
// - Sayfa (index.html): önce ağ, ağ yoksa önbellek (çevrimdışı da açılır).
// - ?v= sürümlü dosyalar (oyun.js, isci.js, giris.js, css...): önce önbellek; aynı dosyanın eski sürümleri silinir.
// - Diğer varlıklar (glb, webp, ogg...): önbellekten anında ver, arkada ağdan tazele (stale-while-revalidate).
// Yalnız aynı kökten GET; Range (ses akışı), /bilgi ve Supabase gibi dış istekler dokunulmadan geçer.
const AD = "pusu-v1";
const VARLIK = /\.(glb|gltf|bin|webp|png|jpe?g|gif|svg|ogg|mp3|wav|m4a|woff2?|ttf|json|js|mjs|css|hdr|ktx2|wasm)$/i;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("pusu-") && k !== AD) await caches.delete(k);
  await self.clients.claim();
})()));

const koy = async (c, istek, yanit) => {
  if (!yanit || !yanit.ok || yanit.status !== 200 || yanit.type === "opaque") return;
  try { await c.put(istek, yanit); } catch {} // kota dolarsa sessizce geç
};

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || r.headers.has("range")) return;
  const u = new URL(r.url);
  if (u.origin !== location.origin || u.pathname.endsWith("/bilgi") || u.pathname.endsWith("/sw.js")) return;

  if (r.mode === "navigate") {
    e.respondWith((async () => {
      const c = await caches.open(AD);
      try { const y = await fetch(r); koy(c, r, y.clone()); return y; }
      catch { return (await c.match(r, { ignoreSearch: true })) || Response.error(); }
    })());
    return;
  }
  if (!VARLIK.test(u.pathname)) return;

  if (u.searchParams.has("v")) {
    e.respondWith((async () => {
      const c = await caches.open(AD);
      const var_ = await c.match(r);
      if (var_) return var_;
      const y = await fetch(r);
      if (y.ok) e.waitUntil((async () => {
        await koy(c, r, y.clone());
        for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) await c.delete(k); }
      })());
      return y;
    })());
    return;
  }

  e.respondWith((async () => {
    const c = await caches.open(AD);
    const var_ = await c.match(r);
    if (var_) {
      // en fazla günde bir tazele (yoksa her açılışta yüzlerce MB arkada yeniden iner)
      const yas = Date.now() - (Date.parse(var_.headers.get("date") || "") || 0);
      if (yas > 864e5) e.waitUntil(fetch(r).then((y) => koy(c, r, y)).catch(() => {}));
      return var_;
    }
    const y = await fetch(r);
    e.waitUntil(koy(c, r, y.clone()));
    return y;
  })());
});

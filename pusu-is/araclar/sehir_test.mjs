// Serbest Şehir testi: yükle → başla → yürü/ateş → arabaya bin → sür → ekran görüntüleri ara/sehir_*.png
import path from "path";
import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1280, yukseklik: 720 });
const log = [];
sayfa.on("pageerror", (e) => log.push("pageerror " + e.message + " " + (e.stack || "").split("\n").slice(0, 3).join(" | ")));
sayfa.on("console", (m) => (m.type() === "error" || m.type() === "warning") && log.push(m.type() + " " + m.text().slice(0, 300)));
const t0 = Date.now();
await sayfa.addInitScript(() => { HTMLCanvasElement.prototype.requestPointerLock = function () {}; });
await sayfa.goto("http://pusu.yerel/sehir.html");
await sayfa.waitForFunction(() => !document.querySelector("#giris").hidden || /Açılamadı/.test(document.querySelector("#yukle p").textContent), null, { timeout: 120000 });
console.log("yükleme", ((Date.now() - t0) / 1000).toFixed(1), "sn", await sayfa.evaluate(() => document.querySelector("#yukle p").textContent));
await sayfa.screenshot({ path: path.join(IS, "ara/sehir_0_giris.png") });
await sayfa.click("#basla");
await sayfa.waitForTimeout(1500);
const O = "window.SEHIR";
await sayfa.evaluate(() => { const O = window.SEHIR; O.kilit = true; });
await sayfa.screenshot({ path: path.join(IS, "ara/sehir_1_basla.png") });
const kare = async (ad, ms = 0) => { if (ms) await sayfa.waitForTimeout(ms); await sayfa.screenshot({ path: path.join(IS, `ara/sehir_${ad}.png`) }); };
// yürü
await sayfa.keyboard.down("KeyW"); await sayfa.waitForTimeout(1200); await kare("2_yuru"); await sayfa.keyboard.up("KeyW");
// nişan + ateş (AK)
await sayfa.keyboard.press("Digit3"); await sayfa.waitForTimeout(500);
await sayfa.evaluate(() => { const O = window.SEHIR; O.fare.sag = true; });
await sayfa.waitForTimeout(400);
await sayfa.evaluate(() => { const O = window.SEHIR; O.fare.sol = true; O.fare.tik = true; });
await kare("3_ates", 120);
await sayfa.waitForTimeout(500);
await sayfa.evaluate(() => { const O = window.SEHIR; O.fare.sol = false; O.fare.sag = false; });
await kare("4_ates_son", 300);
// en yakın yayaya ateş (yerinde tepki)
const r1 = await sayfa.evaluate(() => {
  const O = window.SEHIR, P = O.oyuncu;
  const y = O.yayalar.filter((y) => y.canli).sort((a, b) => a.p.distanceTo(P.p) - b.p.distanceTo(P.p))[0];
  if (!y) return "yaya yok";
  const f = { x: Math.sin(O.kamYaw), z: Math.cos(O.kamYaw) }; y.p.set(P.p.x + f.x * 5, P.p.y, P.p.z + f.z * 5); y.v.set(0, 0, 0); y.yon = O.kamYaw + Math.PI; O.kamPitch = -.05; y.dusun = () => {}; y.hareket = function(){};
  window.__y = y; return { d: y.p.distanceTo(P.p), can: y.can };
});
await sayfa.waitForTimeout(600);
await sayfa.evaluate(() => { const O = window.SEHIR, y = window.__y; const K = y.f.K; const p = K.lowerarm_l.getWorldPosition(y.p.clone()); const d = p.clone().sub(O.kam.position).normalize(); y.vurul("kol", p, d, 10, 1.2); });
await kare("5_vur_kol", 70);
await sayfa.evaluate(() => { const O = window.SEHIR, y = window.__y; const K = y.f.K; const p = K.calf_r.getWorldPosition(y.p.clone()); const d = p.clone().sub(O.kam.position).normalize(); y.vurul("bacak", p, d, 10, 1.3); });
await kare("6_vur_bacak", 70);
await sayfa.evaluate(() => { const O = window.SEHIR, y = window.__y; const K = y.f.K; const p = K.Head.getWorldPosition(y.p.clone()); const d = p.clone().sub(O.kam.position).normalize(); O.isabetUygula({ tip: "insan", kim: y, bol: "bas", p, n: d }, d, 200, O.oyuncu, 1.2); });
await kare("7_olum", 400);
await kare("8_ragdoll", 1400);
console.log("yaya", JSON.stringify(await sayfa.evaluate(() => ({ canli: window.__y.canli, bez: !!window.__y.bez }))));
// arabaya bin ve sür
const r2 = await sayfa.evaluate(() => {
  const O = window.SEHIR, P = O.oyuncu;
  const a = O.araclar.filter((a) => !a.patladi).sort((a, b) => a.p.distanceTo(P.p) - b.p.distanceTo(P.p))[0];
  const D = O.dunya, c = D.kv(3, 3), b = D.kv(4, 3); a.yerlestir(c.x + 12, c.z + 3.2, Math.PI / 2); a.park = false;
  const k = a.kapi(); P.p.set(k.x, 0, k.z); O.binIn(); return { tip: a.tip, arabada: !!O.oyuncuArac, aranma: O.aranma };
});
await sayfa.waitForTimeout(500);
await kare("9_arabada");
await sayfa.keyboard.down("KeyW"); await sayfa.waitForTimeout(2500); await kare("10_sur");
await sayfa.keyboard.down("KeyA"); await sayfa.keyboard.down("Space"); await sayfa.waitForTimeout(900); await kare("11_drift");
await sayfa.keyboard.up("Space"); await sayfa.keyboard.up("KeyA"); await sayfa.waitForTimeout(1500); await sayfa.keyboard.up("KeyW");
// aranma 3 → polis
await sayfa.evaluate(() => window.SEHIR.aranmaEkle(130, "test"));
await sayfa.waitForTimeout(7000);
await kare("12_polis");
const r3 = await sayfa.evaluate(() => { const O = window.SEHIR; return { aranma: O.aranma, polisArac: O.araclar.filter((a) => a.tip === "polis" && !a.park).length, polis: O.polisler.length, yaya: O.yayalar.length, arac: O.araclar.length, fps: 0, can: O.oyuncu.can, kmh: O.oyuncuArac ? Math.round(O.oyuncuArac.hiz() * 3.6) : null }; });
// fps
const fps = await sayfa.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(); const f = () => { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else ok(n / 2); }; requestAnimationFrame(f); }));
const prof = await sayfa.evaluate(() => { const O = window.SEHIR, t = {}; const sar = (obj, ad, key) => { const f = obj[ad].bind(obj); obj[ad] = (...a) => { const s = performance.now(); const r = f(...a); t[key || ad] = (t[key || ad] || 0) + performance.now() - s; return r; }; };
  for (const k of ["oyuncuGuncelle", "ates", "_aranmaGuncelle", "_polisYonet", "_yonet", "kamGuncelle", "hudGuncelle"]) sar(O, k); sar(O.efekt, "guncelle", "efekt"); sar(O.r, "render", "render");
  const s0 = performance.now(); for (let i = 0; i < 20; i++) O.kare(); t.toplam = performance.now() - s0; t.n = { arac: O.araclar.length, yaya: O.yayalar.length, polis: O.polisler.length, cagri: O.r.info.render.calls, ucgen: O.r.info.render.triangles };
  for (const a of O.araclar) { const s = performance.now(); a.guncelle(1/60); t.arac1 = (t.arac1 || 0) + performance.now() - s; }
  for (const y of O.yayalar) { const s = performance.now(); y.dusun(1/60); y.guncelle(1/60, 10); t.yaya1 = (t.yaya1 || 0) + performance.now() - s; }
  return t; });
console.log("prof", JSON.stringify(prof));
console.log(JSON.stringify({ r1, r2, r3, fps }));
console.log(log.slice(0, 25).join("\n") || "hata yok");
await tarayici.close();

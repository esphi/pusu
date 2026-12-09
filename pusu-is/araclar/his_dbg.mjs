import path from "path";
import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1280, yukseklik: 720 });
await sayfa.goto("http://pusu.yerel/?hepsi=1");
await sayfa.waitForFunction(() => document.querySelector("#antr"), null, { timeout: 90000 });
await sayfa.waitForTimeout(2500);
if (await sayfa.locator(".perde.p-ilk").count()) { await sayfa.fill("#ilAd", "Deneme"); await sayfa.click(".p-ilk button[type=submit]"); await sayfa.waitForTimeout(1200); }
await sayfa.click("#antr"); await sayfa.waitForTimeout(1000);
{ const d = sayfa.getByText("Nişan talimi"); if (await d.count()) await d.first().click(); }
await sayfa.waitForFunction(() => window.PUSU.S.hsK, null, { timeout: 120000 });
await sayfa.waitForTimeout(3000);
console.log(await sayfa.evaluate(() => { const A = window.PUSU.S, g = A.g, k = window.PUSU.sh.k.position; const x = g.x - Math.sin(g.yaw) * 4, z = g.z - Math.cos(g.yaw) * 4; const o = { g: [g.x, g.y, g.z, g.yaw], k: [k.x, k.y, k.z], tr0: window.PUSU_HIS.tr }; window.PUSU.AL.patla({ no: -99, tur: "el", x, y: g.y + .1, z }); o.tr1 = window.PUSU_HIS.tr; o.sars = A.sars; return JSON.stringify(o); }));
console.log(await sayfa.evaluate(() => new Promise(r => { const H = window.PUSU_HIS, o = []; H.ekle(1); let n = 0, t0 = performance.now(); const f = () => { o.push([Math.round(performance.now() - t0), +H.tr.toFixed(3)]); if (++n < 20) requestAnimationFrame(f); else r(JSON.stringify(o)); }; requestAnimationFrame(f); })));
await tarayici.close();

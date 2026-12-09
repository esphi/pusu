// Hissiyat 2 testi: önde sis → içinden ateş → tünel görüntüsü; ara/his2_*.png
import path from "path";
import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1280, yukseklik: 720 });
const log = [];
sayfa.on("pageerror", (e) => !e.message.includes("pointer lock") && log.push("pageerror " + e.message));
sayfa.on("console", (m) => (m.type() === "error" || m.type() === "warning") && !m.text().includes("404") && log.push(m.type() + " " + m.text().slice(0, 300)));
await sayfa.goto("http://pusu.yerel/?hepsi=1");
await sayfa.waitForFunction(() => document.querySelector("#antr"), null, { timeout: 90000 });
await sayfa.waitForTimeout(2500);
if (await sayfa.locator(".perde.p-ilk").count()) { await sayfa.fill("#ilAd", "Deneme"); await sayfa.click(".p-ilk button[type=submit]"); await sayfa.waitForTimeout(1200); }
await sayfa.click("#antr"); await sayfa.waitForTimeout(1000);
{ const d = sayfa.getByText("Nişan talimi"); if (await d.count()) await d.first().click(); }
await sayfa.waitForFunction(() => window.PUSU.S.hsK, null, { timeout: 120000 });
await sayfa.waitForTimeout(3000);
await sayfa.evaluate(() => {
  const P = window.PUSU, A = P.S, g = A.g;
  // en açık yöne dön
  let enI = 0, enU = 0; for (let k = 0; k < 64; k++) { const a = k / 64 * 6.283; const h = P.sh.dunya.isin(g.x, g.y + 1.5, g.z, -Math.sin(a), 0, -Math.cos(a), 60); const u = h ? h.t : 60; if (u > enU) { enU = u; enI = a; } }
  g.yaw = enI; g.pitch = 0; A.kilit = 1;
  P.AL.sis({ no: -50, x: g.x - Math.sin(enI) * 7, y: g.y, z: g.z - Math.cos(enI) * 7, s: 18 });
});
await sayfa.waitForTimeout(4000);
await sayfa.screenshot({ path: path.join(IS, "ara/his2_0_sis.png") });
await sayfa.evaluate(() => { const A = window.PUSU.S; A.fare = 1; A.tik = 1; });
await sayfa.waitForTimeout(450);
await sayfa.evaluate(() => { const A = window.PUSU.S; A.fare = 0; A.tik = 0; });
await sayfa.screenshot({ path: path.join(IS, "ara/his2_1_tunel.png") });
const r = await sayfa.evaluate(() => { const H = window.PUSU_HIS; return { sis: H.sisler?.length, dA: !!H.sisler?.[0]?.m.material.uniforms.dA, w: H.sisler?.[0]?.m.material.uniforms.dA?.value.map(v => +v.w.toFixed(2)), r: H.sisler?.[0]?.r }; });
await sayfa.waitForTimeout(2500);
await sayfa.screenshot({ path: path.join(IS, "ara/his2_2_kapandi.png") });
// malzeme isabetleri: oyuncu çevresindeki yüzeylere doğrudan
const m = await sayfa.evaluate(() => { const P = window.PUSU, g = P.S.g, o = []; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, h = P.sh.dunya.isin(g.x, g.y + 1, g.z, -Math.sin(a), 0, -Math.cos(a), 40); if (h) { const p = new P.THREE.Vector3(g.x - Math.sin(a) * h.t, g.y + 1, g.z - Math.cos(a) * h.t); window.PUSU_HIS.carp(P.ef, p, new P.THREE.Vector3(h.nx, h.ny, h.nz)); o.push(P.ef.malzeme(p)); } } return o; });
console.log(JSON.stringify(r), JSON.stringify(m));
console.log(log.join("\n") || "hata yok");
await tarayici.close();

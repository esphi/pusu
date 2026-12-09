// Bölgesel vuruş tepkisi testi: botlu oda, alış süresinde takım arkadaşı botun önüne geç, her bölgeye vuruş tetikle,
// kemik sapmalarını ölç + ekran görüntüleri ara/vur_<bolge>_<n>.png.  Kullanım: node vur_test.mjs [harita]
import path from "path";
import fs from "fs";
import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const harita = process.argv[2] || "aktuel";
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1280, yukseklik: 720 });
const hatalar = [];
sayfa.on("pageerror", (e) => !e.message.includes("pointer lock") && hatalar.push(e.message.slice(0, 300)));
sayfa.on("console", (m) => (m.type() === "error" || m.text().includes("PUSU_VUR")) && hatalar.push("console " + m.text().slice(0, 300)));
await sayfa.goto("http://pusu.yerel/?hepsi=1");
await sayfa.waitForFunction(() => document.querySelector("#kur"), null, { timeout: 90000 });
await sayfa.waitForTimeout(2000);
if (await sayfa.locator(".perde.p-ilk").count()) { await sayfa.fill("#ilAd", "Deneme"); await sayfa.click(".p-ilk button[type=submit]"); await sayfa.waitForTimeout(1200); }
const kart = await sayfa.evaluate(() => !!document.querySelector("#sehirB"));
await sayfa.screenshot({ path: path.join(IS, "ara/vur_menu.png") });
await sayfa.click("#kur");
await sayfa.waitForFunction(() => window.PUSU?.S?.lobi, null, { timeout: 60000 });
for (let q = 0; q < 2; q++) { await sayfa.evaluate((h) => window.PUSU.ws.send(JSON.stringify({ t: "ayar", harita: h, mod: "bomba", bot: 1, boyut: 5, zorluk: 1 })), harita); await sayfa.waitForTimeout(800); }
await sayfa.evaluate(() => window.PUSU.ws.send(JSON.stringify({ t: "basla" })));
await sayfa.waitForFunction(() => window.PUSU?.hazir, null, { timeout: 120000 });
await sayfa.waitForFunction(() => [...window.PUSU.S.o.values()].some((p) => p.f?.canli && p.id !== window.PUSU.S.id), null, { timeout: 60000 });
await sayfa.waitForTimeout(800);
await sayfa.keyboard.press("Escape"); await sayfa.waitForTimeout(200);
await sayfa.evaluate(() => { for (const e of document.querySelectorAll("#alis")) e.hidden = true; });
const sonuc = { kart };
const kirp = () => sayfa.evaluate(() => { const A = window.PUSU.S, p = A.o.get(window.__hedef), k = window.PUSU.sh.k; const v = p.f.f.K.spine_01.getWorldPosition(p.f.g.position.clone()).project(k); const x = (v.x * .5 + .5) * innerWidth, y = (-v.y * .5 + .5) * innerHeight; return { x: Math.max(0, Math.min(innerWidth - 420, x - 210)), y: Math.max(0, Math.min(innerHeight - 560, y - 300)), width: 420, height: 560 }; });
const bolgeler = [["bas", "Head"], ["govde", "spine_03"], ["karin", "spine_01"], ["kol", "lowerarm_r"], ["kol", "upperarm_l"], ["bacak", "calf_l"], ["bacak", "thigh_r"]];
for (const [bol, kemik] of bolgeler) {
  // her seferinde en yakın canlı botu bul, önüne geç
  const r = await sayfa.evaluate(([bol, kemik]) => {
    const A = window.PUSU.S, ps = [...A.o.values()].filter((p) => p.f?.canli && p.id !== A.id && p.d);
    ps.sort((a, b) => Math.hypot(a.d.x - A.g.x, a.d.z - A.g.z) - Math.hypot(b.d.x - A.g.x, b.d.z - A.g.z));
    const p = ps[0]; if (!p) return { yok: 1 };
    const f = p.f, V = f.g.position.constructor;
    const yaw = p.d.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    // botun önünde 2.4 m, ona bak (yan açı: 35°)
    const dx = p.d.x - A.g.x, dz = p.d.z - A.g.z;
    A.g.yaw = Math.atan2(-dx, -dz); A.g.pitch = -.05;
    window.__hedef = p.id;
    const b = f.f.K[kemik], P = b.getWorldPosition(new V());
    const cam = window.PUSU.sh.k.position.clone(), d = P.clone().sub(cam).normalize();
    const Q0 = {}; for (const k of ["Head", "spine_03", "spine_01", "clavicle_r", "clavicle_l", "thigh_l", "calf_l", "thigh_r", "calf_r", "pelvis"]) Q0[k] = f.f.K[k].getWorldQuaternion(f.g.quaternion.clone());
    window.__Q0 = Q0; window.__vur = () => f.sarsil(bol, d.x, d.z, 1.3, { p: P, d });
    return { id: p.id, ad: p.ad, P: [P.x, P.y, P.z].map((x) => +x.toFixed(2)) };
  }, [bol, kemik]);
  if (r.yok) { sonuc[bol + "_" + kemik] = "bot yok"; continue; }
  await sayfa.waitForTimeout(250);
  const clip = await kirp();
  await sayfa.screenshot({ clip, path: path.join(IS, `ara/vur_${bol}_${kemik}_0.png`) });
  await sayfa.evaluate(() => window.__vur());
  const olc = [];
  for (const [n, bekle] of [[1, 40], [2, 60], [3, 90], [4, 350]]) {
    await sayfa.waitForTimeout(bekle);
    if (n <= 3) await sayfa.screenshot({ clip, path: path.join(IS, `ara/vur_${bol}_${kemik}_${n}.png`) });
    olc.push(await sayfa.evaluate(() => {
      const A = window.PUSU.S, p = A.o.get(window.__hedef), f = p.f, o = {};
      for (const k in window.__Q0) { const q = f.f.K[k].getWorldQuaternion(f.g.quaternion.clone()); o[k] = +(2 * Math.acos(Math.min(1, Math.abs(q.dot(window.__Q0[k])))) * 57.3).toFixed(1); }
      o.sil = f._vr ? +(f._vr.sr.length() * 57.3).toFixed(1) : null; o.sol = f._vr ? +f._vr.lp.length().toFixed(3) : null; o.kok = f._vr ? +f._vr.kp.length().toFixed(3) : null;
      return o;
    }));
  }
  sonuc[bol + "_" + kemik] = { ...r, olc };
  await sayfa.waitForTimeout(150);
}
console.log(JSON.stringify(sonuc, null, 0).replace(/\{"Head"/g, '\n  {"Head"'));
console.log(hatalar.join("\n") || "hata yok");
await tarayici.close();

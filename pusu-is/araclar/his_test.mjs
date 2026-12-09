// Hissiyat testi: antrenmanda atış + HE/flaş/misket işleyicileri, travma/ses grafiği kontrolü, ekran görüntüleri ara/his_*.png
import path from "path";
import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1280, yukseklik: 720 });
const log = [];
sayfa.on("pageerror", (e) => !e.message.includes("pointer lock") && log.push("pageerror " + e.message));
sayfa.on("console", (m) => m.type() === "error" && log.push("console " + m.text().slice(0, 200)));
await sayfa.goto("http://pusu.yerel/?hepsi=1");
await sayfa.waitForFunction(() => document.querySelector("#antr"), null, { timeout: 90000 });
await sayfa.waitForTimeout(2500);
if (await sayfa.locator(".perde.p-ilk").count()) { await sayfa.fill("#ilAd", "Deneme"); await sayfa.click(".p-ilk button[type=submit]"); await sayfa.waitForTimeout(1200); }
await sayfa.click("#antr"); await sayfa.waitForTimeout(1000);
{ const d = sayfa.getByText("Nişan talimi"); if (await d.count()) await d.first().click(); }
await sayfa.waitForFunction(() => window.PUSU?.S?.ben?.canli, null, { timeout: 90000 });
await sayfa.waitForFunction(() => window.PUSU.S.hsK, null, { timeout: 120000 });
await sayfa.waitForTimeout(3000);
await sayfa.evaluate(() => { window.PUSU.S.kilit = 1; });
const r = {};
r.ses = await sayfa.evaluate(() => ({ his: !!window.PUSU_HIS, ses: !!window.PUSU_HIS?.ses, komp: !!window.PUSU_HIS?.ses?.komp }));
// atış: fare basılı 3 atım
const once = await sayfa.evaluate(() => window.PUSU.sh.k.rotation.x);
await sayfa.mouse.move(640, 360);
await sayfa.evaluate(() => { const A = window.PUSU.S; A.fare = 1; A.tik = 1; });
await sayfa.waitForTimeout(90);
r.atesAn = await sayfa.evaluate(() => ({ hsK: window.PUSU.S.hsK }));
await sayfa.screenshot({ path: path.join(IS, "ara/his_0_ates.png") });
await sayfa.waitForTimeout(300);
await sayfa.evaluate(() => { const A = window.PUSU.S; A.fare = 0; A.tik = 0; });
await sayfa.screenshot({ path: path.join(IS, "ara/his_1_ates.png") });
r.ates = await sayfa.evaluate(() => ({ sil: window.PUSU.S.ben.silah, hsK: window.PUSU.S.hsK, mermi: window.PUSU.S.ben.env[window.PUSU.S.ben.silah]?.s }));
// HE 4 m önde
const patlat = (tur, d) => sayfa.evaluate(([tur, d]) => { const A = window.PUSU.S, g = A.g; window.PUSU.AL.patla({ no: -99, tur, x: g.x - Math.sin(g.yaw) * d, y: g.y + .1, z: g.z - Math.cos(g.yaw) * d }); }, [tur, d]);
await sayfa.evaluate(() => { const g = window.PUSU.S.g; g.yaw += Math.PI; });
await sayfa.waitForTimeout(400);
await patlat("el", 3);
await sayfa.screenshot({ path: path.join(IS, "ara/his_2_he.png") });
await sayfa.waitForTimeout(250);
await sayfa.screenshot({ path: path.join(IS, "ara/his_3_he.png") });
r.he = await sayfa.evaluate(() => ({ hsK: window.PUSU.S.hsK, sars: window.PUSU.S.sars }));
await sayfa.waitForTimeout(2500);
await patlat("flas", 6); await patlat("misket", 5); await sayfa.evaluate(() => window.PUSU.AL.kor({ s: 2.5 }));
await sayfa.waitForTimeout(400);
await sayfa.evaluate(() => window.PUSU.AL.buyukpatla({ x: window.PUSU.S.g.x + 10, y: window.PUSU.S.g.y, z: window.PUSU.S.g.z }));
await sayfa.waitForTimeout(1500);
await sayfa.screenshot({ path: path.join(IS, "ara/his_4_son.png") });
console.log(JSON.stringify(r, null, 1));
console.log(log.join("\n") || "hata yok");
await tarayici.close();

// Satın alma menüsü önizleme testi: antrenman → B → verilen silahların üstüne gel/tıkla → ara/alis_<ad>.png, 404 ve hata listesi
import path from "path"; import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1600, yukseklik: 900 });
const log = []; sayfa.on("pageerror", (e) => log.push("pageerror " + e.message)); sayfa.on("console", (m) => m.type() === "error" && log.push("konsol " + m.text().slice(0, 160)));
sayfa.on("response", (r) => r.status() >= 400 && log.push(r.status() + " " + r.url()));
const TAKIM = process.env.TAKIM || "m"; // m = CT (Five-SeveN, Canik CT tabancası)
await sayfa.goto("http://pusu.yerel/?hepsi=1");
await sayfa.waitForFunction(() => document.querySelector("#kur"), null, { timeout: 90000 }); await sayfa.waitForTimeout(2000);
if (await sayfa.locator(".perde.p-ilk").count()) { await sayfa.fill("#ilAd", "Kartal"); await sayfa.click(".p-ilk button[type=submit]"); await sayfa.waitForTimeout(1200); }
if (process.env.KAP) await sayfa.evaluate((k) => Object.assign(window.PUSU.kap, JSON.parse(k)), process.env.KAP);
await sayfa.click("#kur"); await sayfa.waitForFunction(() => window.PUSU?.S?.lobi, null, { timeout: 60000 });
for (let q = 0; q < 2; q++) { await sayfa.evaluate(() => window.PUSU.ws.send(JSON.stringify({ t: "ayar", mod: "bomba", bot: 1, boyut: 2, zorluk: 0 }))); await sayfa.waitForTimeout(600); }
await sayfa.evaluate((t) => window.PUSU.ws.send(JSON.stringify({ t: "takim", v: t })), TAKIM); await sayfa.waitForTimeout(800);
await sayfa.evaluate(() => window.PUSU.ws.send(JSON.stringify({ t: "basla" })));
await sayfa.waitForFunction(() => window.PUSU?.hazir, null, { timeout: 120000 }); await sayfa.waitForTimeout(4000);
await sayfa.evaluate(() => { window.PUSU.S.kilit = 1; document.querySelector(".perde")?.remove(); }); await sayfa.keyboard.press("KeyB"); await sayfa.waitForTimeout(1500);
console.log("görünen:", await sayfa.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.children.length < 3 && /Five-SeveN|Canik/.test(e.textContent) && e.offsetParent).slice(0, 5).map((e) => e.tagName + "." + e.className + " < " + e.parentElement?.className + " < " + e.parentElement?.parentElement?.id).join(" | ")));
console.log("alis:", await sayfa.evaluate(() => { const a = document.querySelector("#alis"); return a ? "hidden=" + a.hidden + " düğme=" + a.querySelectorAll("button").length + " " + a.innerText.slice(0, 200).replace(/\n/g, " / ") : "yok"; }), "kilit", await sayfa.evaluate(() => window.PUSU.S.kilit));
await sayfa.waitForFunction(() => !document.querySelector("#alis").hidden, null, { timeout: 15000 }).catch(() => log.push("menü açılmadı"));
const adlar = process.argv.slice(2).length ? process.argv.slice(2) : ["Five-SeveN", "Canik TP9 Gen2", "Glock-18"];
for (const ad of adlar) {
  const b2 = sayfa.locator("#alis button.ai", { hasText: ad }).first();
  if (process.env.AL) {
    if (await sayfa.evaluate(() => document.querySelector("#alis").hidden)) { await sayfa.keyboard.press("KeyB"); await sayfa.waitForTimeout(900); }
    await b2.click({ timeout: 4000 }).catch(() => log.push("yok " + ad)); await sayfa.waitForTimeout(400);
    await sayfa.evaluate(() => { const a = document.querySelector("#alis"); if (!a.hidden) a.querySelector("button[aria-label], .kapat, header button:last-child")?.click(); });
    await sayfa.waitForTimeout(200); if (!(await sayfa.evaluate(() => document.querySelector("#alis").hidden))) await sayfa.keyboard.press("KeyB");
    for (const t of [1, 3, 6, 10]) { await sayfa.waitForTimeout(t === 1 ? 1000 : t === 3 ? 2000 : t === 6 ? 3000 : 4000); await sayfa.screenshot({ path: path.join(IS, "ara", `alis_el_${ad.replace(/\W+/g, "_")}_${t}s.png`) }); }
    console.log("elde:", await sayfa.evaluate(() => window.PUSU.S.ben.silah));
  } else { await b2.hover({ timeout: 4000 }).catch(() => log.push("yok " + ad)); await sayfa.waitForTimeout(3500); }
  await sayfa.screenshot({ path: path.join(IS, "ara", `alis_${ad.replace(/\W+/g, "_")}.png`) });
  console.log(ad, await sayfa.evaluate(() => { return [...document.querySelectorAll("#alis canvas, #alis img")].filter((e) => e.offsetParent).map((e) => e.tagName + " " + (e.src || "") + " " + e.width + "x" + e.height + " " + (e.className || "")).join(" | ") || "-"; }));
}
console.log(log.join("\n") || "hata yok"); await tarayici.close();

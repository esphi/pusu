// 1vN: oda kur → lobide "Tek başına" seç → maç başlat → takım sayıları. ara/bv_oyna.png, ara/bv_lobi.png
import path from "path"; import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1440, yukseklik: 810 });
const log = []; sayfa.on("pageerror", (e) => log.push("pageerror " + e.message));
await sayfa.goto("http://pusu.yerel/?hepsi=1");
await sayfa.waitForFunction(() => document.querySelector("#kur"), null, { timeout: 90000 }); await sayfa.waitForTimeout(2000);
if (await sayfa.locator(".perde.p-ilk").count()) { await sayfa.fill("#ilAd", "Kartal"); await sayfa.click(".p-ilk button[type=submit]"); await sayfa.waitForTimeout(1200); }
await sayfa.getByText("Turu geç", { exact: true }).click({ timeout: 2000 }).catch(() => {});
await sayfa.locator("#menu .ub nav button", { hasText: "Oyna" }).first().click(); await sayfa.waitForTimeout(1200);
await sayfa.locator('[data-s="karsi"][data-v="3"]').click(); await sayfa.waitForTimeout(500);
await sayfa.locator(".oyS").evaluate((e) => (e.scrollTop = 0)); await sayfa.screenshot({ path: path.join(IS, "ara", "bv_oyna.png") });
await sayfa.click("#kurB"); await sayfa.waitForFunction(() => window.PUSU?.S?.lobi, null, { timeout: 60000 }); await sayfa.waitForTimeout(1500);
console.log("lobi karsi:", await sayfa.evaluate(() => JSON.stringify(window.PUSU.S.lobi?.ayar?.karsi ?? window.PUSU.S.lobi?.karsi)));
await sayfa.waitForTimeout(1500); await sayfa.screenshot({ path: path.join(IS, "ara", "bv_lobi.png") });
const N = +(process.env.N || 3);
await sayfa.evaluate((n) => { window.PUSU.ws.send(JSON.stringify({ t: "ayar", karsi: n, mod: "bomba", bot: 1 })); window.PUSU.ws.send(JSON.stringify({ t: "takim", v: "m" })); }, N); await sayfa.waitForTimeout(900);
await sayfa.evaluate(() => window.PUSU.ws.send(JSON.stringify({ t: "basla" })));
await sayfa.waitForFunction(() => window.PUSU?.hazir && !document.querySelector("#hud").hidden, null, { timeout: 150000 }); await sayfa.waitForTimeout(2500);
console.log(`1v${N} maç:`, await sayfa.evaluate(() => { const t = { k: 0, m: 0 }; for (const o of window.PUSU.S.o.values()) t[o.takim]++; return JSON.stringify(t) + " ben=" + window.PUSU.S.ben?.takim; }));
console.log(log.join("\n") || "hata yok"); await tarayici.close();

// Menü kaydırma kararlılığı: Kasalar/Envanter/Silahlar'da kaydırmadan önce-sonra üst çubuk + sekme konumu aynı mı, main kaç kez yeniden çiziliyor → ara/ky_*.png
import path from "path"; import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1440, yukseklik: 810 });
const log = []; sayfa.on("pageerror", (e) => log.push("pageerror " + e.message));
await sayfa.addInitScript(() => { localStorage.setItem("pusu_rehber", "bitti"); });
await sayfa.goto("http://pusu.yerel/");
await sayfa.waitForSelector('#giris [data-is="misafir"]'); await sayfa.click('#giris [data-is="misafir"]'); await sayfa.waitForTimeout(800);
if (await sayfa.locator('#giris .g-misafir input[name=ad]').count()) { await sayfa.fill('#giris .g-misafir input[name=ad]', "Kartal"); await sayfa.click('#giris .g-misafir button[type=submit]'); }
await sayfa.waitForFunction(() => !document.querySelector("#giris") && document.querySelector("#oynaB"), null, { timeout: 90000 }); await sayfa.waitForTimeout(2000);
await sayfa.getByText("Turu geç", { exact: true }).click({ timeout: 3000 }).catch(() => {}); await sayfa.waitForTimeout(600);
const durum = () => sayfa.evaluate(() => { const r = (s) => { const e = document.querySelector(s); if (!e || !e.offsetParent) return "-"; const b = e.getBoundingClientRect(); return Math.round(b.top); }; return `ub=${r("#menu .ub")} sekme=${r("#envanter .ev>header")} kmN=${r("#envanter .kmN")}`; });
const sayac = () => sayfa.evaluate(() => new Promise((ok) => { let n = 0; const env = document.querySelector("#envanter"); const m = new MutationObserver((L) => { for (const x of L) for (const a of x.addedNodes) if (a.tagName === "MAIN") n++; }); m.observe(env, { subtree: true, childList: true }); setTimeout(() => { m.disconnect(); ok(n); }, 3000); }));
const sekme = async (ad, ust = true) => { if (ust) await sayfa.locator("#menu .ub nav button", { hasText: ad }).first().click(); else await sayfa.locator("#envanter .ev>header nav button", { hasText: ad }).first().click(); await sayfa.waitForTimeout(900); };
for (const [ad, ust] of [["Kasalar", true], ["Envanter", true], ["Silahlar", false], ["Depom", false]]) {
  await sekme(ad, ust); const once = await durum(); await sayfa.screenshot({ path: path.join(IS, "ara", `ky_${ad}_1.png`) });
  await sayfa.mouse.move(700, 600); for (let i = 0; i < 6; i++) { await sayfa.mouse.wheel(0, 250); await sayfa.waitForTimeout(60); }
  await sayfa.waitForTimeout(700); const sonra = await durum(); await sayfa.screenshot({ path: path.join(IS, "ara", `ky_${ad}_2.png`) });
  console.log(ad.padEnd(9), "önce", once, "| sonra", sonra, once === sonra ? "SABİT" : "KAYDI", "| main yeniden çizim/3sn:", await sayac());
}
console.log(log.join("\n") || "hata yok"); await tarayici.close();

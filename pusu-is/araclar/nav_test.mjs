import path from "path"; import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1600, yukseklik: 900 });
const log = []; sayfa.on("pageerror", (e) => log.push("pageerror " + e.message));
await sayfa.addInitScript(() => { localStorage.setItem("pusu_rehber", "bitti"); });
await sayfa.goto("http://pusu.yerel/");
await sayfa.waitForSelector('#giris [data-is="misafir"]'); await sayfa.click('#giris [data-is="misafir"]'); await sayfa.waitForTimeout(800);
if (await sayfa.locator('#giris .g-misafir input[name=ad]').count()) { await sayfa.fill('#giris .g-misafir input[name=ad]', "Kartal"); await sayfa.click('#giris .g-misafir button[type=submit]'); }
await sayfa.waitForFunction(() => !document.querySelector("#giris") && document.querySelector("#oynaB"), null, { timeout: 90000 }); await sayfa.waitForTimeout(2000); await sayfa.getByText("Turu geç", { exact: true }).click({ timeout: 3000 }).catch(() => {}); await sayfa.waitForTimeout(800);
const durum = () => sayfa.evaluate(() => { const p = [...document.querySelectorAll(".perde")].filter((e) => !e.hidden && getComputedStyle(e).display != "none").map((e) => e.id || e.className).join(","); return `sayfa=${document.querySelector("#menu").className.match(/p-\w+/)?.[0]} perde=[${p}] on=${document.querySelector(".ub nav .tm-on")?.textContent.trim() || "-"} bant=${document.querySelector(".tm-bant h1")?.textContent || "-"}`; });
for (const ad of ["Envanter", "Görevler", "Kasalar", "Envanter", "Ayarlar", "Ana Sayfa", "Oyna", "İstatistik", "Oyna"]) {
  await sayfa.locator("#menu .ub nav button", { hasText: ad }).first().click(); await sayfa.waitForTimeout(1200); console.log(ad.padEnd(10), await durum());
}
await sayfa.keyboard.press("Escape"); await sayfa.waitForTimeout(800); console.log("Esc       ", await durum());
console.log(log.join("\n") || "hata yok"); await tarayici.close();

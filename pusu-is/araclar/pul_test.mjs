// Üst çubuk pul canlı mı: Kasalar açıkken depodan kasa al → menüye dokunmadan .ubP güncelleniyor mu
import path from "path"; import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1440, yukseklik: 810 });
const log = []; sayfa.on("pageerror", (e) => log.push("pageerror " + e.message));
await sayfa.addInitScript(() => { localStorage.setItem("pusu_rehber", "bitti"); });
await sayfa.goto("http://pusu.yerel/");
await sayfa.waitForSelector('#giris [data-is="misafir"]'); await sayfa.click('#giris [data-is="misafir"]'); await sayfa.waitForTimeout(800);
if (await sayfa.locator('#giris .g-misafir input[name=ad]').count()) { await sayfa.fill('#giris .g-misafir input[name=ad]', "Kartal"); await sayfa.click('#giris .g-misafir button[type=submit]'); }
await sayfa.waitForFunction(() => !document.querySelector("#giris") && document.querySelector("#oynaB"), null, { timeout: 90000 }); await sayfa.waitForTimeout(2000);
await sayfa.getByText("Turu geç", { exact: true }).click({ timeout: 3000 }).catch(() => {});
await sayfa.locator("#menu .ub nav button", { hasText: "Kasalar" }).first().click(); await sayfa.waitForTimeout(1500);
const oku = () => sayfa.evaluate(() => document.querySelector("#menu .ubP b")?.textContent + " / depo " + window.PUSU.DEPO.depo().pul);
console.log("önce :", await oku());
console.log("kasa alındı:", await sayfa.evaluate(() => window.PUSU.DEPO.al("kagit")));
await sayfa.waitForTimeout(150); console.log("150ms:", await oku());
await sayfa.waitForTimeout(1200); console.log("1.3sn:", await oku());
await sayfa.evaluate(() => window.PUSU.DEPO.al("efsun")); await sayfa.waitForTimeout(1300); console.log("2. kasa:", await oku());
console.log(log.join("\n") || "hata yok"); await tarayici.close();

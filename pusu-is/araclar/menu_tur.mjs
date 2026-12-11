// Menü tasarım turu: misafir → her üst sekme + envanter alt sekmeleri → ara/mt_<ad>.png (+ DOM özeti ara/mt_dom.txt)
import path from "path"; import fs from "fs";
import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: +(process.env.G || 1672), yukseklik: +(process.env.Y || 941) });
const log = []; sayfa.on("pageerror", (e) => log.push("pageerror " + e.message));
await sayfa.addInitScript(() => { try { localStorage.setItem("pusu_rehber", "bitti"); localStorage.setItem("pusu.ayar.ad", JSON.stringify("Kartal")); } catch {} });
await sayfa.goto("http://pusu.yerel/");
await sayfa.waitForSelector('#giris [data-is="misafir"]', { timeout: 30000 }); await sayfa.click('#giris [data-is="misafir"]');
await sayfa.waitForTimeout(800);
if (await sayfa.locator('#giris .g-misafir input[name=ad]').count()) { await sayfa.fill('#giris .g-misafir input[name=ad]', "Kartal"); await sayfa.click('#giris .g-misafir button[type=submit]'); }
await sayfa.waitForFunction(() => !document.querySelector("#giris") && document.querySelector("#oynaB"), null, { timeout: 90000 });
await sayfa.waitForTimeout(2500);
await sayfa.getByText("Turu geç", { exact: true }).click({ timeout: 2000 }).catch(() => {});
const sadece = (process.env.S || "").split(",").filter(Boolean);
const dom = [];
const ozet = () => sayfa.evaluate(() => {
  const g = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility != "hidden"; };
  const out = []; const yur = (e, d) => { if (d > 7 || !g(e)) return; const k = [...e.children]; const t = k.length ? "" : (e.textContent || "").trim().slice(0, 30);
    out.push("  ".repeat(d) + e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className == "string" && e.className ? "." + e.className.trim().split(/\s+/).join(".") : "") + (t ? " «" + t + "»" : "")); if (out.length < 400) k.slice(0, 14).forEach((c) => yur(c, d + 1)); };
  [...document.body.children].filter((e) => e.id != "k" && e.id != "hud").forEach((e) => yur(e, 0)); return out.join("\n"); });
const cek = async (ad) => { await sayfa.waitForTimeout(1600); await sayfa.screenshot({ path: path.join(IS, "ara", `mt_${ad}.png`) }); if (process.env.DOM) dom.push("=== " + ad + "\n" + (await ozet())); console.log("çekildi", ad); };
const nav = (ad) => sayfa.evaluate((ad) => { const b = [...document.querySelectorAll("#menu nav button, #menu header button")].find((b) => b.textContent.trim() == ad); if (b) b.click(); return !!b; }, ad);
const kapat = () => sayfa.evaluate(() => { const b = [...document.querySelectorAll("button")].find((b) => b.offsetParent && /^(Kapat|×)$/.test(b.textContent.trim())); if (b) b.click(); else document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
const adimlar = [
  ["ana", async () => nav("Ana Sayfa")],
  ["oyna", async () => nav("Oyna")],
  ["envanter", async () => nav("Envanter")],
  ["env_kasalar", async () => sayfa.getByText("Kasalar", { exact: false }).locator("visible=true").last().click({ timeout: 3000 }).catch(() => log.push("env kasalar yok"))],
  ["env_depom", async () => sayfa.getByText("Depom", { exact: true }).locator("visible=true").first().click({ timeout: 3000 }).catch(() => log.push("depom yok"))],
  ["env_silahlar", async () => sayfa.getByText("Silahlar", { exact: true }).locator("visible=true").first().click({ timeout: 3000 }).catch(() => log.push("silahlar yok"))],
  ["env_silah_detay", async () => sayfa.locator("#envanter .perde-ic, #envanter").locator("[class*=kart], button").filter({ hasText: "AK-47" }).first().click({ timeout: 3000 }).catch(() => log.push("ak detay yok"))],
  ["env_bicak", async () => sayfa.getByText("Bıçak", { exact: true }).locator("visible=true").first().click({ timeout: 3000 }).catch(() => log.push("bıçak yok"))],
  ["kasalar", async () => { await kapat(); await sayfa.waitForTimeout(700); await nav("Kasalar"); }],
  ["gorevler", async () => { await kapat(); await sayfa.waitForTimeout(700); await nav("Görevler"); }],
  ["istatistik", async () => { await kapat(); await sayfa.waitForTimeout(700); await nav("İstatistik"); }],
  ["ayarlar", async () => { await kapat(); await sayfa.waitForTimeout(700); await nav("Ayarlar"); }],
];
for (const [ad, f] of adimlar) { if (sadece.length && !sadece.includes(ad)) { await f(); await sayfa.waitForTimeout(600); continue; } await f(); await cek(ad); }
if (dom.length) fs.writeFileSync(path.join(IS, "ara", "mt_dom.txt"), dom.join("\n\n"));
console.log(log.join("\n") || "hata yok");
await tarayici.close();

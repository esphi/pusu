// Envanter dar mod + Birleştir/Yükseltici: Kasalar → tekerlek aşağı → yukarı → ara/dar_*.png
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
const cek = async (ad) => { await sayfa.waitForTimeout(900); await sayfa.screenshot({ path: path.join(IS, "ara", `dar_${ad}.png`) }); console.log(ad, await sayfa.evaluate(() => "dar=" + document.body.classList.contains("tm-dar"))); };
await sayfa.locator("#menu .ub nav button", { hasText: "Kasalar" }).first().click(); await cek("1_kasalar");
await sayfa.mouse.move(700, 600); await sayfa.mouse.wheel(0, 500); await cek("2_asagi");
await sayfa.mouse.wheel(0, -2000); await sayfa.waitForTimeout(300); await sayfa.mouse.wheel(0, -200); await cek("3_yukari");
await sayfa.getByText("Birleştir", { exact: true }).first().click(); await cek("4_birlestir");
await sayfa.getByText("Yükseltici", { exact: true }).first().click(); await cek("5_yukseltici");
console.log(await sayfa.evaluate(() => { const r = []; for (const k of ["kagit", "usta", "garaj"]) { try { const b = [...document.querySelectorAll(".kmN button")]; } catch {} } return document.querySelector(".brE .sl, .brE p")?.textContent || ""; }));
console.log(log.join("\n") || "hata yok"); await tarayici.close();

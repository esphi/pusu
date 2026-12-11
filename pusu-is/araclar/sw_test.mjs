// Önbellek (sw.js) testi: yalnız 127.0.0.1'de geçici statik sunucu → sayfayı 2 kez aç, 2. açılışta ağdan inen bayt/istek sayısını ölç.
import http from "http"; import fs from "fs"; import path from "path"; import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(process.env.APPDATA, "npm/node_modules/playwright"));
const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..", "..");
const TUR = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".glb": "model/gltf-binary", ".webp": "image/webp", ".png": "image/png", ".ogg": "audio/ogg", ".mp3": "audio/mpeg", ".woff2": "font/woff2" };
let agBayt = 0, agIstek = 0;
const sv = http.createServer((q, s) => {
  let y = decodeURIComponent(new URL(q.url, "http://x").pathname); if (y.endsWith("/")) y += "index.html";
  const d = path.join(KOK, y);
  if (!d.startsWith(KOK) || !fs.existsSync(d) || fs.statSync(d).isDirectory()) { s.writeHead(404); return s.end("yok"); }
  const b = fs.readFileSync(d); agBayt += b.length; agIstek++;
  s.writeHead(200, { "content-type": TUR[path.extname(d).toLowerCase()] || "application/octet-stream", "cache-control": "no-store", date: new Date().toUTCString() }); s.end(b);
}).listen(0, "127.0.0.1");
await new Promise((r) => sv.on("listening", r));
const URL_ = `http://127.0.0.1:${sv.address().port}/`;
const tarayici = await chromium.launch({ channel: "chrome", headless: false, args: ["--window-position=-2400,0"] });
const bag = await tarayici.newContext({ viewport: { width: 1400, height: 800 } });
const sayfa = await bag.newPage(); const log = []; sayfa.on("pageerror", (e) => log.push(e.message));
await sayfa.addInitScript(() => { try { localStorage.setItem("pusu_rehber", "bitti"); } catch {} });
const ac = async () => {
  await sayfa.goto(URL_); await sayfa.waitForSelector('#giris [data-is="misafir"]', { timeout: 60000 }); await sayfa.click('#giris [data-is="misafir"]'); await sayfa.waitForTimeout(800);
  if (await sayfa.locator('#giris .g-misafir input[name=ad]').count()) { await sayfa.fill('#giris .g-misafir input[name=ad]', "Kartal"); await sayfa.click('#giris .g-misafir button[type=submit]'); }
  await sayfa.waitForFunction(() => !document.querySelector("#giris") && document.querySelector("#oynaB"), null, { timeout: 120000 }); await sayfa.waitForTimeout(6000);
  // silah önizlemesi: envanter → Silahlar → AK-47
  await sayfa.getByText("Turu geç", { exact: true }).click({ timeout: 1500 }).catch(() => {});
  await sayfa.evaluate(() => [...document.querySelectorAll("#menu .ub nav button")].find((b) => b.dataset.u === "env")?.click()); await sayfa.waitForTimeout(1500);
  await sayfa.evaluate(() => [...document.querySelectorAll("#envanter .ev > header nav button")].find((b) => /Silahlar/.test(b.textContent))?.click()); await sayfa.waitForTimeout(4000);
};
let t = Date.now(); await ac(); const b1 = agBayt, i1 = agIstek, s1 = Date.now() - t;
console.log("sw kayıtlı:", await sayfa.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())));
await sayfa.waitForTimeout(3000); agBayt = 0; agIstek = 0;
t = Date.now(); await ac(); const s2 = Date.now() - t;
console.log(`1. açılış: ${(b1 / 1e6).toFixed(1)} MB, ${i1} istek, ${s1} ms`);
console.log(`2. açılış: ${(agBayt / 1e6).toFixed(1)} MB, ${agIstek} istek, ${s2} ms (ağdan)`);
console.log("önbellek:", await sayfa.evaluate(async () => { const c = await caches.open("pusu-v1"); return (await c.keys()).length + " dosya"; }));
console.log(log.join("\n") || "hata yok");
await tarayici.close(); sv.close();

// Sunucu açmadan yerel dosyaları tarayıcıya verir: http://pusu.yerel/<yol> → kok/<yol>
// Kullanım (modül): const { tarayici, sayfa } = await ac(kok, { genislik, yukseklik })
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import os from "os";
// Düşük öncelik (Ömer 2026-11-27): testler sürerken kilit ekranı/klavye kasmasın. Windows'ta BELOW_NORMAL
// alt süreçlere (Chrome ve onun açtıkları) miras geçer.
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch {}
// Chrome bazı süreçlerini (GPU, tarayıcı) kendisi Normal/AboveNormal'e çekiyor → yalnız test profilinin süreçlerini düzenli düşür.
import { spawn } from "child_process";
const dusur = () => { try { spawn("powershell", ["-NoProfile", "-NonInteractive", "-Command", "Get-CimInstance Win32_Process -Filter \"Name='chrome.exe' AND CommandLine LIKE '%playwright_chromiumdev_profile%'\" | ForEach-Object { try { $p = Get-Process -Id $_.ProcessId -ErrorAction Stop; if ($p.PriorityClass -ne 'BelowNormal') { $p.PriorityClass = 'BelowNormal' } } catch {} }"], { windowsHide: true, stdio: "ignore" }).unref(); } catch {} };
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(process.env.APPDATA, "npm/node_modules/playwright"));
const TUR = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".glb": "model/gltf-binary", ".bin": "application/octet-stream", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".ogg": "audio/ogg", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
export async function ac(kok, { genislik = 1600, yukseklik = 900 } = {}) {
  const tarayici = await chromium.launch({ channel: "chrome", headless: false, args: ["--window-position=-2400,0", "--use-angle=d3d11", "--autoplay-policy=no-user-gesture-required", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"] });
  const sayfa = await tarayici.newPage({ viewport: { width: genislik, height: yukseklik }, serviceWorkers: "block" }); // sw.js sahte pusu.yerel alanında ağa çıkar → testlerde kapalı
  await sayfa.route("http://pusu.yerel/**", async (r) => {
    const u = new URL(r.request().url());
    let y = decodeURIComponent(u.pathname);
    if (y.endsWith("/")) y += "index.html";
    const d = path.join(kok, y);
    if (!d.startsWith(kok) || !fs.existsSync(d) || fs.statSync(d).isDirectory()) return r.fulfill({ status: 404, body: "yok" });
    r.fulfill({ status: 200, body: fs.readFileSync(d), contentType: TUR[path.extname(d).toLowerCase()] || "application/octet-stream" });
  });
  if (process.platform === "win32") { dusur(); setTimeout(dusur, 3000); setInterval(dusur, 10000).unref(); }
  return { tarayici, sayfa };
}

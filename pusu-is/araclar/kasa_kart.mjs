// Kasa kartları → kart/k_<kasa>.webp (oyunun kendi kasa çiziciyle).  node araclar/kasa_kart.mjs kagit efsun
import path from "path"; import fs from "fs"; import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1280, yukseklik: 720 });
const log = []; sayfa.on("pageerror", (e) => log.push(e.message));
await sayfa.goto("http://pusu.yerel/?hepsi=1");
await sayfa.waitForFunction(() => window.PUSU?.kartPisir && document.querySelector("#antr"), null, { timeout: 90000 });
await sayfa.waitForTimeout(3000);
for (const k of process.argv.slice(2)) {
  const url = await sayfa.evaluate(async (k) => { let r = window.PUSU.kartPisir.kasa(k); r = await r; return typeof r == "string" ? r : r?.toDataURL?.("image/webp", .9); }, k).catch((e) => (log.push(k + ": " + e.message), null));
  if (!url) continue;
  fs.writeFileSync(path.join(IS, "..", "kart", `k_${k}.webp`), Buffer.from(url.split(",")[1], "base64")); console.log(`k_${k}.webp`);
}
console.log(log.join("\n") || "hata yok"); await tarayici.close();

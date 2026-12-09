// ?hepsi=1 ile envanter sekmelerini çeker → ui_*.png   (node araclar/ui_bak.mjs "Bıçak" "Kasalar" ...)
import path from "path";
import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."));
const log = [];
sayfa.on("pageerror", (e) => log.push("pageerror " + e.message));
await sayfa.goto("http://pusu.yerel/?hepsi=1&kap=" + encodeURIComponent(JSON.stringify({ tur: "karambit" })));
await sayfa.waitForFunction(() => document.querySelector("#antr"), null, { timeout: 90000 });
await sayfa.waitForTimeout(2500);
if (await sayfa.locator(".perde.p-ilk").count()) { await sayfa.fill("#ilAd", "Deneme"); await sayfa.click(".p-ilk button[type=submit]"); await sayfa.waitForTimeout(1200); }
// ekip yok
await sayfa.waitForTimeout(1200);
let i = 0;
for (const adim of process.argv.slice(2)) {
  if (adim.startsWith("fare:")) { const [x, y] = adim.slice(5).split(",").map(Number); await sayfa.mouse.move(x, y); await sayfa.waitForTimeout(600); }
  else if (adim.startsWith("js:")) { console.log(await sayfa.evaluate(adim.slice(3))); continue; }
  else if (adim.startsWith("css:")) { await sayfa.click(adim.slice(4)).catch((e) => console.log("yok", adim)); await sayfa.waitForTimeout(1200); }
  else { await sayfa.getByText(adim, { exact: true }).first().click().catch(() => console.log("yok", adim)); await sayfa.waitForTimeout(1200); }
  await sayfa.screenshot({ path: path.join(IS, "ara", `ks_${i++}.png`) });
}
console.log(log.join("\n") || "hata yok");
await tarayici.close();

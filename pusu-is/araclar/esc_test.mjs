// Maçta ESC: botlu maç → ESC → ara/esc_*.png + görünen perde/panel listesi.  MOD=bomba (vars.)
import path from "path"; import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1440, yukseklik: 810 });
const log = []; sayfa.on("pageerror", (e) => log.push("pageerror " + e.message));
await sayfa.goto("http://pusu.yerel/?hepsi=1");
await sayfa.waitForFunction(() => document.querySelector("#kur"), null, { timeout: 90000 }); await sayfa.waitForTimeout(2000);
if (await sayfa.locator(".perde.p-ilk").count()) { await sayfa.fill("#ilAd", "Kartal"); await sayfa.click(".p-ilk button[type=submit]"); await sayfa.waitForTimeout(1200); }
await sayfa.click("#kur"); await sayfa.waitForFunction(() => window.PUSU?.S?.lobi, null, { timeout: 60000 });
const MOD = process.env.MOD || "bomba";
for (let q = 0; q < 2; q++) { await sayfa.evaluate((m) => window.PUSU.ws.send(JSON.stringify({ t: "ayar", mod: m, bot: 1, boyut: 2, zorluk: 0 })), MOD); await sayfa.waitForTimeout(600); }
await sayfa.evaluate(() => window.PUSU.ws.send(JSON.stringify({ t: "basla" })));
await sayfa.waitForFunction(() => window.PUSU?.hazir && !document.querySelector("#hud").hidden, null, { timeout: 150000 }); await sayfa.waitForTimeout(3000);
const gorunen = () => sayfa.evaluate(() => [...document.querySelectorAll("body > *, #hud > *")].filter((e) => !e.hidden && getComputedStyle(e).display != "none" && e.getBoundingClientRect().width > 200).map((e) => (e.id ? "#" + e.id : "") + "." + e.className).join(" "));
const cek = async (ad) => { await sayfa.waitForTimeout(900); await sayfa.screenshot({ path: path.join(IS, "ara", `esc_${ad}.png`) }); console.log(ad, await gorunen()); };
await sayfa.evaluate(() => { window.PUSU.S.kilit = 1; });
for (const a of (process.argv.slice(2).length ? process.argv.slice(2) : ["tus:Escape"])) {
  if (a.startsWith("tus:")) await sayfa.keyboard.press(a.slice(4));
  else if (a.startsWith("js:")) console.log(await sayfa.evaluate(a.slice(3)));
  else if (a.startsWith("css:")) await sayfa.click(a.slice(4), { timeout: 4000 }).catch(() => console.log("yok", a));
  else await sayfa.getByText(a, { exact: true }).first().click({ timeout: 4000 }).catch(() => console.log("yok", a));
  await cek(a.replace(/\W+/g, "_"));
}
console.log(log.join("\n") || "hata yok"); await tarayici.close();

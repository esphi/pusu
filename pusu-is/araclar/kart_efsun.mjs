// Efsun skinlerinin envanter kartları: kart/s_<silah>_<skin>.webp (oyunun kendi çiziciyle, kart_pisir.mjs gibi)
import path from "path";
import fs from "fs";
import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const KART = path.join(IS, "..", "kart");
const L = [["akm", "e_kemikejder"], ["uzun", "e_olummelegi"], ["kartal", "e_cehennem"], ["m4", "e_kraken"], ["hizli", "e_ruhfeneri"], ["mp5", "e_buzcadisi"], ["xm1014", "e_anka"], ["mac10", "e_yildizbuyu"], ["sg553", "e_ruhejder"], ["akm", "kg_akm"], ["m4", "kg_m4"], ["hizli", "kg_glock"], ["akm", "e_lavejder"], ["akm", "e_zombi"]];
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1280, yukseklik: 720 });
const log = [];
sayfa.on("pageerror", (e) => log.push("pageerror " + e.message));
await sayfa.goto("http://pusu.yerel/?hepsi=1");
await sayfa.waitForFunction(() => window.PUSU?.kartPisir && document.querySelector("#antr"), null, { timeout: 90000 });
await sayfa.waitForTimeout(6000);
for (const [k, sk] of L) {
  const url = await sayfa.evaluate(async ([k, sk]) => { for (let i = 0; i < 40 && !window.PUSU.KAP?.[sk]; i++) await new Promise((r) => setTimeout(r, 250)); return window.PUSU.kartPisir.silah(k, { [k]: sk }); }, [k, sk]);
  fs.writeFileSync(path.join(KART, `s_${k}_${sk}.webp`), Buffer.from(url.split(",")[1], "base64"));
  console.log(k, sk, "kart yazıldı");
}
console.log(log.join("\n") || "hata yok");
await tarayici.close();

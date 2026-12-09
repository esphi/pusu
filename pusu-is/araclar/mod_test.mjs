// Eğlence modları testi: node mod_test.mjs [mod...] [--sure 50] [--harita kasaba]
// Her mod için botlu oda kurar, maçı başlatır, süre boyunca oda (işçi) ve istemci durumunu kaydeder → ../ara/mod_<mod>.png/.json
import path from "path";
import fs from "fs";
import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const arg = process.argv.slice(2);
const al = (k, v) => { const i = arg.indexOf(k); return i >= 0 ? arg.splice(i, 2)[1] : v; };
const sure = +al("--sure", 50), harita = al("--harita", "kasaba"), boyut = +al("--boyut", 3);
const MODLAR = arg.length ? arg : ["kumar", "cark", "degis", "tekmermi", "avci", "vip", "zombi", "kral", "esya", "hain", "kedi", "tepe", "bayrak", "son", "ay", "patates"];
fs.mkdirSync(path.join(IS, "ara"), { recursive: true });
const ozet = {};
let hatalar = [];
const hazirla = async () => {
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 1280, yukseklik: 720 });
sayfa.on("pageerror", (e) => hatalar.push("SAYFA: " + String(e.stack || e.message).slice(0, 700)));
sayfa.on("console", (m) => { const t = m.text(); if (m.type() === "error" || /ISCI_HATA|PUSU_MOD/.test(t)) hatalar.push(m.type() + ": " + t.slice(0, 300)); });
await sayfa.route(/\/isci\.js(\?|$)/, (r) => {
  let t = fs.readFileSync(path.join(IS, "..", "isci.js"), "utf8");
  t = 'self.addEventListener("error",e=>console.error("ISCI_HATA",e.message,e.lineno,e.colno));' + t;
  t = t.replace('switch(i.t){case"ayar":', 'switch(i.t){case"mxd":{const n=performance.now()/1e3,S=this.mx||{};t.ws.send(JSON.stringify({t:"mxd",mod:this.ayar.mod,dg:this.ayar.dg,evre:this.rEvre,raund:this.raundNo,skor:this.skor,sal:this.saldiran,S:{isaret:S.isaret,esya:S.esya,bolge:S.bolge,kural:S.kural,pat:S.pat,vip:S.vip,kral:S.kral,avci:S.avci,tepe:S.tepe,bayrakL:S.bayrakL,cem:S.cem,yerde:(this.yerde||[]).length},o:[...this.o.values()].map(p=>({id:p.id,ad:p.ad,tk:p.takim,c:p.canli?1:0,can:Math.round(p.can),env:Object.keys(p.env||{}).join("+"),sil:p.silah,k:p.k,ol:p.o,h:p.hain||0,w:p.brW||0,hz:p.mxHiz||1,yc:+(p.g?.yc||1).toFixed(2),bot:p.ws?0:1,aj:p.ajan,kap:JSON.stringify(Object.values(p.env||{}).map(e=>e&&e.kap).filter(Boolean)).slice(0,80)}))}));break}case"ayar":');
  if (!t.includes('case"mxd"')) console.log("UYARI: mxd kancası yok");
  r.fulfill({ status: 200, body: t, contentType: "text/javascript" });
});
return { tarayici, sayfa };
};
for (const mod of MODLAR) {
  hatalar = [];
  const { tarayici, sayfa } = await hazirla();
  const t0 = Date.now();
  try {
    await sayfa.goto("http://pusu.yerel/?hepsi=1");
    await sayfa.waitForFunction(() => document.querySelector("#kur"), null, { timeout: 120000 });
    await sayfa.waitForTimeout(1500);
    if (await sayfa.locator(".perde.p-ilk").count()) { await sayfa.fill("#ilAd", "Deneme"); await sayfa.click(".p-ilk button[type=submit]"); await sayfa.waitForTimeout(1200); }
    await sayfa.click("#kur");
    await sayfa.waitForFunction(() => window.PUSU?.S?.lobi, null, { timeout: 60000 });
    for (let q = 0; q < 2; q++) { await sayfa.evaluate(([h, m, b]) => window.PUSU.ws.send(JSON.stringify({ t: "ayar", harita: h, mod: m, bot: 1, boyut: b, zorluk: 1, dg: [] })), [harita, mod, boyut]); await sayfa.waitForTimeout(700); }
    const lobiMod = await sayfa.evaluate(() => window.PUSU.S.lobi?.ayar?.mod);
    await sayfa.evaluate(() => window.PUSU.ws.send(JSON.stringify({ t: "basla" })));
    await sayfa.waitForFunction(() => window.PUSU?.hazir && window.PUSU.S.evre === "mac", null, { timeout: 150000 });
    await sayfa.evaluate(() => {
      const ws = window.PUSU.ws;
      const sar = (f) => function (e) { const d = typeof e.data === "string" ? e.data : ""; if (d.startsWith('{"t":"mxd"')) { window.__mxd = JSON.parse(d); return; } return f && f.call(this, e); };
      if (ws.onmessage) ws.onmessage = sar(ws.onmessage);
      if (ws.addEventListener) { const ek = ws.addEventListener.bind(ws); ws.addEventListener = (tp, f, o) => ek(tp, tp === "message" ? sar(f) : f, o); }
    });
    const kayit = [];
    const b0 = Date.now();
    let foto = 0;
    while (Date.now() - b0 < sure * 1000) {
      await sayfa.evaluate(() => window.PUSU.ws.send(JSON.stringify({ t: "mxd" })));
      await sayfa.waitForTimeout(2500);
      const r = await sayfa.evaluate(() => {
        const A = window.PUSU.S, q = (s) => document.querySelector(s);
        const vis = (s) => { const e = q(s); return !!e && getComputedStyle(e).display !== "none"; };
        return {
          s: Math.round(performance.now() / 1e3), evre: A.evre, e: A.e?.v, skor: A.skor, mod: A.mod, dg: A.dg, ben: { c: A.ben?.canli, can: A.ben?.can, sil: A.ben?.silah, env: Object.keys(A.ben?.env || {}) },
          rol: vis("#mxRol") ? q("#mxRol").innerText.replace(/\n/g, " | ") : "", is: [...document.querySelectorAll("#mxIs .mi")].filter((e) => e.style.display !== "none").map((e) => e.textContent),
          kar: vis("#mxKar"), kor: vis("#mxKor"), saat: q("#saat")?.innerText?.replace(/\n/g, " "), oda: window.__mxd,
        };
      });
      kayit.push(r);
      if (!foto && Date.now() - b0 > sure * 400) { foto = 1; await sayfa.screenshot({ path: path.join(IS, "ara", `mod_${mod}_1.png`) }); }
    }
    await sayfa.screenshot({ path: path.join(IS, "ara", `mod_${mod}_2.png`) });
    fs.writeFileSync(path.join(IS, "ara", `mod_${mod}.json`), JSON.stringify({ kayit, hatalar }, null, 1));
    const son = kayit[kayit.length - 1];
    ozet[mod] = { lobiMod, evre: son?.oda?.evre, raund: son?.oda?.raund, skor: son?.oda?.skor, rol: son?.rol, is: son?.is, hata: hatalar.length, ilkHata: hatalar.slice(0, 3), sn: Math.round((Date.now() - t0) / 1e3) };
  } catch (e) {
    ozet[mod] = { HATA: String(e).slice(0, 300), hatalar: hatalar.slice(0, 5) };
    try { await sayfa.screenshot({ path: path.join(IS, "ara", `mod_${mod}_hata.png`) }); } catch {}
  }
  console.log(mod, JSON.stringify(ozet[mod]));
  await tarayici.close().catch(() => {});
}
fs.writeFileSync(path.join(IS, "ara", "mod_ozet.json"), JSON.stringify(ozet, null, 1));

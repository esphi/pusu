// Bot davranış sayacı: node bot_izle.mjs [süre_sn] [zorluk]  → peek / bhop zıplaması / bomba atışı / leş sayıları + ara/bi_*.png
import path from "path"; import fs from "fs"; import { ac } from "./yerel_tarayici.mjs";
const IS = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const sure = +(process.argv[2] || 150), zor = +(process.argv[3] ?? 2), MOD = process.env.MOD || "bomba";
const { tarayici, sayfa } = await ac(path.join(IS, ".."), { genislik: 960, yukseklik: 540 });
const hatalar = []; sayfa.on("pageerror", (e) => hatalar.push(e.message.slice(0, 200)));
await sayfa.route(/\/isci\.js(\?|$)/, (r) => {
  let t = fs.readFileSync(path.join(IS, "..", "isci.js"), "utf8");
  const ek = (a, b) => { if (!t.includes(a)) console.log("UYARI kanca yok:", a.slice(0, 50)); t = t.replace(a, b); };
  ek('this.durum="peek",this.yol=null;return}', 'this.durum="peek",this.yol=null,globalThis.__say.peek=(globalThis.__say.peek||0)+1;return}');
  ek('(e.yorgun||0)<.3&&(r.zipla=!0)}', '(e.yorgun||0)<.3&&(r.zipla=!0,globalThis.__say.bhop=(globalThis.__say.bhop||0)+1)}');
  ek('k.firlat(s,{v:a,k:0,vy:0}),', 'k.firlat(s,{v:a,k:0,vy:0}),globalThis.__say["b_"+a]=(globalThis.__say["b_"+a]||0)+1,');
  if (process.env.TANI) {
    const S = (k) => `globalThis.__say.${k}=(globalThis.__say.${k}||0)+1`;
    ek('if(!(s.bomb[a]>0))return!1;', `if(${S("at")},!(s.bomb[a]>0))return ${S("at_yok")},!1;`);
    ek('if(o>.95||n<5)return!1;', `if(o>.95||n<5)return ${S("at_menzil")},!1;`);
    ek('k.d.isin(r.x,sa(r),r.z,-Math.sin(u)*b,Math.sin(d),-Math.cos(u)*b,4))return!1;', `k.d.isin(r.x,sa(r),r.z,-Math.sin(u)*b,Math.sin(d),-Math.cos(u)*b,4))return ${S("at_duvar")},!1;`);
    ek('s("tam");s("kit")}', 's("tam");s("kit");(globalThis.__say.al||=[]).push([i.takim,i.para,JSON.stringify(i.bomb),Object.keys(i.env).join("+")].join(" "));globalThis.__say.al.length>12&&globalThis.__say.al.shift()}');
    ek('siteBomba(a){let i=fa();', `siteBomba(a){let i=fa();${S("site")};`);
    ek('alisveris(){let a=this.o,i=this.p,', `alisveris(){${S("alis")};let a=this.o,i=this.p,`);
  }
  ek('switch(i.t){case"ayar":', 'switch(i.t){case"say":t.ws.send(JSON.stringify({t:"say",v:globalThis.__say,skor:this.skor,r:this.raundNo}));break;case"ayar":');
  r.fulfill({ status: 200, body: "globalThis.__say={};" + t, contentType: "text/javascript" });
});
await sayfa.goto("http://pusu.yerel/?hepsi=1");
await sayfa.waitForFunction(() => document.querySelector("#kur"), null, { timeout: 90000 }); await sayfa.waitForTimeout(2000);
if (await sayfa.locator(".perde.p-ilk").count()) { await sayfa.fill("#ilAd", "Deneme"); await sayfa.click(".p-ilk button[type=submit]"); await sayfa.waitForTimeout(1200); }
await sayfa.click("#kur"); await sayfa.waitForFunction(() => window.PUSU?.S?.lobi, null, { timeout: 60000 });
for (let q = 0; q < 2; q++) { await sayfa.evaluate(([m, z]) => window.PUSU.ws.send(JSON.stringify({ t: "ayar", mod: m, bot: 1, boyut: 5, zorluk: z })), [MOD, zor]); await sayfa.waitForTimeout(800); }
await sayfa.evaluate(() => window.PUSU.ws.send(JSON.stringify({ t: "takim", v: "m" }))); await sayfa.waitForTimeout(800);
await sayfa.evaluate(() => window.PUSU.ws.send(JSON.stringify({ t: "basla" })));
await sayfa.waitForFunction(() => window.PUSU?.hazir, null, { timeout: 150000 });
await sayfa.evaluate(() => { const ws = window.PUSU.ws; const sar = (f) => (e) => { const d = typeof e.data === "string" ? e.data : ""; if (d.startsWith('{"t":"say"')) { window.__say = JSON.parse(d); return; } return f && f.call(ws, e); }; if (ws.onmessage) ws.onmessage = sar(ws.onmessage); if (ws.addEventListener) { const ek = ws.addEventListener.bind(ws); ws.addEventListener = (tp, f, o) => ek(tp, tp === "message" ? sar(f) : f, o); } });
const t0 = Date.now(); let n = 0;
while (Date.now() - t0 < sure * 1000) {
  await sayfa.waitForTimeout(15000);
  await sayfa.evaluate(() => window.PUSU.ws.send(JSON.stringify({ t: "say" }))); await sayfa.waitForTimeout(400);
  console.log(Math.round((Date.now() - t0) / 1000) + "s", JSON.stringify(await sayfa.evaluate(() => window.__say)));
  if (n++ % 3 === 0) await sayfa.screenshot({ path: path.join(IS, "ara", `bi_${n}.png`) });
}
console.log(hatalar.length ? "HATALAR:\n" + [...new Set(hatalar)].join("\n") : "hata yok"); await tarayici.close();

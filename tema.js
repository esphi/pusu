// PUSU menü teması (2026-12-11, Ömer'in referans görselleri): perdeler (envanter, görevler, istatistik, ayarlar)
// üst çubuğun altında açılır, üst menü her sayfada kalır; sayfalara görselli başlık bandı eklenir.
const B = document.body;
B.classList.add("tema");
const SURUM = new URL(import.meta.url).search;
const bantlar = {
  genel: ["Envanter", "Sahip olduğun tüm eşyalar burada.", "envanter"],
  kasalar: ["Kasalar", "Eşsiz silah, skin ve kozmetiklerin kilidi burada açılır.", "kasalar"],
  depom: ["Depom", "Tüm eşyaların, skinlerin ve kozmetiklerin burada.", "depom"],
  karakter: ["Karakter", "Terörist ve CT ajanlarını seç.", "envanter"],
  grafiti: ["Grafiti", "Duvarlara bırakacağın izler.", "depom"],
  "ses lab": ["Ses Lab", "Müzik kitleri, komik sesler ve ses paketleri.", "kasalar"],
};
const gorunur = (e) => e && !e.hidden && getComputedStyle(e).display !== "none";
const acikPerde = () => [...document.querySelectorAll(".perde")].find(gorunur);
const ubBoy = () => { const u = document.querySelector("#menu .ub"); if (u) B.style.setProperty("--tmUb", u.offsetHeight + "px"); };

function bant(env) {
  const sek = env.querySelector(".ev > header nav button.on");
  const ad = (sek?.firstChild?.textContent || sek?.textContent || "").trim().toLocaleLowerCase("tr");
  const v = bantlar[ad];
  let b = env.querySelector(":scope > .tm-bant");
  if (!v) { b?.remove(); env.classList.remove("tm-bantli"); return ad; }
  if (!b) { b = document.createElement("div"); b.className = "tm-bant"; b.innerHTML = "<i></i><div><h1></h1><p></p></div>"; env.prepend(b); }
  if (b.dataset.ad !== ad) {
    b.dataset.ad = ad;
    b.querySelector("h1").textContent = v[0]; b.querySelector("p").textContent = v[1];
    b.querySelector("i").style.backgroundImage = `url("kapak/bant_${v[2]}.webp${SURUM}")`;
  }
  env.classList.add("tm-bantli");
  return ad;
}

// hangi üst sekme yanmalı
function navIsle(p) {
  const nav = document.querySelector("#menu .ub nav"); if (!nav) return;
  let hedef = "";
  if (p) {
    if (p.id === "envanter") hedef = bant(p) === "kasalar" ? "Kasalar" : "Envanter";
    else if (p.classList.contains("p-gor")) hedef = "Görevler";
    else if (p.classList.contains("p-ist")) hedef = "İstatistik";
    else if (p.classList.contains("p-ayar")) hedef = "Ayarlar";
  }
  for (const b of nav.querySelectorAll("button")) b.classList.toggle("tm-on", !!hedef && b.textContent.trim() === hedef);
  B.classList.toggle("tm-perde", !!hedef);
}

// Takılı skinlerin modellerini arka planda önceden indir (satın alınca / önizlemede beklemesin; sw.js önbelleğe alır).
// Model adı skin tablosundaki mdl alanından (PUSU.KAP[skin].mdl → model/<mdl>.glb); mdl'siz skinler shader, indirilecek bir şey yok.
let yukKap = "";
function onYukle() {
  const kap = window.PUSU?.kap, T = window.PUSU?.KAP; if (!kap || !T) return;
  const j = JSON.stringify(kap); if (j === yukKap) return; yukKap = j;
  const L = [...new Set(Object.values(kap).flatMap((k) => (typeof k === "string" && T[k]?.mdl ? [`model/${T[k].mdl}.glb`] : [])))];
  const sira = L.slice(); const git = () => { const u = sira.shift(); if (!u) return; fetch(u, { priority: "low" }).then((r) => r.ok && r.arrayBuffer()).catch(() => {}).finally(() => setTimeout(git, 150)); };
  setTimeout(git, 3000);
}

// Oyna sayfası başlığı: "— ÖZEL OYUN —" + büyük eğik başlık + alt yazı
function oynaUst() {
  const L = document.querySelector("#menu.p-oyna .oyL"); if (!L || L.querySelector(":scope > .tm-ust")) return;
  const u = document.createElement("div"); u.className = "tm-ust";
  u.innerHTML = "<small>Özel oyun</small><h1>Nasıl oynayacaksın?</h1><p>Oyun modunu ve haritayı seç, kuralları belirle, odanı oluştur.</p>";
  L.prepend(u);
}

let bekle = false;
const tara = () => { bekle = false; ubBoy(); B.classList.toggle("tm-mac", gorunur(document.querySelector("#hud"))); navIsle(acikPerde()); oynaUst(); onYukle(); };
new MutationObserver(() => { if (!bekle) { bekle = true; requestAnimationFrame(tara); } })
  .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden", "style"] });
addEventListener("resize", ubBoy);
tara();

// "Envanter" sekmesi her zaman Genel'i açsın (oyun son alt sekmeyi hatırlıyor; Kasalar ayrı sekme).
// Oyun üst çubuğu tıklama sırasında yeniden çizdiği için click düğmeye ulaşmayabiliyor → pointerdown'da niyeti al.
addEventListener("pointerdown", (e) => {
  const nb = e.target.closest?.("#menu .ub nav button"); if (!nb || nb.dataset.u !== "env") return;
  let n = 0;
  const bak = () => {
    const env = document.querySelector("#envanter");
    const ilk = env?.querySelector(".ev > header nav button"), on = env?.querySelector(".ev > header nav button.on");
    if (ilk && on && gorunur(env) && n > 2) { if (on !== ilk && on.dataset.sek === "kasa") ilk.click(); else if (on !== ilk && /kasalar/i.test(on.textContent)) ilk.click(); return; }
    if (++n < 40) setTimeout(bak, 50);
  };
  setTimeout(bak, 50);
}, true);

// perde açıkken üst menüden başka sekmeye geçilince önce perdeyi kapat (oyun kendisi kapatmıyor, perdeler üst üste biniyor)
document.addEventListener("click", (e) => {
  const nb = e.target.closest?.("#menu .ub nav button"); if (!nb) return;
  for (const p of document.querySelectorAll(".perde")) {
    if (!gorunur(p)) continue;
    const k = p.querySelector("#envKp, #kpt, .ayKp"); if (k) k.click();
  }
}, true);

// Envanter'de aşağı kaydırınca: üst menü + görselli bant kalkar, alt sekme çubuğu (logo + sekmeler + pul) en üste çıkar.
// En üste dönünce (ya da yukarı tekerlek) geri gelir. (Ömer 2026-12-11: "kasalara girince genel/depom kısmı altta kalıyor")
let dar = false;
const darYap = (v) => { if (v === dar) return; dar = v; B.classList.toggle("tm-dar", v); };
const kaydiran = (el) => { for (let x = el; x && x.id !== "envanter"; x = x.parentElement) { const o = getComputedStyle(x).overflowY; if ((o === "auto" || o === "scroll") && x.scrollHeight > x.clientHeight + 4) return x; } return null; };
document.addEventListener("scroll", (e) => { const t = e.target; if (t instanceof Element && t.closest("#envanter")) darYap(t.scrollTop > 24); }, true);
addEventListener("wheel", (e) => {
  if (!e.target.closest?.("#envanter")) return;
  if (e.deltaY > 0) darYap(true); else { const k = kaydiran(e.target); if (!k || k.scrollTop <= 0) darYap(false); }
}, { passive: true });
new MutationObserver(() => { if (dar && !gorunur(document.querySelector("#envanter"))) darYap(false); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["hidden", "class"] });

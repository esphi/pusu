// PUSU menü teması (2026-12-11, Ömer'in referans görselleri): perdeler (envanter, görevler, istatistik, ayarlar)
// üst çubuğun altında açılır, üst menü her sayfada kalır; sayfalara görselli başlık bandı eklenir.
const B = document.body;
B.classList.add("tema");
const SURUM = new URL(import.meta.url).search;
const gorunur = (e) => e && !e.hidden && getComputedStyle(e).display !== "none";
const acikPerde = () => [...document.querySelectorAll(".perde")].find(gorunur);
const ubBoy = () => { const u = document.querySelector("#menu .ub"); if (u) B.style.setProperty("--tmUb", u.offsetHeight + "px"); };

// Envanter alt sekmesi. Kasalar üst menüden açılır: o zaman envanter sekme satırı gizlenir (tek katman menü),
// Envanter'deyken de satırdaki "Kasalar" çipi gizlenir (üst menüde zaten var). (Ömer 2026-12-12: "her şey çok karışık")
function sekAd(env) {
  const nav = env.querySelector(".ev > header nav");
  const on = nav?.querySelector("button.on");
  const ad = (on?.firstChild?.textContent || on?.textContent || "").trim().toLocaleLowerCase("tr");
  for (const b of nav?.querySelectorAll("button") || []) b.classList.toggle("tm-gizle", /^kasalar/i.test((b.firstChild?.textContent || b.textContent).trim()));
  env.classList.toggle("tm-kasa", ad === "kasalar");
  return ad;
}

// hangi üst sekme yanmalı
function navIsle(p) {
  const nav = document.querySelector("#menu .ub nav"); if (!nav) return;
  let hedef = "";
  if (p) {
    if (p.id === "envanter") hedef = sekAd(p) === "kasalar" ? "Kasalar" : "Envanter";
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

// Üst çubuktaki pul canlı (Ömer 2026-12-12: "kasa açtıktan sonra çık gir yapmadan yenilenmiyor").
// Oyun .ubP'yi yalnız menüyü yeniden çizince yazıyor; depo (PUSU.DEPO.depo()) her işlemde anında değişiyor → oradan oku, akarak güncelle.
let pulGos = null, pulAkis = 0;
setInterval(() => {
  const b = document.querySelector("#menu .ubP b"), p = window.PUSU?.DEPO?.depo?.()?.pul;
  if (!b || typeof p !== "number") return;
  const ekran = +b.textContent.replace(/[^\d]/g, "") || 0;
  if (pulAkis) return;
  if (ekran === p) { pulGos = p; return; }
  const eski = pulGos ?? ekran, t0 = performance.now(), sure = 650, el = b.closest(".ubP");
  pulAkis = 1; el?.classList.add("akis-pul");
  const adim = (t) => {
    const q = Math.min(1, (t - t0) / sure), e = 1 - Math.pow(1 - q, 4), bb = document.querySelector("#menu .ubP b");
    if (bb) bb.textContent = Math.round(eski + (p - eski) * e).toLocaleString("tr-TR");
    if (q < 1) requestAnimationFrame(adim); else { pulAkis = 0; pulGos = p; setTimeout(() => el?.classList.remove("akis-pul"), 300); }
  };
  requestAnimationFrame(adim);
}, 250);

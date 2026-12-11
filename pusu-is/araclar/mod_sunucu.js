/* PUSU — Eğlence modları, oda (işçi) tarafı (2026-12-09). mod_yama.py bunu isci.js'in başına koyar.
   Oyunun oda sınıfına kancalarla bağlanır: bag, basla0, basla, raund, raundSonra, dogur, yer, hasar, oldu, kontrol, sure,
   tik, atis, alisYok, vurulur, dus, lobiye, katil. İstemciye {t:"mx", ...} mesajı yollar (mod_istemci.js işler). */
var PUSU_MS = (() => {
  let B = {};
  const now = () => performance.now() / 1e3;
  const rnd = (L) => L[(Math.random() * L.length) | 0];
  const karis = (L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const M = (o) => o.ayar?.mod;
  const T = (o) => PUSU_MODLAR[M(o)];
  const herkes = (o) => [...o.o.values()];
  const canlilar = (o) => herkes(o).filter((p) => p.canli);
  const yolla = (p, m) => p?.ws?.yolla({ t: "mx", ...m });
  const yay = (o, m) => o.yay({ t: "mx", ...m });
  const FF = { hain: 1, son: 1 };
  const ADLAR = {
    zombi: { k: "Zombiler", m: "İnsanlar" }, avci: { k: "Avcı", m: "Av" }, hain: { k: "Hainler", m: "Masumlar" },
    kedi: { k: "Kediler", m: "Fareler" }, esya: { k: "Avcılar", m: "Eşyalar" }, son: { k: "Herkes", m: "-" },
  };
  const ESYA = ["varil", "sandik", "koli", "tup", "saksi", "koni", "cop", "lastik"];
  const ESYA_AD = { varil: "Varil", sandik: "Sandık", koli: "Koli", tup: "Tüp", saksi: "Saksı", koni: "Trafik konisi", cop: "Çöp kovası", lastik: "Lastik yığını" };
  const KURAL = {
    kafa: ["Sadece kafa", "Mermi yalnız kafaya işler"], yer: ["Ay yerçekimi", "Yüksek ve uzun zıplarsın"],
    cift: ["Çift hasar", "Her vuruş iki kat"], tabanca: ["Sadece tabanca", "Başka silah alınamaz"],
    hizli: ["Hızlı koşu", "Herkes %25 hızlı"], awp: ["Herkes AWP", "Başka silah yok"],
    bicak: ["Sadece bıçak", "Silahlar kilitli"], sinirsiz: ["Sınırsız mermi", "Şarjör hiç bitmez"],
    pompa: ["Pompalı savaşı", "Herkese pompalı"], dev: ["Dev canlar", "Herkes 200 canla doğar"],
  };
  const YEREL = ["kafa", "yer", "cift", "tabanca", "hizli"];
  const SILAHLI = ["awp", "bicak", "pompa", "tabanca"];
  const RENK = { k: "#e0452f", m: "#2f7be0" };
  const TAD = { k: "T", m: "CT" };

  const var_ = (w) => !!B.F?.[w];
  const tabancalar = () => B.Va.filter((w) => B.F[w]?.tur === "tabanca");
  const birincil = () => B.Va.filter((w) => B.F[w] && B.F[w].tur !== "tabanca" && B.F[w].tur !== "bicak");
  const skinli = (w) => { const L = B.qa?.[w]; return L && L.length ? { [w]: rnd(L), ck: { [w]: [] }, as: {} } : null; };
  // L: [[silah, kap?, şarjör?, yedek?], ...]
  const kur = (p, L) => {
    p.env = { bicak: { s: 0, y: 0 } };
    for (const [w, kap, s, y] of L) {
      if (!var_(w) || w === "bicak") continue;
      const f = B.F[w];
      p.env[w] = { s: s ?? f.sarjor, y: y ?? f.yedek, ...(kap ? { kap } : {}) };
    }
  };
  // Kumarhane / Kurban Değişimi: sıradaki silah+skin önceden seçilir ve istemcilere bildirilir;
  // skin modelleri (2-3 MB) raund boyunca arka planda iner, raund başında silah anında skinli gelir.
  const sec1 = () => { const w = rnd(B.Va); return [w, skinli(w)]; };
  const onYukle = (o, L) => L.length && yay(o, { onyukle: L.map((p) => [p.id, ...o.mx.sira[p.id]]) });
  const siraKur = (o) => { const S = o.mx; S.sira = {}; for (const p of herkes(o)) S.sira[p.id] = sec1(); onYukle(o, herkes(o)); };
  const siradan = (o, p) => { const S = o.mx, x = S.sira?.[p.id]; S.sira && delete S.sira[p.id]; return x || sec1(); };
  const nokta = (o) => [...(o.h.serbest || []), ...(o.h.dogma?.k || []), ...(o.h.dogma?.m || [])];
  const dagit = (o, p) => {
    let en = null, eb = -1;
    for (const d of nokta(o)) {
      let b = 1e9;
      for (const q of herkes(o)) if (q !== p && q.canli) b = Math.min(b, Math.hypot(q.g.x - d[0], q.g.z - d[1]));
      b = Math.min(b, 40) + Math.random() * 6;
      b > eb && ((eb = b), (en = d));
    }
    return en;
  };
  const orta = (L) => [L.reduce((a, d) => a + d[0], 0) / L.length, L.reduce((a, d) => a + d[1], 0) / L.length];
  const zemin = (o, x, z) => { const y = o.d.zemin(x, z, 0.2, 2.6); return Number.isFinite(y) && y > -5 ? y : 0; };
  const bildir = (o) => {
    const S = o.mx;
    yay(o, { isaret: S.isaret, esya: S.esya, bolge: S.bolge || [], bayrak: S.bayrakL || [] });
  };
  const banner = (o, t, s, d = 2.6) => yay(o, { yl: [t, s || "", d] });
  const rol = (p, r) => yolla(p, { rol: r });

  const yereAt = (o, w, x, z) => {
    if (!var_(w)) return;
    const f = B.F[w], y = zemin(o, x, z), r3 = (v) => Math.round(v * 1e3) / 1e3;
    const d = { no: ++o.sayac, ad: w, s: f.sarjor, y: f.yedek, x: r3(x), yy: r3(y), z: r3(z), a: r3(Math.random() * 6.28), kim: 0, kap: { [w]: null, ck: { [w]: [] }, as: {} }, t: now() };
    o.yerde.push(d);
    o.yay({ t: "yer", w: d });
  };

  // ---- Çark: raund kuralı
  const carkSec = (o) => {
    const S = o.mx, K = Object.keys(KURAL).filter((k) => !(S.kural || []).includes(k));
    const a = rnd(K), L = [a];
    if (Math.random() < 0.35) {
      const b = rnd(K.filter((k) => k !== a && !(SILAHLI.includes(k) && SILAHLI.includes(a))));
      b && L.push(b);
    }
    S.kural = L;
    const yerel = L.filter((k) => YEREL.includes(k));
    o.DG = new Set(yerel);
    o.ayar.dg = yerel;
    o.lobi();
    yay(o, { dg: yerel, yl: ["ÇARK: " + L.map((k) => KURAL[k][0]).join(" + "), L.map((k) => KURAL[k][1]).join(", "), 3.4], cark: L.map((k) => KURAL[k][0]) });
  };

  // ---- Patates
  const patBildir = (o) => {
    const S = o.mx, P = S.pat, n = now();
    S.isaret = P?.id ? { [P.id]: { y: "PATATES", r: "#ff7a1a" } } : {};
    yay(o, { isaret: S.isaret, pat: P?.id ? { id: P.id, kalan: Math.max(0, P.bit - n) } : null });
    for (const p of herkes(o))
      rol(p, P?.id === p.id ? { ad: "PATATES SENDE!", ac: "Bıçakla bir rakibe geçir, yoksa patlarsın", r: "#ff7a1a", bit: P.bit - n } : null);
  };
  const patPatlat = (o, h) => {
    const S = o.mx, g = h.g;
    yay(o, { patla: [g.x, g.y + 1, g.z] });
    for (const q of canlilar(o)) if (q !== h && Math.hypot(q.g.x - g.x, q.g.z - g.z) < 3.5 && Math.abs(q.g.y - g.y) < 2.5) o.hasar(q, null, 55, "alan", "paket");
    h.canli && o.hasar(h, null, 999, "alan", "paket");
    S.pat = { id: 0, yeni: now() + 2.5, bit: 0, t: 0 };
    patBildir(o);
  };

  // ---- Bayrak
  const bayrakL = (o) => {
    const S = o.mx;
    S.bayrakL = Object.values(S.bayrak).map((f) => ({ t: f.t, x: f.x, y: f.y, z: f.z, tas: f.tas, ev: evde(f) ? 1 : 0 }));
    yay(o, { bayrak: S.bayrakL, skor: o.skor });
  };
  const evde = (f) => !f.tas && Math.hypot(f.x - f.ev[0], f.z - f.ev[2]) < 0.1;
  const eveDon = (f) => { [f.x, f.y, f.z] = f.ev; f.tas = 0; };

  // ---- Tepe
  const tepeTasi = (o) => {
    const S = o.mx, T0 = S.tepe;
    const ks = o.h.dogma.k.length ? orta(o.h.dogma.k) : [0, 0], ms = o.h.dogma.m.length ? orta(o.h.dogma.m) : [0, 0];
    const ad = [...(o.h.siteler || []).map((s) => s.m).filter(Boolean), ...(o.h.serbest || [])].filter(
      (d) => Math.hypot(d[0] - ks[0], d[1] - ks[1]) > 9 && Math.hypot(d[0] - ms[0], d[1] - ms[1]) > 9 && (!T0 || Math.hypot(d[0] - T0.x, d[1] - T0.z) > 8),
    );
    // ilk bölge: iki üsse en dengeli uzaklıktaki nokta
    let d;
    if (!T0 && ad.length) d = ad.slice().sort((a, b) => Math.abs(Math.hypot(a[0] - ks[0], a[1] - ks[1]) - Math.hypot(a[0] - ms[0], a[1] - ms[1])) - Math.abs(Math.hypot(b[0] - ks[0], b[1] - ks[1]) - Math.hypot(b[0] - ms[0], b[1] - ms[1])))[0];
    else d = rnd(ad.length ? ad : nokta(o));
    S.tepe = { x: d[0], z: d[1], y: zemin(o, d[0], d[1]), r: 3.6, deg: now() + 45, puanT: 0, sahip: "" };
    S.bolge = [{ x: S.tepe.x, y: S.tepe.y, z: S.tepe.z, r: S.tepe.r, renk: "#f2f2f2" }];
    T0 && banner(o, "Bölge taşındı", "Yeni bölgeye koş", 1.8);
    bildir(o);
  };

  const H = {
    bag(b) { B = b; },
    ff(o) { return !!FF[M(o)]; },
    vurulur(o, a, x) { return FF[M(o)] ? a !== x : a.takim !== x.takim; },
    dus(o, a, b) {
      const m = M(o);
      if (m === "son") return a !== b;
      if (m === "hain") return a.hain ? !b.hain : !!b.hain && (b.ifsa || 0) > now();
      return a.takim !== b.takim;
    },
    basla0(o) {
      for (const p of herkes(o)) if (p.asil !== undefined) ((p.takim = p.asil), delete p.asil);
      if (o.mx?.dg0) o.ayar.dg = o.mx.dg0;
      o.mx = null;
    },
    basla(o) {
      const m = M(o);
      o.mx = { isaret: {}, esya: {}, bolge: [], bayrakL: [], dg0: o.ayar.dg };
      yay(o, { sifirla: 1, adlar: ADLAR[m] || null });
      if (!PUSU_MODLAR[m]) return;
      for (const p of herkes(o)) ((p.asil = p.takim), (p.mxHiz = 1), (p.mxYc = 1), (p.mxCan = 100), (p.hain = 0), (p.brW = 0));
      if (FF[m]) for (const p of herkes(o)) p.takim = "k";
      if (m === "kumar" || m === "degis") siraKur(o);
    },
    katil(o, p) {
      const S = o.mx;
      if (!S || !PUSU_MODLAR[M(o)] || !o.raundNo || now() - (o.macBas || 0) < 2) return;
      setTimeout(() => {
        yolla(p, { adlar: ADLAR[M(o)] || null, isaret: S.isaret, esya: S.esya, bolge: S.bolge || [], bayrak: S.bayrakL || [], dg: o.ayar.dg, skor: o.skor, alisYok: PUSU_MS.alisYok(o) ? 1 : 0 });
        M(o) === "kedi" && yolla(p, { karanlik: 1, fener: p.takim === "k" ? 1 : 0 });
      }, 400);
    },
    lobiye(o) {
      for (const p of herkes(o)) if (p.asil !== undefined) ((p.takim = p.asil), delete p.asil);
      if (o.mx?.dg0) o.ayar.dg = o.mx.dg0;
      o.mx = null;
      yay(o, { sifirla: 1, adlar: null });
    },
    raund(o) {
      const m = M(o), S = o.mx;
      if (!S || !PUSU_MODLAR[m]) return;
      const n = now(), L = herkes(o);
      S.isaret = {}; S.esya = {}; S.bolge = []; S.pat = null; S.korBit = 0; S.korBildi = 0; S.vip = 0; S.kral = {};
      for (const p of L) ((p.mxHiz = 1), (p.mxYc = 1), (p.mxCan = 100), (p.hain = 0), (p.zYer = null), (p.zDog = 0), (p.zDogan = 0), (p.ifsa = 0));
      let tk = 0;
      if (m === "avci") {
        const sira = L.slice().sort((a, b) => !!a.bot - !!b.bot || a.id - b.id);
        S.avciNo = (S.avciNo ?? -1) + 1;
        const h = sira[S.avciNo % sira.length];
        for (const p of L) p.takim = p === h ? "k" : "m";
        h.mxCan = 300; h.mxHiz = 1.3;
        S.isaret[h.id] = { y: "AVCI", r: "#ff3b30" };
        S.avci = h.id; tk = 1;
      } else if (m === "zombi") {
        const nz = Math.max(1, Math.round(L.length / 6)), z = karis(L).slice(0, nz);
        for (const p of L) p.takim = z.includes(p) ? "k" : "m";
        tk = 1;
      } else if (m === "kral") {
        for (const t of ["k", "m"]) {
          const k = rnd(L.filter((p) => p.takim === t));
          if (k) ((S.kral[t] = k.id), (k.mxCan = 200), (S.isaret[k.id] = { y: "KRAL", r: "#f5c542" }));
        }
      } else if (m === "vip") {
        const v = rnd(L.filter((p) => p.takim === o.saldiran));
        if (v) ((S.vip = v.id), (v.mxCan = 200), (S.isaret[v.id] = { y: "BAŞKAN", r: "#36d17a" }));
        const site = (o.h.siteler || []).map((s) => s.m).filter(Boolean);
        let d = rnd(site);
        if (!d) {
          const ks = orta(o.h.dogma.k);
          d = (o.h.serbest || []).slice().sort((a, b) => Math.hypot(b[0] - ks[0], b[1] - ks[1]) - Math.hypot(a[0] - ks[0], a[1] - ks[1]))[0] || [0, 0];
        }
        S.cikis = { x: d[0], z: d[1], y: zemin(o, d[0], d[1]), r: 3 };
        S.bolge = [{ ...S.cikis, renk: "#36d17a" }];
      } else if (m === "esya") {
        for (const p of L) if (p.takim === "m") S.esya[p.id] = rnd(ESYA);
        S.korBit = n + (T(o).alis || 0) + 15;
      } else if (m === "hain") {
        const nh = Math.max(1, Math.floor(L.length / 4));
        for (const p of karis(L).slice(0, nh)) p.hain = 1;
      } else if (m === "kedi") {
        for (const p of L) p.takim === "m" && (p.mxHiz = 1.12);
      } else if (m === "son") {
        const s = o.h.sinir || [-20, -20, 20, 20], mx = (s[0] + s[2]) / 2, mz = (s[1] + s[3]) / 2;
        const c = (o.h.serbest || [[mx, mz]]).slice().sort((a, b) => Math.hypot(a[0] - mx, a[1] - mz) - Math.hypot(b[0] - mx, b[1] - mz)).slice(0, 4);
        const d = rnd(c) || [mx, mz], r0 = Math.hypot(s[2] - s[0], s[3] - s[1]) * 0.6, t0 = n + (T(o).alis || 0) + 12;
        S.cem = { x: d[0], z: d[1], y: zemin(o, d[0], d[1]), r0, r1: 3.5, t0, t1: t0 + 75 };
        S.bolge = [{ x: d[0], y: S.cem.y, z: d[1], r: r0, renk: "#ff5a36", duvar: 1 }];
      } else if (m === "cark") {
        carkSec(o);
      } else if (m === "degis") {
        S.degT = n + 25;
      } else if (m === "tepe") {
        S.tepe = null;
        tepeTasi(o);
      } else if (m === "bayrak") {
        S.bayrak = {};
        for (const t of ["k", "m"]) {
          const [x, z] = orta(o.h.dogma[t]), y = zemin(o, x, z);
          S.bayrak[t] = { t, ev: [x, y, z], x, y, z, tas: 0, yerT: 0 };
        }
      }
      tk && o.lobi();
    },
    raundSonra(o) {
      const m = M(o), S = o.mx;
      if (!S || !PUSU_MODLAR[m]) return;
      const n = now(), L = herkes(o), d = T(o);
      if (m === "son") {
        const P = karis(o.h.serbest || []), k = Math.min(30, Math.max(8, L.length * 2 + 4)), W = birincil();
        for (let i = 0; i < k && P.length; i++) { const p = P[i % P.length]; yereAt(o, rnd(W), p[0] + (Math.random() - 0.5) * 1.5, p[1] + (Math.random() - 0.5) * 1.5); }
      }
      if (m === "patates") S.pat = { id: 0, yeni: n + (d.alis || 0) + 1, bit: 0, t: 0 };
      if (m === "bayrak") bayrakL(o);
      if (m === "kumar") (o.lobi(), siraKur(o));
      bildir(o);
      yay(o, { alisYok: PUSU_MS.alisYok(o) ? 1 : 0 }); // istemci satın alma menüsünü açmasın
      // roller + başlık
      const R = (p, r) => rol(p, r);
      for (const p of L) {
        let r = null;
        if (m === "avci") r = p.id === S.avci ? { ad: "AVCISIN", ac: "300 can, zırh, AK-47. Herkesi indir.", r: "#ff3b30" } : { ad: "AVLANIYORSUN", ac: "Avcı kırmızı işaretli. Birlikte indirin.", r: "#7fd1ff" };
        else if (m === "zombi") r = p.takim === "k" ? { ad: "ZOMBİSİN", ac: "Bıçakladığın zombi olur. Ölürsen yeniden doğarsın.", r: "#8aff3a" } : { ad: "İNSANSIN", ac: "Süre bitene kadar hayatta kal.", r: "#ffffff" };
        else if (m === "kral") r = Object.values(S.kral).includes(p.id) ? { ad: "KRALSIN", ac: "Düşersen takımın kaybeder. Herkes seni görüyor.", r: "#f5c542" } : { ad: "Kralını koru", ac: "Rakip kralı indiren raundu alır.", r: "#f5c542" };
        else if (m === "vip") r = p.id === S.vip ? { ad: "BAŞKANSIN", ac: "Yeşil çıkışa ulaş.", r: "#36d17a" } : p.takim === o.saldiran ? { ad: "Başkanı koru", ac: "Yeşil çıkışa götür.", r: "#36d17a" } : { ad: "Başkanı indir", ac: "Çıkışa ulaşmasın.", r: "#ff8a6b" };
        else if (m === "esya") r = p.takim === "m" ? { ad: (ESYA_AD[S.esya[p.id]] || "Eşya") + " oldun", ac: "Saklan, kıpırdama. Saldıramazsın.", r: "#d9b77a" } : { ad: "AVCISIN", ac: "Her atış 2 can yer, isabet 8 can verir.", r: "#ff8a6b" };
        else if (m === "hain") r = p.hain ? { ad: "HAİNSİN", ac: "Diğer hainler kırmızı işaretli. Fark ettirmeden indir.", r: "#ff3b30" } : { ad: "MASUMSUN", ac: "Aranızda hain var. Masum vurursan 40 can kaybedersin.", r: "#7fd1ff" };
        else if (m === "kedi") r = p.takim === "k" ? { ad: "KEDİSİN", ac: "Fenerinle fareleri bul.", r: "#ffd36b" } : { ad: "FARESİN", ac: "Karanlıkta saklan, bıçakla avla.", r: "#cfcfcf" };
        else if (m === "son") r = { ad: "SON KALAN", ac: `Çemberin içinde kal, yerden silah topla. Galibiyet: ${p.brW || 0}/3`, r: "#ff8a5c" };
        R(p, r);
        if (m === "hain" && p.hain) yolla(p, { ozel: Object.fromEntries(L.filter((q) => q.hain && q !== p).map((q) => [q.id, { y: "HAİN", r: "#ff3b30" }])) });
        else yolla(p, { ozel: {} });
        if (m === "esya" && p.takim === "k") yolla(p, { kor: S.korBit - n });
      }
      if (m === "kedi") for (const p of L) yolla(p, { karanlik: 1, fener: p.takim === "k" ? 1 : 0 });
      const bas = {
        kumar: ["KUMARHANE", "Elindeki silahla idare et"], avci: ["AVCI: " + (o.o.get(S.avci)?.ad || ""), "1'e " + (L.length - 1)],
        zombi: ["ZOMBİLER GELİYOR", L.filter((p) => p.takim === "k").map((p) => p.ad).join(", ") + " enfekte"],
        kral: ["KRAL ÖLDÜ", "Kralını koru, rakibinkini indir"], vip: ["BAŞKAN: " + (o.o.get(S.vip)?.ad || ""), "Yeşil çıkışa ulaşmalı"],
        esya: ["EŞYA AVI", "Eşyalar saklansın, avcılar 15 sn kör"], hain: ["HAİN VAR", "Kimseye güvenme"],
        kedi: ["KEDİ-FARE", "Işıklar söndü"], son: ["SON KALAN", "Çember daralıyor, silah topla"],
        patates: ["SICAK PATATES", "Bıçakla rakibe geçir"], degis: ["KURBAN DEĞİŞİMİ", "Her 25 sn silahlar değişir"],
        tekmermi: ["TEK MERMİ", "Iskalarsan bıçakla kalırsın"], ay: ["AY ARENASI", "Havada vur"],
        tepe: ["TEPENİN HÂKİMİ", "Beyaz bölgeyi tut"], bayrak: ["BAYRAK KAP", "Rakip bayrağı üssüne getir"],
      }[m];
      bas && m !== "cark" && banner(o, bas[0], bas[1], 2.8);
    },
    yer(o, p, s, r, k) {
      const m = M(o), S = o.mx;
      if (!S || !PUSU_MODLAR[m]) return [s, r, k];
      if (m === "zombi" && p.zYer) { const d = p.zYer; p.zYer = null; return [d[0], d[1], k]; }
      if (m === "son" || m === "hain") { const d = dagit(o, p); if (d) return [d[0], d[1], Math.random() * 6.28 - 3.14]; }
      if (m === "bayrak") { const L = o.h.dogma[p.takim]; if (L?.length) { const d = rnd(L); return [d[0], d[1], o.h.dogmaYaw?.[p.takim] ?? k]; } }
      return [s, r, k];
    },
    dogur(o, p) {
      const m = M(o), S = o.mx;
      if (!S || !PUSU_MODLAR[m]) return;
      p.mxCan = p.mxCan || 100;
      const zr = (z, k) => ((p.zirh = z), (p.kask = k));
      switch (m) {
        case "kumar": {
          kur(p, [siradan(o, p)]); zr(100, 1); p.bomb = {};
          B.Yt?.length && (p.ajan = rnd(B.Yt));
          break;
        }
        case "cark": {
          const K = S.kural || [];
          if (K.includes("awp")) (kur(p, [["uzun", skinli("uzun")]]), (p.bomb = {}));
          else if (K.includes("bicak")) (kur(p, []), (p.bomb = {}), zr(100, 1));
          else if (K.includes("pompa")) kur(p, [["pompa", skinli("pompa")], ["hizli"]]);
          if (K.includes("dev")) p.mxCan = 200;
          break;
        }
        case "degis": { kur(p, [siradan(o, p)]); S.sira && ((S.sira[p.id] = sec1()), onYukle(o, [p])); break; }
        case "tekmermi": kur(p, [["kartal", null, 1, 0]]); p.bomb = {}; zr(0, 0); break;
        case "ay": kur(p, [["uzun", skinli("uzun")]]); p.bomb = {}; p.mxYc = 0.32; break;
        case "avci":
          if (p.takim === "k") (kur(p, [["akm", skinli("akm")], ["kartal"]]), zr(100, 1), (p.bomb = { el: 1, flas: 1 }));
          else (kur(p, [[rnd(tabancalar())]]), zr(0, 0), (p.bomb = {}));
          break;
        case "zombi":
          if (p.takim === "k") (kur(p, []), zr(0, 0), (p.bomb = {}), (p.mxCan = p.zDogan ? 300 : 400), (p.mxHiz = 1.25), (p.mxYc = 0.8));
          else (kur(p, [[rnd(["akm", "m4", "mp5", "p90", "pompa", "galil", "famas"].filter(var_)) || "akm"], ["hizli"]]), zr(100, 1), (p.bomb = { el: 1 }), (p.mxHiz = 1), (p.mxYc = 1), (p.mxCan = 100));
          break;
        case "vip":
          if (p.id === S.vip) (kur(p, [["kartal", skinli("kartal")]]), zr(100, 1), (p.bomb = {}));
          break;
        case "esya":
          if (p.takim === "m") (kur(p, []), (p.bomb = {}), zr(0, 0));
          else (kur(p, [["mp5"], ["hizli"]]), (p.bomb = {}), zr(0, 0));
          break;
        case "hain": kur(p, [[rnd(["mp5", "ump45", "mac10", "galil", "famas", "pompa", "k308"].filter(var_)) || "mp5"], [rnd(tabancalar())]]); zr(100, 1); p.bomb = {}; break;
        case "kedi":
          if (p.takim === "k") (kur(p, [["pompa"], ["hizli"]]), zr(100, 1), (p.bomb = {}));
          else (kur(p, []), zr(0, 0), (p.bomb = {}));
          break;
        case "son": kur(p, [["hizli"]]); zr(0, 0); p.bomb = {}; break;
        case "patates": kur(p, []); zr(0, 0); p.bomb = {}; break;
      }
      p.can = p.mxCan;
      p.g.yc = (o.DG?.has("yer") ? 0.42 : 1) * (p.mxYc || 1);
      yolla(p, { ben: { hiz: p.mxHiz || 1, yc: p.mxYc || 1 } });
    },
    hasar(o, a, i, t, e, s) {
      const m = M(o), S = o.mx;
      if (!S || !PUSU_MODLAR[m]) return t;
      const n = now();
      switch (m) {
        case "tekmermi": if (i && i !== a && s === "kartal") return 999; break;
        case "zombi": if (i && i.takim === "k" && a.takim === "m" && s === "bicak") return 999; break;
        case "esya":
          if (i && i !== a) {
            if (i.takim === "m") return 0;
            if (S.korBit > n) return 0;
            if (a.takim === "m") (i.can = Math.min(100, i.can + 8)), o.kendi(i);
          }
          break;
        case "patates":
          if (s === "bicak" && i && i !== a) {
            const P = S.pat;
            if (P?.id === i.id && a.canli && n - P.t > 0.5) ((P.id = a.id), (P.t = n), (P.bit = Math.min(P.tavan || 1e9, Math.max(P.bit, n + 3))), patBildir(o), yay(o, { en: `${i.ad} patatesi ${a.ad}'a geçirdi!` }));
            return 0;
          }
          break;
        case "hain": if (i && i !== a && i.hain && !a.hain) i.ifsa = n + 8; break;
        case "kedi": if (i && i.takim === "m" && s === "bicak") return t * 1.6; break;
      }
      return t;
    },
    oldu(o, a, i, s, e) {
      const m = M(o), S = o.mx;
      if (!S || !PUSU_MODLAR[m]) return;
      const n = now();
      if (FF[m] && i && i !== a) {
        i.k++;
        if (m === "hain") {
          yay(o, { en: `${a.ad} ${a.hain ? "bir HAİNdi!" : "masumdu."}` });
          if (!i.hain && !a.hain) {
            yolla(i, { yl: ["MASUM VURDUN", "-40 can", 1.6] });
            queueMicrotask(() => i.canli && o.hasar(i, null, 40, "alan", "ceza"));
          }
        }
      }
      switch (m) {
        case "zombi":
          if (a.takim === "m") {
            a.takim = "k"; a.zYer = [a.g.x, a.g.z]; a.zDog = n + 2.2; a.zDogan = 1;
            o.lobi();
            yay(o, { en: `${a.ad} zombi oldu!` });
            rol(a, { ad: "ZOMBİ OLDUN", ac: "İnsanları bıçakla enfekte et.", r: "#8aff3a" });
          } else a.zDog = n + 4;
          break;
        case "tekmermi":
          if (i && i !== a && i.canli) {
            const e2 = i.env.kartal;
            e2 ? (e2.s = Math.min(B.F.kartal.sarjor, e2.s + 1)) : (i.env.kartal = { s: 1, y: 0 });
            o.kendi(i);
            yolla(i, { en: "+1 mermi" });
          }
          break;
        case "son": {
          const kalan = canlilar(o).length;
          kalan > 1 && yay(o, { en: `${kalan} kişi kaldı` });
          break;
        }
        case "kral": Object.entries(S.kral).forEach(([t, id]) => id === a.id && yay(o, { en: `${TAD[t]} kralı düştü!` })); break;
      }
    },
    kontrol(o) {
      const m = M(o), S = o.mx, d = T(o);
      if (!S || !d || !d.raundlu) return false;
      const say = (f) => canlilar(o).filter(f).length;
      switch (m) {
        case "zombi":
          if (!say((p) => p.takim === "m")) (banner(o, "ZOMBİLER KAZANDI", "Kimse kalmadı", 2.4), o.raundBitir("k", "yok"));
          return true;
        case "hain": {
          const h = say((p) => p.hain), z = say((p) => !p.hain);
          if (!h) (banner(o, "MASUMLAR KAZANDI", "Hainler temizlendi", 2.6), o.raundBitir("m", "yok"));
          else if (!z) (banner(o, "HAİNLER KAZANDI", herkes(o).filter((p) => p.hain).map((p) => p.ad).join(", "), 3), o.raundBitir("k", "yok"));
          return true;
        }
        case "son": {
          const L = canlilar(o);
          if (L.length <= 1) H.sonBitir(o, L[0]);
          return true;
        }
        case "kral":
          for (const t of ["k", "m"]) {
            const id = S.kral[t];
            if (id && !o.o.get(id)?.canli) return o.raundBitir(t === "k" ? "m" : "k", "yok"), true;
          }
          return false;
        case "vip": {
          const v = o.o.get(S.vip);
          if (S.vip && !v?.canli) return banner(o, "BAŞKAN DÜŞTÜ", "", 2), o.raundBitir(o.saldiran === "k" ? "m" : "k", "yok"), true;
          return false;
        }
      }
      return false;
    },
    sonBitir(o, w) {
      if (o.rEvre === "bitti" || o.rEvre === "son") return;
      if (w) (w.brW = (w.brW || 0) + 1), banner(o, w.ad + " SON KALAN!", `${w.brW}/3 galibiyet`, 3);
      const en = Math.max(0, ...herkes(o).map((p) => p.brW || 0));
      o.skor.k = Math.max(0, en - 1);
      o.raundBitir("k", "yok");
      if (w && w.brW >= 3) {
        o.macBitir("k");
        o.mvp = { id: w.id, ad: w.ad, takim: w.takim, neden: "Son Kalan şampiyonu", ...o.mvpKit(w), sayi: 0 };
        o.yay(o.evreMesaj());
      }
    },
    sure(o) {
      const m = M(o), S = o.mx, d = T(o);
      if (!S || !d || !d.raundlu) return false;
      const W = { zombi: "m", hain: "m", kedi: "m", esya: "m", avci: "m" }[m];
      if (W) {
        const ad = { zombi: "İNSANLAR DAYANDI", hain: "MASUMLAR DAYANDI", kedi: "FARELER KAÇTI", esya: "EŞYALAR SAKLANDI", avci: "AV KURTULDU" }[m];
        banner(o, ad, "Süre doldu", 2.4);
        o.raundBitir(W, "sure");
        return true;
      }
      if (m === "vip") return banner(o, "BAŞKAN YETİŞEMEDİ", "Süre doldu", 2.2), o.raundBitir(o.saldiran === "k" ? "m" : "k", "sure"), true;
      if (m === "son") {
        const w = canlilar(o).sort((a, b) => b.can - a.can)[0];
        H.sonBitir(o, w);
        return true;
      }
      return false;
    },
    atis(o, p) {
      const m = M(o), S = o.mx;
      if (!S) return;
      if (m === "esya" && p.takim === "k") queueMicrotask(() => p.canli && o.hasar(p, null, 2, "alan", "bedel"));
      if (m === "cark" && (S.kural || []).includes("sinirsiz")) {
        const e = p.env[p.silah], f = B.F[p.silah];
        e && f?.sarjor && e.s < f.sarjor / 2 && ((e.s = f.sarjor), o.kendi(p));
      }
    },
    almaz(o, p) {
      const m = M(o);
      return m === "patates" || (m === "zombi" && p.takim === "k") || ((m === "esya" || m === "kedi") && p.takim === "m");
    },
    alisYok(o) {
      const m = M(o);
      if (!PUSU_MODLAR[m]) return false;
      if (["vip", "kral", "tepe", "bayrak"].includes(m)) return false;
      if (m === "cark") return (o.mx?.kural || []).some((k) => ["awp", "bicak", "pompa"].includes(k));
      return true;
    },
    tik(o, dt) {
      const m = M(o), S = o.mx;
      if (!S || !PUSU_MODLAR[m]) return;
      const n = now();
      switch (m) {
        case "zombi":
          for (const p of herkes(o)) if (!p.canli && p.takim === "k" && p.zDog && n > p.zDog) ((p.zDog = 0), o.dogur(p));
          break;
        case "degis":
          if (n > S.degT) {
            S.degT = n + 25;
            for (const p of canlilar(o)) {
              const [w, kap] = siradan(o, p);
              kur(p, [[w, kap]]);
              p.silah = w; p.sarjBit = 0; p.sonDegis = n;
              o.silYay(p, w); o.kendi(p);
            }
            siraKur(o);
            banner(o, "SİLAHLAR DEĞİŞTİ!", "Elindekiyle savaş", 1.6);
          } else if (!S.degU && S.degT - n < 5) ((S.degU = 1), yay(o, { en: "5 saniye sonra silahlar değişiyor" }));
          if (S.degT - n > 6) S.degU = 0;
          break;
        case "esya":
          if (S.korBit && n > S.korBit && !S.korBildi) ((S.korBildi = 1), banner(o, "AVCILAR SERBEST", "Eşyalar, kımıldamayın", 2));
          break;
        case "vip": {
          const v = o.o.get(S.vip), c = S.cikis;
          if (v?.canli && c && Math.hypot(v.g.x - c.x, v.g.z - c.z) < c.r && Math.abs(v.g.y - c.y) < 3)
            (banner(o, "BAŞKAN KURTULDU", v.ad + " çıkışa ulaştı", 2.4), o.raundBitir(o.saldiran, "yok"));
          break;
        }
        case "patates": {
          const P = S.pat;
          if (!P) break;
          if (!P.id) {
            if (n >= P.yeni) {
              const L = canlilar(o);
              if (L.length) { const h = rnd(L); Object.assign(P, { id: h.id, bit: n + 15, t: n, tavan: n + 22 }); patBildir(o); banner(o, "PATATES: " + h.ad, "15 saniye", 1.6); }
            }
            break;
          }
          const h = o.o.get(P.id);
          if (!h?.canli) { P.id = 0; P.yeni = n + 1; patBildir(o); break; }
          if (n >= P.bit) patPatlat(o, h);
          break;
        }
        case "son": {
          const C = S.cem;
          if (!C) break;
          const k = Math.min(1, Math.max(0, (n - C.t0) / (C.t1 - C.t0))), r = C.r0 + (C.r1 - C.r0) * k;
          if (n > (S.cemT || 0)) {
            S.cemT = n + 0.5;
            for (const p of canlilar(o)) Math.hypot(p.g.x - C.x, p.g.z - C.z) > r && o.hasar(p, null, 1.5 + 4 * k, "alan", "cember");
          }
          if (n > (S.cemY || 0)) ((S.cemY = n + 1), (S.bolge = [{ x: C.x, y: C.y, z: C.z, r, renk: "#ff5a36", duvar: 1 }]), yay(o, { bolge: S.bolge }));
          break;
        }
        case "tepe": {
          const Tp = S.tepe;
          if (!Tp) break;
          if (n > Tp.deg) { tepeTasi(o); break; }
          if (n > Tp.puanT) {
            Tp.puanT = n + 1;
            const say = { k: 0, m: 0 };
            for (const p of canlilar(o)) Math.hypot(p.g.x - Tp.x, p.g.z - Tp.z) < Tp.r && Math.abs(p.g.y - Tp.y) < 3 && say[p.takim]++;
            const sahip = say.k && !say.m ? "k" : say.m && !say.k ? "m" : say.k && say.m ? "ce" : "";
            if (sahip === "k" || sahip === "m") o.skor[sahip]++;
            S.bolge = [{ x: Tp.x, y: Tp.y, z: Tp.z, r: Tp.r, renk: sahip === "ce" ? "#f0c419" : RENK[sahip] || "#f2f2f2" }];
            yay(o, { bolge: S.bolge, skor: o.skor });
            if ((sahip === "k" || sahip === "m") && o.skor[sahip] >= T(o).hedef) o.macBitir(sahip);
          }
          break;
        }
        case "bayrak": {
          let ch = 0;
          for (const f of Object.values(S.bayrak)) {
            if (f.tas) {
              const c = o.o.get(f.tas);
              if (!c?.canli) {
                c && ((f.x = c.g.x), (f.y = c.g.y), (f.z = c.g.z));
                f.tas = 0; f.yerT = n; ch = 1;
                yay(o, { en: `${TAD[f.t]} bayrağı düştü` });
                continue;
              }
              f.x = c.g.x; f.y = c.g.y; f.z = c.g.z;
              const kb = S.bayrak[c.takim];
              if (Math.hypot(c.g.x - kb.ev[0], c.g.z - kb.ev[2]) < 2.4 && Math.abs(c.g.y - kb.ev[1]) < 3 && evde(kb)) {
                o.skor[c.takim]++;
                eveDon(f); ch = 1;
                banner(o, `${c.ad} SAYI ALDI`, `${TAD[c.takim]} ${o.skor[c.takim]}/${T(o).hedef}`, 2.2);
                if (o.skor[c.takim] >= T(o).hedef) { bayrakL(o); o.macBitir(c.takim); return; }
              }
              continue;
            }
            for (const q of canlilar(o)) {
              if (Math.hypot(q.g.x - f.x, q.g.z - f.z) > 1.5 || Math.abs(q.g.y - f.y) > 2) continue;
              if (q.takim !== f.t) { f.tas = q.id; ch = 1; yay(o, { en: `${q.ad} ${TAD[f.t]} bayrağını kaptı!` }); break; }
              if (!evde(f)) { eveDon(f); ch = 1; yay(o, { en: `${q.ad} bayrağı geri getirdi` }); break; }
            }
            if (!f.tas && !evde(f) && n - f.yerT > 30) (eveDon(f), (ch = 1));
          }
          if (ch) bayrakL(o);
          break;
        }
      }
    },
  };
  return H;
})();

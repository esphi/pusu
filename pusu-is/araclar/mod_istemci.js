/* PUSU — Eğlence modları, istemci tarafı (2026-12-09). mod_yama.py bunu oyun.js'in başına koyar.
   Sunucudan {t:"mx", ...} gelir: yl (başlık), en (bildirim), rol, ben {hiz,yc}, isaret/ozel (oyuncu üstü etiket),
   esya (oyuncu → eşya kılığı), bolge (halka/çember), bayrak, karanlik/fener, kor, dg, skor, pat, patla, adlar, sifirla.
   Kancalar: PUSU_MOD.hiz(), yc(), ff(), esya(l), saat(A). */
var PUSU_MOD = (() => {
  let K = null;
  const bos = () => ({ isaret: {}, ozel: {}, esya: {}, bolge: [], bayrak: [], rol: null, rolBit: 0, karanlik: 0, fener: 0, korBit: 0, hiz: 1, yc: 1, pat: null });
  let S = bos();
  let ad0 = null;
  const FF = { hain: 1, son: 1 };
  const sn = () => performance.now() / 1e3;
  const icinde = () => !!K && K.A.evre === "mac";
  const RENK = { k: "#e0452f", m: "#2f7be0" };

  // ---------- DOM
  let kar, kor, kat, rolEl;
  const isEl = new Map();
  const dom = () => {
    if (kat || !document.body) return;
    const st = document.createElement("style");
    st.textContent = `#mxKar,#mxKor,#mxIs{position:fixed;inset:0;pointer-events:none;display:none}
#mxKor{background:#000;color:#ddd;align-items:center;justify-content:center;flex-direction:column;font:700 28px Barlow,sans-serif;letter-spacing:.08em}
#mxKor small{font:500 15px Barlow,sans-serif;letter-spacing:.02em;color:#9a9a9a;margin-top:8px}
#mxIs{display:block;overflow:hidden}
#mxIs .mi{position:absolute;left:0;top:0;transform:translate(-50%,-100%);font:800 12px Barlow,sans-serif;letter-spacing:.08em;color:#fff;padding:2px 7px 1px;border-radius:2px;background:var(--r);box-shadow:0 2px 6px rgba(0,0,0,.45);white-space:nowrap;will-change:transform}
#mxIs .mi::after{content:"";position:absolute;left:50%;bottom:-5px;margin-left:-5px;border:5px solid transparent;border-bottom:0;border-top-color:var(--r)}
#mxRol{position:fixed;top:96px;left:50%;transform:translateX(-50%);text-align:center;pointer-events:none;display:none;max-width:70vw}
#mxRol b{display:block;font:800 21px Barlow,sans-serif;letter-spacing:.1em;color:var(--r);text-shadow:0 2px 6px rgba(0,0,0,.8)}
#mxRol span{display:block;font:500 14px Barlow,sans-serif;color:#eee;text-shadow:0 1px 4px #000;margin-top:2px}`;
    document.head.appendChild(st);
    const k = document.querySelector("#k");
    kar = document.createElement("div"); kar.id = "mxKar";
    kor = document.createElement("div"); kor.id = "mxKor";
    kat = document.createElement("div"); kat.id = "mxIs";
    rolEl = document.createElement("div"); rolEl.id = "mxRol";
    rolEl.innerHTML = "<b></b><span></span>";
    if (k) k.after(kar, kat, kor);
    else document.body.append(kar, kat, kor);
    document.body.appendChild(rolEl);
  };

  // ---------- eşya kılıkları
  const esyaM = new Map();
  const esyaYap = (tur) => {
    const R = K.R, g = new R.Group();
    const mat = (c, r = 0.7, m = 0) => new R.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const ek = (geo, mt, x, y, z) => { const m = new R.Mesh(geo, mt); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    switch (tur) {
      case "varil": {
        const md = mat("#2f5d8a", 0.45, 0.45), ck = mat("#1f3d5c", 0.4, 0.6);
        ek(new R.CylinderGeometry(0.34, 0.34, 0.95, 22), md, 0, 0.475, 0);
        for (const y of [0.08, 0.34, 0.62, 0.88]) ek(new R.TorusGeometry(0.345, 0.022, 6, 22), ck, 0, y, 0).rotation.x = Math.PI / 2;
        ek(new R.CylinderGeometry(0.05, 0.05, 0.03, 10), ck, 0.16, 0.96, 0.1);
        break;
      }
      case "sandik": {
        const a = mat("#94633a", 0.8), b = mat("#6b4426", 0.85);
        ek(new R.BoxGeometry(0.84, 0.84, 0.84), a, 0, 0.42, 0);
        for (const s of [-1, 1]) for (const ax of [0, 1]) {
          const k = ek(new R.BoxGeometry(ax ? 0.86 : 0.1, 0.86, ax ? 0.1 : 0.86), b, ax ? 0 : s * 0.38, 0.43, ax ? s * 0.38 : 0);
          k.scale.set(1, 1, 1);
        }
        ek(new R.BoxGeometry(0.88, 0.06, 0.88), b, 0, 0.82, 0);
        break;
      }
      case "koli": {
        ek(new R.BoxGeometry(0.62, 0.48, 0.5), mat("#b98a59", 0.9), 0, 0.24, 0);
        ek(new R.BoxGeometry(0.64, 0.012, 0.1), mat("#d9c79e", 0.6), 0, 0.486, 0);
        ek(new R.BoxGeometry(0.2, 0.12, 0.004), mat("#f2efe6", 0.8), 0.12, 0.3, 0.252);
        break;
      }
      case "tup": {
        const md = mat("#3b6fc9", 0.35, 0.3);
        ek(new R.CylinderGeometry(0.17, 0.17, 0.78, 20), md, 0, 0.47, 0);
        ek(new R.SphereGeometry(0.17, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), md, 0, 0.86, 0);
        ek(new R.CylinderGeometry(0.18, 0.18, 0.08, 20), mat("#222", 0.6), 0, 0.04, 0);
        ek(new R.CylinderGeometry(0.03, 0.03, 0.12, 8), mat("#c9c9c9", 0.3, 0.8), 0, 1.06, 0);
        ek(new R.TorusGeometry(0.07, 0.015, 6, 14), mat("#c9c9c9", 0.3, 0.8), 0, 1.13, 0);
        break;
      }
      case "saksi": {
        ek(new R.CylinderGeometry(0.28, 0.2, 0.42, 18), mat("#b5562f", 0.85), 0, 0.21, 0);
        ek(new R.CylinderGeometry(0.3, 0.3, 0.06, 18), mat("#a04a28", 0.85), 0, 0.42, 0);
        const y = mat("#3f7a35", 0.9);
        ek(new R.SphereGeometry(0.36, 14, 10), y, 0, 0.74, 0);
        ek(new R.SphereGeometry(0.24, 12, 8), y, 0.18, 0.95, 0.06);
        ek(new R.SphereGeometry(0.22, 12, 8), y, -0.16, 0.9, -0.1);
        break;
      }
      case "koni": {
        ek(new R.BoxGeometry(0.5, 0.04, 0.5), mat("#1d1d1d", 0.8), 0, 0.02, 0);
        ek(new R.ConeGeometry(0.22, 0.72, 18), mat("#ff6a1a", 0.6), 0, 0.4, 0);
        ek(new R.CylinderGeometry(0.115, 0.15, 0.1, 18), mat("#f4f4f4", 0.5), 0, 0.42, 0);
        break;
      }
      case "cop": {
        const md = mat("#5f6a6e", 0.45, 0.55);
        ek(new R.CylinderGeometry(0.3, 0.25, 0.85, 18), md, 0, 0.425, 0);
        ek(new R.CylinderGeometry(0.32, 0.32, 0.06, 18), md, 0, 0.88, 0);
        ek(new R.TorusGeometry(0.08, 0.015, 6, 12), md, 0, 0.93, 0);
        break;
      }
      default: {
        const md = mat("#1b1b1b", 0.85);
        for (const y of [0.12, 0.36, 0.6]) ek(new R.TorusGeometry(0.3, 0.12, 10, 22), md, (Math.random() - 0.5) * 0.06, y, 0).rotation.x = Math.PI / 2;
      }
    }
    return g;
  };
  const esyaSil = (id) => { const m = esyaM.get(id); m && (m.parent?.remove(m), esyaM.delete(id)); };

  // ---------- bölge halkaları
  const bolgeG = [];
  const bolgeYap = () => {
    const R = K.R, g = new R.Group();
    const mb = (o) => new R.MeshBasicMaterial({ transparent: true, depthWrite: false, side: R.DoubleSide, opacity: o, fog: false });
    const duvar = new R.Mesh(new R.CylinderGeometry(1, 1, 1, 72, 1, true), mb(0.2));
    const halka = new R.Mesh(new R.RingGeometry(0.93, 1, 72), mb(0.85));
    const disk = new R.Mesh(new R.CircleGeometry(1, 72), mb(0.13));
    halka.rotation.x = disk.rotation.x = -Math.PI / 2;
    duvar.renderOrder = halka.renderOrder = disk.renderOrder = 4;
    g.add(duvar, halka, disk);
    g.userData = { duvar, halka, disk };
    return g;
  };
  const bolgeCiz = (ic) => {
    const L = ic ? S.bolge || [] : [];
    while (bolgeG.length < L.length) bolgeG.push(bolgeYap());
    bolgeG.forEach((g, i) => {
      const b = L[i];
      if (!b) { g.visible = false; return; }
      g.parent !== K.Oe.s && K.Oe.s.add(g);
      g.visible = true;
      const { duvar, halka, disk } = g.userData, h = b.duvar ? 45 : 2.4;
      g.position.set(b.x, (b.y || 0) + 0.04, b.z);
      duvar.scale.set(b.r, h, b.r); duvar.position.y = h / 2;
      halka.scale.set(b.r, b.r, 1); disk.scale.set(b.r, b.r, 1);
      disk.visible = !b.duvar;
      for (const m of [duvar, halka, disk]) m.material.color.set(b.renk || "#ffffff");
      duvar.material.opacity = b.duvar ? 0.16 : 0.2 + 0.06 * Math.sin(sn() * 3);
    });
  };

  // ---------- bayraklar
  const bayrakG = { k: null, m: null };
  const bayrakYap = (t) => {
    const R = K.R, g = new R.Group();
    const direk = new R.Mesh(new R.CylinderGeometry(0.03, 0.03, 2.4, 10), new R.MeshStandardMaterial({ color: "#d8d8d8", metalness: 0.7, roughness: 0.3 }));
    direk.position.y = 1.2;
    const bez = new R.Mesh(new R.PlaneGeometry(0.95, 0.6, 8, 1), new R.MeshStandardMaterial({ color: RENK[t], roughness: 0.8, side: R.DoubleSide }));
    bez.position.set(0.48, 2.05, 0);
    const taban = new R.Mesh(new R.CylinderGeometry(0.28, 0.32, 0.08, 18), new R.MeshStandardMaterial({ color: "#2a2a2a", roughness: 0.7 }));
    taban.position.y = 0.04;
    g.add(direk, bez, taban);
    g.userData = { bez, taban, p: bez.geometry.attributes.position.array.slice() };
    return g;
  };
  const bayrakCiz = (ic) => {
    const zaman = sn();
    for (const t of ["k", "m"]) {
      const f = ic && S.bayrak.find((b) => b.t === t);
      let g = bayrakG[t];
      if (!f) { g && (g.visible = false); continue; }
      g ||= bayrakG[t] = bayrakYap(t);
      g.parent !== K.Oe.s && K.Oe.s.add(g);
      let x = f.x, y = f.y, z = f.z, tasi = 0;
      if (f.tas) {
        if (f.tas === K.A.id) { g.visible = false; continue; }
        const p = K.A.o.get(f.tas);
        if (p?.d) ((x = p.d.x), (y = p.d.y + 0.5), (z = p.d.z), (tasi = 1));
      }
      g.visible = true;
      g.position.set(x, y, z);
      g.scale.setScalar(tasi ? 0.6 : 1);
      g.userData.taban.visible = !tasi;
      g.rotation.y = zaman * 0.6;
      const a = g.userData.bez.geometry.attributes.position, p0 = g.userData.p;
      for (let i = 0; i < a.count; i++) { const px = p0[i * 3]; a.array[i * 3 + 2] = Math.sin(zaman * 6 + px * 6) * 0.06 * (px + 0.48); }
      a.needsUpdate = true;
    }
  };

  // ---------- oyuncu üstü işaretler
  let V = null;
  const isaretCiz = (ic) => {
    const hep = ic ? { ...S.isaret, ...S.ozel } : {};
    if (ic) for (const f of S.bayrak) if (f.tas) hep[f.tas] = { y: "BAYRAK", r: RENK[f.t] };
    if (ic && S.pat?.id) hep[S.pat.id] = { y: "PATATES " + Math.max(0, Math.ceil(S.pat.bit - sn())), r: "#ff7a1a" };
    const cam = K.Oe.k, cv = document.querySelector("#k"), rc = cv?.getBoundingClientRect();
    V ||= new K.R.Vector3();
    const gor = new Set();
    for (const [ids, m] of Object.entries(hep)) {
      const id = +ids, p = K.A.o.get(id);
      if (!rc || !p || id === K.A.id || !p.canli || !p.d) continue;
      V.set(p.d.x, p.d.y + 2.15, p.d.z).project(cam);
      if (V.z > 1 || V.z < -1 || Math.abs(V.x) > 1.1 || Math.abs(V.y) > 1.1) continue;
      let el = isEl.get(id);
      if (!el) { el = document.createElement("i"); el.className = "mi"; kat.appendChild(el); isEl.set(id, el); }
      el.textContent !== m.y && (el.textContent = m.y);
      el.style.setProperty("--r", m.r || "#e0452f");
      el.style.transform = `translate(${(((V.x + 1) / 2) * rc.width + rc.left) | 0}px,${(((1 - V.y) / 2) * rc.height + rc.top) | 0}px) translate(-50%,-100%)`;
      el.style.display = "";
      gor.add(id);
    }
    for (const [id, el] of isEl) gor.has(id) || (el.style.display = "none");
  };

  // ---------- kare döngüsü
  const ciz = () => {
    if (!K) return;
    dom();
    if (!kat) return;
    const ic = icinde(), z = sn();
    // karanlık / fener
    kar.style.display = ic && S.karanlik ? "block" : "none";
    if (ic && S.karanlik)
      kar.style.background = S.fener
        ? "radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 0,rgba(0,0,0,.06) 9vmin,rgba(1,2,6,.955) 26vmin)"
        : "radial-gradient(circle at 50% 50%,rgba(3,5,12,.6) 0,rgba(3,5,12,.84) 62vmin)";
    // eşya avı körlüğü
    const k = ic && S.korBit > z;
    kor.style.display = k ? "flex" : "none";
    k && (kor.innerHTML = `Eşyalar saklanıyor ${Math.ceil(S.korBit - z)}<small>Avcılar göremez ve ateş edemez</small>`);
    // rol
    const r = ic && S.rol;
    rolEl.style.display = r ? "block" : "none";
    if (r) {
      rolEl.style.setProperty("--r", r.r || "#fff");
      const b = r.ad + (S.rolBit ? " " + Math.max(0, Math.ceil(S.rolBit - z)) : "");
      rolEl.firstChild.textContent !== b && (rolEl.firstChild.textContent = b);
      rolEl.lastChild.textContent !== (r.ac || "") && (rolEl.lastChild.textContent = r.ac || "");
    }
    isaretCiz(ic);
    bolgeCiz(ic);
    bayrakCiz(ic);
    for (const id of [...esyaM.keys()]) (!ic || !S.esya[id]) && esyaSil(id);
  };
  const dongu = () => {
    requestAnimationFrame(dongu);
    try { ciz(); } catch (e) { dongu.h || ((dongu.h = 1), console.warn("PUSU_MOD", e)); }
  };

  const adlar = (a) => {
    if (!K?.A3) return;
    ad0 ||= { k: K.A3.k, m: K.A3.m };
    const y = a || ad0;
    K.A3.k = y.k; K.A3.m = y.m;
  };

  return {
    // otomatik silah veren modlarda satın alma menüsü açılmasın (sunucudaki alisYok ile aynı kural; Çark'ta raunda göre sunucu söyler)
    alisYok() {
      if (!icinde()) return false;
      const m = K.A.mod;
      if (!PUSU_MODLAR[m] || ["vip", "kral", "tepe", "bayrak"].includes(m)) return false;
      return m === "cark" ? !!S.alisYok : true;
    },
    // sıradaki skinli silahları arka planda indir + hazırla (kendi silahım öncelikli)
    onYukle(L) {
      const A = K.A, ben = [], diger = [];
      for (const [id, w, kap] of L) {
        if (!kap || !w) continue;
        if (id === A.id) ben.push([w, { ...(K.oa() || {}), ...kap }]);
        else { const q = A.o?.get?.(id); q && diger.push([w, { ...(q.kap || {}), ...kap }]); }
      }
      try { for (const [w, k] of diger) K.fs(w, k, 0); for (const [w, k] of ben) K.fs(w, k, 1, 1); } catch {}
    },
    mesaj(a, bag) {
      K = bag;
      dongu.on || ((dongu.on = 1), requestAnimationFrame(dongu));
      if (a.sifirla) S = bos();
      "adlar" in a && adlar(a.adlar);
      if ("rol" in a) ((S.rol = a.rol), (S.rolBit = a.rol?.bit ? sn() + a.rol.bit : 0));
      if (a.ben) ((S.hiz = a.ben.hiz || 1), (S.yc = a.ben.yc || 1));
      a.isaret && (S.isaret = a.isaret);
      if (a.onyukle && K.fs) PUSU_MOD.onYukle(a.onyukle);
      a.ozel && (S.ozel = a.ozel);
      a.esya && (S.esya = a.esya);
      a.bolge && (S.bolge = a.bolge);
      a.bayrak && (S.bayrak = a.bayrak);
      "alisYok" in a && (S.alisYok = a.alisYok);
      "karanlik" in a && (S.karanlik = a.karanlik);
      "fener" in a && (S.fener = a.fener);
      "kor" in a && (S.korBit = sn() + a.kor);
      a.dg && (K.A.dg = a.dg);
      if (a.skor) { K.A.skor = a.skor; try { K.w3?.(); } catch {} }
      "pat" in a && (S.pat = a.pat ? { id: a.pat.id, bit: sn() + a.pat.kalan } : null);
      try {
        a.yl && K.yl(a.yl[0], a.yl[1] || "", a.yl[2] || 2.4);
        a.en && K.en(a.en);
      } catch {}
      if (a.patla) {
        try {
          const v = new K.R.Vector3(a.patla[0], a.patla[1], a.patla[2]);
          K.ft?.patlama?.(v, 1.7);
          K.ft?.duman?.(v.clone());
          K.rt?.cal?.("elbomba", v, 1);
          globalThis.PUSU_HIS?.patla?.(v.distanceTo(K.Oe.k.position), "el");
        } catch {}
      }
    },
    hiz: () => (icinde() ? S.hiz : 1),
    yc: () => (icinde() ? S.yc : 1),
    ff: () => !!K && !!FF[K.A.mod],
    saat(A) { const d = PUSU_MODLAR[A?.mod]; return d && !d.raundlu ? d.ad : ""; },
    esya(l) {
      if (!K) return false;
      const tur = icinde() && S.esya[l.id];
      let m = esyaM.get(l.id);
      if (!tur) { m && esyaSil(l.id); return false; }
      if (!m || m.userData.tur !== tur) { m && esyaSil(l.id); m = esyaYap(tur); m.userData.tur = tur; esyaM.set(l.id, m); }
      m.parent !== K.Oe.s && K.Oe.s.add(m);
      m.visible = !!(l.canli && l.d);
      if (m.visible) { m.position.set(l.d.x, l.d.y, l.d.z); m.rotation.y = l.d.yaw || 0; }
      return true;
    },
  };
})();

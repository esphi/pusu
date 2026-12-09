/* PUSU — Efsun koleksiyonu destan bitirişleri (fantastik, 2026-12-09).
   efsun_yama.py bunu oyun.js'in başına koyar; PUSU_EBIT_OC esphi'nin bitiriş tablosuna eklenir,
   PUSU_EBIT(ctx) sahne nesnesine yayılır (ctx = Atölye bitirişleriyle aynı yardımcılar, bkz. atolye_bitiris.js).
   Kaynak parçalar: _efsun_bas.js + _efsun_on.js (atolye_bitiris.js'in ortak araçları) + _efsun_sahne.js → efsun_bitiris.js */
var PUSU_EBIT_OC = {
  f_kemikejder: { ad: "Kemik kafes", r: ["#ff5a10", "#ffc040", "#3a1004"], y: 2, tema: "ates", s: "f_kemikejder" },
  f_olummelegi: { ad: "Son hasat", r: ["#9ad8ff", "#e8f4ff", "#0a0c14"], y: 11, tema: "karanlik", s: "f_olummelegi" },
  f_cehennem: { ad: "Cehennem zinciri", r: ["#ff3a08", "#ffb030", "#1a0402"], y: 2, tema: "ates", s: "f_cehennem" },
  f_kraken: { ad: "Derinlerin çağrısı", r: ["#3affe8", "#5a1a3a", "#02141e"], y: 4, tema: "su", s: "f_kraken" },
  f_ruhfeneri: { ad: "Ruh hapsi", r: ["#5affa8", "#c8ffe0", "#0a2a14"], y: 10, tema: "karanlik", s: "f_ruhfeneri" },
  f_buzcadisi: { ad: "Kristal lanet", r: ["#b08aff", "#f0e8ff", "#2a1a6a"], y: 1, tema: "buz", s: "f_buzcadisi" },
  f_anka: { ad: "Küllerinden doğuş", r: ["#ff5a10", "#ffd040", "#7a1a10"], y: 2, tema: "ates", s: "f_anka" },
  f_yildizbuyu: { ad: "Süpernova", r: ["#ffd27a", "#b08aff", "#06051a"], y: 10, tema: "isik", s: "f_yildizbuyu" },
  f_ruhejder: { ad: "Ejderin yükselişi", r: ["#5ad8a8", "#e8fff8", "#03120e"], y: 1, tema: "su", s: "f_ruhejder" },
  f_lavejder: { ad: "Lav ejderi", r: ["#ff7a20", "#ffd060", "#120404"], y: 2, tema: "ates", s: "f_lavejder" },
  f_zombi: { ad: "Salgın", r: ["#7ac82a", "#3a4a1a", "#0a0c04"], y: 11, tema: "karanlik", s: "f_zombi" },
};

var PUSU_EBIT = (C) => {
  const { a, n, s, r, o, l, c, u, f, h, d, p, m, b, x, A, g, k, w, T, _, U, F, Y, ee, X, $, le, be, j, O } = C;
  const PI = Math.PI, TAU = PI * 2, dokular = [];
  { const es = d.son; d.son = () => { es?.(); for (const t of dokular) t.dispose(); }; }
  // ---- küçük araçlar
  const ez = (t) => (t = Math.max(0, Math.min(1, t)), t * t * (3 - 2 * t));
  const eo = (t) => (t = Math.max(0, Math.min(1, t)), 1 - (1 - t) * (1 - t));
  const ag = (geo, mat) => U(new T.Mesh(geo, mat));
  const std = (col, e = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.4, envMap: a.sh.stud, ...e });
  const fiz = (col, e = {}) => new T.MeshPhysicalMaterial({ color: col, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.75, clearcoat: 1, envMap: a.sh.stud, ...e });
  const isk = (col, op = 1, e = {}) => new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide, ...e });
  const tuval = (gen, yuk, ciz, boyut = 512) => {
    const cv = document.createElement("canvas"); cv.width = boyut; cv.height = Math.round((boyut * yuk) / gen);
    ciz(cv.getContext("2d"), cv.width, cv.height);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; dokular.push(t); return t;
  };
  const resim = (ad) => { const D0 = (PUSU_EBIT.dok ||= {}); if (!D0[ad]) { D0[ad] = new T.TextureLoader().load(`doku/bitiris/${ad}.webp`); D0[ad].colorSpace = T.SRGBColorSpace; } return D0[ad]; };
  const resimPano = (ad, boy, ek = {}) => { const m0 = ag(new T.PlaneGeometry(boy, boy), new T.MeshBasicMaterial({ map: resim(ad), transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, ...ek })); m0.renderOrder = 8; return m0; };
  const kam = () => a.sh.k.position;
  const yuz = () => Math.atan2(kam().x - s.x, kam().z - s.z); // yerel +Z kameraya baksın
  const ileri = () => w(s.x - kam().x, 0, s.z - kam().z).normalize(); // kameradan kurbana (yatay)
  const sag = () => { const i0 = ileri(); return w(-i0.z, 0, i0.x); };
  const halka = (rad, col, al = 0.5, yy = o + 0.06) => h.halka(w(s.x, yy, s.z), rad, col, al);
  const sars = (q) => a.sarsinti?.(q);
  const yukari = w(0, 1, 0);
  const cubuk = (mesh, P, Q, rad) => {
    const dv = w().subVectors(Q, P), L = dv.length() || 1e-4;
    mesh.position.copy(P).addScaledVector(dv, 0.5);
    mesh.quaternion.setFromUnitVectors(yukari, dv.divideScalar(L));
    mesh.scale.set(rad, L, rad);
  };
  const cubukGeo = () => new T.CylinderGeometry(1, 1, 1, 6);
  const parilti = () => tuval(1, 1, (cx, W, H) => {
    const gr = cx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.2, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
  }, 64);
  const isikPano = (tex, boy, renk) => {
    const m0 = ag(new T.PlaneGeometry(boy, boy), new T.MeshBasicMaterial({ map: tex, color: renk, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    m0.renderOrder = 9; return m0;
  };
  const kum = (L, renk, yogun = 1) => { for (const P of L) $(P.x, P.y, P.z, { vx: g(0.3), vy: A(0.2), vz: g(0.3), yc: 2.2, c: k(renk), s0: A(0.04, 0.022), s1: 0.02, o: A(1.4, 0.8) * yogun, isi: 0.6, boy: 0.02 }); };
  // kanatlı sürü (kelebek/kuş/güve): sol + sağ kanat (aynalı) + isteğe bağlı gövde
  const kanatGeo = () => new T.PlaneGeometry(1, 1).translate(0.5, 0, 0).rotateX(-PI / 2);
  const suru = (adet, tex, govdeMat) => {
    const mt = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: T.DoubleSide, fog: true });
    const geo = kanatGeo();
    const S0 = U(new T.InstancedMesh(geo, mt, adet)), D0 = U(new T.InstancedMesh(geo, mt, adet));
    const G0 = govdeMat ? U(new T.InstancedMesh(new T.SphereGeometry(1, 8, 6).scale(0.12, 0.12, 0.5), govdeMat, adet)) : null;
    for (const q of [S0, D0, G0]) if (q) { q.frustumCulled = false; q.count = 0; }
    const m4 = new T.Matrix4(), qt = new T.Quaternion(), e = new T.Euler(), sc = w();
    return (L, t) => {
      let i = 0;
      for (const q of L) {
        if (!(q.s > 0.001)) continue;
        const yaw = Math.atan2(q.v.x, q.v.z), pit = -Math.atan2(q.v.y, Math.hypot(q.v.x, q.v.z)) * 0.6, fl = Math.sin(t * q.hz + q.f) * 0.95 + 0.15;
        e.set(pit, yaw, fl, "YXZ"); S0.setMatrixAt(i, m4.compose(q.p, qt.setFromEuler(e), sc.set(q.s, q.s, q.s)));
        e.set(pit, yaw, -fl, "YXZ"); D0.setMatrixAt(i, m4.compose(q.p, qt.setFromEuler(e), sc.set(-q.s, q.s, q.s)));
        if (G0) { e.set(pit, yaw, 0, "YXZ"); G0.setMatrixAt(i, m4.compose(q.p, qt.setFromEuler(e), sc.set(q.s, q.s, q.s))); }
        i++;
      }
      for (const q of [S0, D0, G0]) if (q) { q.count = i; q.instanceMatrix.needsUpdate = true; }
    };
  };
  // kanat dokusu: sol kenar menteşe; üst = kuyruk, alt = baş
  const kanatT = (tur) => tuval(1, 1, (cx, W, H) => {
    if (tur === "kus") {
      cx.fillStyle = "#0c0c12";
      cx.beginPath(); cx.moveTo(0, H * 0.38); cx.quadraticCurveTo(W * 0.5, H * 0.3, W * 0.98, H * 0.5);
      for (let i = 0; i < 7; i++) { const xx = W * (0.98 - i * 0.13); cx.lineTo(xx - W * 0.03, H * 0.3 - (i < 3 ? 0 : H * 0.02)); cx.lineTo(xx - W * 0.09, H * 0.46); }
      cx.lineTo(0, H * 0.62); cx.closePath(); cx.fill();
      cx.strokeStyle = "rgba(120,110,200,.55)"; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(0, H * 0.48); cx.lineTo(W * 0.95, H * 0.5); cx.stroke();
      return;
    }
    const renk = tur === "guve" ? ["#ffffff", "#f6eaf2", "#d8c8e0"] : ["#9ae8ff", "#2a6cff", "#0a1450"];
    const kanat = (cxx, cyy, rx, ry, an) => {
      cx.save(); cx.translate(cxx, cyy); cx.rotate(an);
      const gr = cx.createRadialGradient(-rx * 0.4, 0, 0, 0, 0, rx);
      gr.addColorStop(0, renk[0]); gr.addColorStop(0.6, renk[1]); gr.addColorStop(1, renk[2]);
      cx.fillStyle = gr; cx.beginPath(); cx.ellipse(0, 0, rx, ry, 0, 0, TAU); cx.fill();
      cx.lineWidth = rx * 0.12; cx.strokeStyle = tur === "guve" ? "#e8d8ee" : "#05070c"; cx.stroke();
      if (tur !== "guve") { cx.fillStyle = "#ffffff"; for (let i = 0; i < 5; i++) { const q = (i / 4 - 0.5) * 1.6; cx.beginPath(); cx.arc(Math.cos(q) * rx * 0.86, Math.sin(q) * ry * 0.86, rx * 0.04, 0, TAU); cx.fill(); } }
      cx.restore();
    };
    kanat(W * 0.5, H * 0.66, W * 0.46, H * 0.3, 0.45);
    kanat(W * 0.38, H * 0.3, W * 0.33, H * 0.22, -0.35);
  }, 256);
  // spiral şeritler (ipek / örümcek ağı): P 0..1 ilerleme
  const sarmal = (adet, mat, tur, yar, h0, h1, kalin) => {
    const L = [];
    for (let q = 0; q < adet; q++) {
      const pts = [];
      for (let i = 0; i <= 48; i++) {
        const u0 = i / 48, an = u0 * TAU * tur + (q * TAU) / adet, rr = yar * (1 - 0.4 * F(u0, 0.78, 1)) + 0.03 * Math.sin(u0 * 23 + q);
        pts.push(w(s.x + Math.cos(an) * rr, o + h0 + u0 * (h1 - h0), s.z + Math.sin(an) * rr));
      }
      const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, kalin, 4); geo.setDrawRange(0, 0);
      L.push(ag(geo, mat));
    }
    return (P) => L.forEach((m0, q) => { const pp = Math.max(0, Math.min(1, P * 1.15 - (q * 0.15) / adet)); m0.geometry.setDrawRange(0, Math.floor(pp * 120) * 24); m0.visible = pp > 0 && P < 9; });
  };
  const hepsiGizle = (L) => { for (const q of L) q.visible = false; };
  // ---- Efsun'a özel araçlar
  const zeminT = (ciz, boyut = 512) => tuval(1, 1, (cx, W, H) => { cx.translate(W / 2, H / 2); ciz(cx, W / 2); }, boyut);
  const zeminDisk = (tex, rad, ek = {}) => {
    const mt = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, ...ek });
    const m0 = ag(new T.CircleGeometry(rad, 64).rotateX(-PI / 2), mt); m0.position.set(s.x, o + 0.03, s.z); m0.renderOrder = 3; return m0;
  };
  // kırık zemin: ortadan dışa dallanan parlak çatlaklar
  const catlakT = (renk, koyu, isik) => zeminT((cx, R) => {
    cx.beginPath(); cx.arc(0, 0, R - 2, 0, TAU); cx.clip();
    const gr0 = cx.createRadialGradient(0, 0, 0, 0, 0, R); gr0.addColorStop(0, koyu); gr0.addColorStop(0.75, koyu); gr0.addColorStop(1, "rgba(0,0,0,0)");
    cx.fillStyle = gr0; cx.fillRect(-R, -R, 2 * R, 2 * R);
    cx.lineCap = "round"; cx.lineJoin = "round"; cx.shadowColor = isik; cx.shadowBlur = 14;
    for (let i = 0; i < 22; i++) {
      let xx = 0, yy = 0, an = (i / 22) * TAU + g(0.2); cx.beginPath(); cx.moveTo(xx, yy);
      const L0 = A(1, 0.55);
      for (let q = 0; q < 10; q++) { an += g(0.5); xx += Math.cos(an) * R * 0.09 * L0; yy += Math.sin(an) * R * 0.09 * L0; cx.lineTo(xx, yy); }
      cx.strokeStyle = renk; cx.lineWidth = A(9, 3); cx.stroke();
      cx.strokeStyle = isik; cx.lineWidth = 2; cx.stroke();
    }
    const gr = cx.createRadialGradient(0, 0, 0, 0, 0, R * 0.55); gr.addColorStop(0, isik); gr.addColorStop(1, "rgba(0,0,0,0)");
    cx.globalAlpha = 0.65; cx.shadowBlur = 0; cx.fillStyle = gr; cx.fillRect(-R, -R, 2 * R, 2 * R);
  });
  // ateş parçacığı (yükselen alev)
  const alev = (x0, y0, z0, renkler, guc = 1) => $(x0, y0, z0, { vx: g(0.5), vy: A(3.2, 1.4) * guc, vz: g(0.5), yc: -0.6, c: k(renkler[(Math.random() * renkler.length) | 0]), s0: A(0.14, 0.06) * guc, s1: 0.02, o: A(0.7, 0.35), isi: 9 });
  const kor = (x0, y0, z0, renk) => $(x0, y0, z0, { vx: g(1.2), vy: A(3, 0.6), vz: g(1.2), yc: 3, c: k(renk), s0: A(0.03, 0.012), s1: 0.005, o: A(1.6, 0.7), isi: 8, boy: 0.04 });
  const toz = (renk, adet, yar = 1.2) => { for (let i = 0; i < adet; i++) { const an = A(TAU), rr = A(yar); le(s.x + Math.cos(an) * rr, o + A(0.6), s.z + Math.sin(an) * rr, renk, { s0: 0.3, s1: 1.4, a: 0.4 }); } };
  const ayir = (m0, v) => { m0.visible = v; return m0; };
  const ruhYuz = (renk) => tuval(1, 1.5, (cx, W, H) => {
    // dumandan ruh: baş + açık ağız + uzayan kuyruk
    const gr = cx.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, W * 0.48);
    gr.addColorStop(0, "rgba(230,255,240,.95)"); gr.addColorStop(0.45, renk); gr.addColorStop(1, "rgba(0,0,0,0)");
    cx.fillStyle = gr; cx.beginPath(); cx.ellipse(W / 2, H * 0.3, W * 0.36, W * 0.42, 0, 0, TAU); cx.fill();
    cx.beginPath(); cx.moveTo(W * 0.18, H * 0.34);
    cx.bezierCurveTo(W * 0.2, H * 0.7, W * 0.6, H * 0.75, W * 0.42, H * 0.99); cx.bezierCurveTo(W * 0.8, H * 0.72, W * 0.85, H * 0.6, W * 0.82, H * 0.34); cx.closePath();
    const g2 = cx.createLinearGradient(0, H * 0.3, 0, H); g2.addColorStop(0, renk); g2.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = g2; cx.fill();
    cx.fillStyle = "rgba(0,8,4,.95)";
    for (const sx of [-1, 1]) { cx.beginPath(); cx.ellipse(W / 2 + sx * W * 0.13, H * 0.27, W * 0.07, W * 0.1, sx * 0.25, 0, TAU); cx.fill(); }
    cx.beginPath(); cx.ellipse(W / 2, H * 0.44, W * 0.075, W * 0.13, 0, 0, TAU); cx.fill();
  }, 128);
  const alevT = (renkler) => { const t0 = tuval(1, 2, (cx, W, H) => {
      cx.fillStyle = "#000"; cx.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { const xx = A(W), ww = A(W * 0.12, W * 0.03), yy = A(H), hh = A(H * 0.6, H * 0.2);
        const gr = cx.createLinearGradient(0, yy + hh, 0, yy); gr.addColorStop(0, renkler[0]); gr.addColorStop(0.5, renkler[1]); gr.addColorStop(1, "rgba(0,0,0,0)");
        cx.globalAlpha = A(0.8, 0.3); cx.fillStyle = gr; cx.beginPath(); cx.ellipse(xx, yy + hh / 2, ww, hh / 2, 0, 0, TAU); cx.fill(); cx.fillRect(xx - W, yy, 0, 0); }
      const ust = cx.createLinearGradient(0, 0, 0, H); ust.addColorStop(0, "rgba(0,0,0,1)"); ust.addColorStop(0.45, "rgba(0,0,0,0)"); cx.globalAlpha = 1; cx.fillStyle = ust; cx.fillRect(0, 0, W, H);
    }, 256); t0.wrapS = T.RepeatWrapping; t0.wrapT = T.RepeatWrapping; return t0; };
  // ateş sütunu: iç içe iki açık silindir, doku yukarı akar → (t, boy, op) ile güncellenir
  const atesSutun = (rad, renkler) => {
    const L = [0, 1].map((i) => { const tx = alevT(renkler); tx.repeat.set(2 + i, 1); const m0 = ag(new T.CylinderGeometry(rad * (1 - i * 0.35), rad * (1.25 - i * 0.3), 1, 32, 1, true).translate(0, 0.5, 0), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false })); m0.position.set(s.x, o, s.z); m0.renderOrder = 8; return m0; });
    return (t, boy, op) => L.forEach((m0, i) => { m0.visible = op > 0.01 && boy > 0.01; m0.scale.set(1 + 0.04 * Math.sin(t * 19 + i), Math.max(0.001, boy), 1 + 0.04 * Math.sin(t * 17 + i)); m0.material.map.offset.y = -t * (1.4 + i * 0.7); m0.material.map.offset.x = t * 0.1 * (i ? -1 : 1); m0.material.opacity = op; m0.rotation.y = t * (i ? -0.8 : 0.5); });
  };
  const billboard = (m0) => { m0.quaternion.copy(a.sh.k.quaternion); return m0; };
  const yay = (R0, kal, renk, op) => { const m0 = ag(new T.RingGeometry(R0 - kal, R0, 64, 1, 0, 0.01), isk(renk, op)); m0.rotation.x = -PI / 2; return m0; };

  // ejder sahnesi (Ruh Ejderi / Lav Ejderi): R = renkler + vuruş eki
  const EJ_RUH = { d: ["#5ad8a8", "rgba(2,22,18,.94)", "#d8fff0"], pul: "#3aa882", pulE: "#0c4a36", pulI: 0.5, karin: "#e8f0c8", yz: "#9affd8", inci: "#e8fff8", p: ["#d8fff0", "#5ad8a8"], ses: "cam", get parca() { return u.kris; } };
  const EJ_LAV = { d: ["#ff4a0a", "rgba(20,4,2,.94)", "#ffb030"], pul: "#1a0604", pulE: "#ff3a08", pulI: 0.45, karin: "#ffb040", yz: "#ffd060", inci: "#fff0a0", p: ["#ffd060", "#ff5a10"], ses: "patla", get parca() { return u.kup; },
    vur() { EJ_LAV._s = atesSutun(0.8, ["#fff0a0", "#ff4a08"]); EJ_LAV._t = null; }, her(t) { if (!EJ_LAV._s) return; EJ_LAV._t ??= t; const q = t - EJ_LAV._t; EJ_LAV._s(t, 4 * eo(Math.min(1, q * 4)) * (1 - 0.5 * F(q, 0.9, 1.3)), 1 - F(q, 1.0, 1.5)); if (Math.random() < 0.7) kor(s.x + g(0.6), o + A(2), s.z + g(0.6), "#ffb030"); } };
  const ejderSahne = (R) => {
      R._s = null; R._t = null;
      const disk = zeminDisk(catlakT(R.d[0], R.d[1], R.d[2]), 2.3);
      const SG = 80, ARA = 0.075, kure = new T.SphereGeometry(1, 14, 10);
      const pulM = std(R.pul, { roughness: 0.22, metalness: 0.15, emissive: R.pulE, emissiveIntensity: R.pulI }), karinM = std(R.karin, { roughness: 0.55, metalness: 0 });
      const gov = U(new T.InstancedMesh(kure, pulM, SG)), karin = U(new T.InstancedMesh(kure, karinM, SG)), yz = U(new T.InstancedMesh(new T.ConeGeometry(1, 1, 4), isk(R.yz, 0.85), SG));
      for (const q of [gov, karin, yz]) q.frustumCulled = false;
      const bas = new T.Group(); U(bas);
      const kafa = new T.Mesh(new T.SphereGeometry(1, 16, 12), pulM); kafa.scale.set(0.26, 0.2, 0.44); bas.add(kafa);
      const cene = new T.Mesh(new T.SphereGeometry(1, 12, 8), karinM); cene.scale.set(0.2, 0.08, 0.36); cene.position.set(0, -0.14, 0.12); bas.add(cene);
      for (const sx of [-1, 1]) {
        const boynuz = new T.Mesh(new T.ConeGeometry(0.045, 0.5, 6), karinM); boynuz.position.set(sx * 0.13, 0.2, -0.28); boynuz.rotation.set(-1.0, 0, sx * -0.25); bas.add(boynuz);
        const goz = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), isk("#ffd84a", 1)); goz.position.set(sx * 0.17, 0.07, 0.18); bas.add(goz);
        const biyik = new T.Mesh(new T.CylinderGeometry(0.012, 0.004, 0.7, 5), isk(R.yz, 0.9)); biyik.position.set(sx * 0.2, -0.08, 0.38); biyik.rotation.set(1.2, 0, sx * 0.6); bas.add(biyik);
      }
      const inci = isikPano(parilti(), 0.9, R.inci); inci.visible = false;
      const tepe = w(s.x, o + 4.4, s.z);
      const H = (tau) => {
        if (tau <= 0) return w(s.x + 1.4, o - 0.6, s.z);
        if (tau < 1.3) { const u0 = tau / 1.3, an = u0 * 2.2 * TAU, rr = 1.45 - 0.35 * u0; return w(s.x + Math.cos(an) * rr, o - 0.6 + u0 * 3.1, s.z + Math.sin(an) * rr); }
        if (tau < 1.75) { const P0 = H(1.2999); return P0.lerp(tepe, eo((tau - 1.3) / 0.45)); }
        return w(s.x, tepe.y - ez(Math.min(1, (tau - 1.75) / 0.45)) * 7.5 - Math.max(0, tau - 2.2) * 18, s.z);
      };
      // yolu sık örnekle, yay uzunluğuyla diz: gövde hızdan bağımsız kesintisiz kalır
      const T0 = -0.35, DT = 0.0025, YP = [], YL = [0];
      for (let tau = T0; tau <= 3.2; tau += DT) YP.push(H(tau));
      for (let i = 1; i < YP.length; i++) YL.push(YL[i - 1] + YP[i].distanceTo(YP[i - 1]));
      const uzun = (tau) => { const f0 = Math.min(YP.length - 1.001, Math.max(0, (tau - T0) / DT)), i = Math.floor(f0); return YL[i] + (YL[i + 1] - YL[i]) * (f0 - i); };
      const nokta = (L) => { if (L <= 0) return YP[0].clone(); let lo = 0, hi = YL.length - 1; while (hi - lo > 1) { const md = (lo + hi) >> 1; if (YL[md] < L) lo = md; else hi = md; } const f0 = (L - YL[lo]) / Math.max(1e-6, YL[hi] - YL[lo]); return YP[lo].clone().lerp(YP[hi], Math.min(1, f0)); };
      const m4 = new T.Matrix4(), qt = new T.Quaternion(), sc = w(), ilk = w(0, 1, 0), ileriZ = w(0, 0, 1);
      let vurdu = false;
      d.guncelle = (t) => {
        disk.scale.setScalar(Math.max(0.001, eo(F(t, 0, 0.45)))); disk.rotation.y = t * 0.25; disk.material.opacity = 1 - F(t, 3.0, 3.6);
        t > 0.1 && Y(0, () => { p("bsal0", 0.8, 0.55); for (let i = 0; i < 50; i++) { const an = A(TAU); $(s.x + Math.cos(an) * 1.3, o + 0.05, s.z + Math.sin(an) * 1.3, { vx: Math.cos(an) * A(1.5), vy: A(5, 2), vz: Math.sin(an) * A(1.5), yc: 9, c: k(i % 2 ? R.p[0] : R.p[1]), s0: A(0.07, 0.03), s1: 0.02, o: A(0.9, 0.4), isi: 2 }); } });
        const th = t * 1.05 - 0.15, buyu = eo(F(t, 0.1, 0.5));
        for (let q = 0; q < SG; q++) {
          const L0 = uzun(th) - q * ARA, P = nokta(L0), Q0 = nokta(L0 + 0.03), u0 = q / SG;
          P.x += Math.sin(q * 0.35 - t * 7) * 0.04; P.y += Math.cos(q * 0.35 - t * 7) * 0.04;
          const rd = L0 <= 0.02 || P.y < o - 0.12 ? 0 : 0.2 * (1 - u0 * 0.82) * buyu * (1 + 0.06 * Math.sin(q * 1.3 + t * 9));
          const yon = Q0.sub(P); if (yon.lengthSq() < 1e-8) yon.set(0, 1, 0); yon.normalize();
          qt.setFromUnitVectors(ilk, yon);
          gov.setMatrixAt(q, m4.compose(P, qt, sc.set(rd, rd * 1.9, rd)));
          const ic = w(s.x - P.x, 0, s.z - P.z); if (ic.lengthSq() < 1e-6) ic.set(1, 0, 0); ic.normalize().multiplyScalar(rd * 0.55);
          karin.setMatrixAt(q, m4.compose(P.clone().add(ic), qt, sc.set(rd * 0.62, rd * 1.2, rd * 0.62)));
          yz.setMatrixAt(q, m4.compose(P.clone().addScaledVector(ic, -1.5).add(w(0, rd * 0.4, 0)), qt, sc.set(q % 3 ? 0 : rd * 0.3, rd * 1.1, rd * 0.3)));
        }
        gov.instanceMatrix.needsUpdate = karin.instanceMatrix.needsUpdate = yz.instanceMatrix.needsUpdate = true;
        const BP = nokta(uzun(th)), BY = nokta(uzun(th) + 0.03).sub(BP); if (BY.lengthSq() < 1e-8) BY.set(0, 1, 0);
        bas.position.copy(BP); bas.quaternion.setFromUnitVectors(ileriZ, BY.normalize()); bas.scale.setScalar(Math.max(0.001, buyu * 1.5)); bas.visible = th > 0 && BP.y > o - 0.1;
        if (bas.visible && Math.random() < 0.7) $(BP.x + g(0.2), BP.y + g(0.2), BP.z + g(0.2), { vx: g(0.5), vy: g(0.5), vz: g(0.5), yc: 2, c: k(R.p[0]), s0: A(0.07, 0.03), s1: 0.01, o: A(0.6, 0.3), isi: 6 });
        // tepede kükreme + inci
        const ik = F(t, 1.45, 1.7) * (1 - F(t, 1.95, 2.1)); inci.visible = ik > 0.01;
        if (inci.visible) { inci.position.copy(tepe).add(w(0, 0.7, 0)); billboard(inci); inci.scale.setScalar(0.4 + ik * 1.3); }
        t > 1.5 && Y(1, () => { p("bsal0", 1, 0.35); sars(0.35); m(R.p[1], 16); halka(0.9, R.yz, 0.35); });
        // kurban yeşime döner
        _.uT.value = F(t, 1.0, 1.85);
        if (!vurdu && t > 1.8 && BP.y < r.y) {
          vurdu = true; X(1); p(R.ses, 1, 0.7); p("patla", 0.7, 0.7); sars(0.7); m(R.yz, 30); halka(1.7, R.p[1], 0.5); R.vur?.();
          O(R.parca, 80, { renk: k(R.p[1]) });
          for (let i = 0; i < 160; i++) $(s.x + g(0.35), o + 0.1, s.z + g(0.35), { vx: g(1.6), vy: A(11, 4), vz: g(1.6), yc: 9.8, c: k(i % 3 ? R.p[0] : R.p[1]), s0: A(0.1, 0.04), s1: 0.02, o: A(1.3, 0.6), isi: 2 });
        }
        if (vurdu && t < 2.9 && Math.random() < 0.8) $(s.x + g(0.3), o + 0.1, s.z + g(0.3), { vx: g(0.8), vy: A(7, 3), vz: g(0.8), yc: 9.8, c: k(R.p[0]), s0: A(0.08, 0.03), s1: 0.02, o: A(0.9, 0.4), isi: 2 });
        R.her?.(t); t > 3.8 && x();
      };
  };
  return {
    // ================= Efsun: fantastik destan bitirişleri
    // 1 · Ejder Kemiği — yerden dev kaburgalar fırlar, kurbanın üstüne kapanır, içi ateşle dolar, kül olur, kemikler çöker.
    f_kemikejder() {
      const disk = zeminDisk(catlakT("#ff6a1a", "rgba(26,8,4,.92)", "#ffb040"), 2.2);
      const kemikM = std("#d8c8a4", { roughness: 0.72, metalness: 0.02, emissive: "#ff4a08", emissiveIntensity: 0 }), boğM = std("#b8a888", { roughness: 0.8, metalness: 0 });
      const sutun = atesSutun(0.75, ["#fff2a0", "#ff6a10"]);
      const geo = new T.CylinderGeometry(1, 1, 1, 7), dikGeo = new T.ConeGeometry(1, 1, 6);
      const KB = 9, SG = 9, kab = [];
      for (let i = 0; i < KB; i++) {
        const an = (i / KB) * TAU + 0.2, L = [];
        for (let q = 0; q < SG; q++) L.push({ m: ag(geo, kemikM), v: w(), dn: w(g(3), g(3), g(3)), d: 0 });
        const dik = ag(dikGeo, kemikM), bog = []; for (let q = 0; q < SG; q += 2) bog.push(ag(new T.SphereGeometry(1, 8, 6), boğM));
        kab.push({ an, L, dik, bog, gec: A(0.12) });
      }
      const omur = []; for (let q = 0; q < 7; q++) omur.push(ag(new T.SphereGeometry(1, 10, 8).scale(1, 0.7, 1), kemikM));
      const nokta = (an, R, u0) => { const rr = R * (1 - u0) ** 0.9 + 0.18 * u0, hh = Math.sin(u0 * PI * 0.5) * 2.9 + (1 - u0) * -0.3; return w(s.x + Math.cos(an) * rr, o + hh, s.z + Math.sin(an) * rr); };
      let cokus = false;
      d.guncelle = (t, dt) => {
        disk.scale.setScalar(Math.max(0.001, eo(F(t, 0, 0.35)))); disk.material.opacity = 1 - F(t, 2.8, 3.4);
        t > 0.05 && Y(0, () => { p("tuglalar", 0.7, 0.7); sars(0.5); f.toz.ekle({ x: s.x, y: o + 0.1, z: s.z, vx: 0, vy: 0.3, vz: 0, sr: 3, s0: 0.4, s1: 1.6, a: 0.5 }); });
        const R = 1.55 - 0.6 * eo(F(t, 0.85, 1.05)); // kapanış
        if (!cokus) kemikM.emissiveIntensity = 0.45 * F(t, 0.95, 1.4);
        sutun(t, 3.4 * eo(F(t, 0.95, 1.2)) * (1 - 0.6 * F(t, 2.0, 2.4)), (1 - F(t, 2.0, 2.4)) * 0.95);
        if (!cokus) for (const K of kab) {
          const P = eo(F(t, 0.15 + K.gec, 0.8 + K.gec));
          for (let q = 0; q < SG; q++) {
            const u0 = (q / SG) * P, u1 = ((q + 1) / SG) * P, A0 = nokta(K.an, R, u0), B0 = nokta(K.an, R, u1);
            const rd = 0.085 * (1 - (q / SG) * 0.8);
            K.L[q].m.visible = P > 0.02; cubuk(K.L[q].m, A0, B0, rd);
            if (q % 2 === 0) { const bq = K.bog[q / 2]; bq.visible = P > 0.02; bq.position.copy(A0); bq.scale.set(rd * 1.5, rd * 1.25, rd * 1.5); }
          }
          const uc = nokta(K.an, R, P), on = nokta(K.an, R, Math.max(0, P - 0.06));
          K.dik.visible = P > 0.05; cubuk(K.dik, on, uc.clone().addScaledVector(uc.clone().sub(on).normalize(), 0.25), 0.05);
        }
        omur.forEach((m0, q) => { const sp = eo(F(t, 0.55 + q * 0.04, 0.85 + q * 0.04)); m0.visible = !cokus && sp > 0.01; const aa = (q / 6 - 0.5) * 1.6, P0 = w(s.x + Math.cos(aa) * 0.25, o + 2.75 + Math.sin(q) * 0.05, s.z + Math.sin(aa) * 0.25); m0.position.copy(P0); m0.scale.setScalar(0.17 * sp); });
        t > 0.95 && Y(1, () => { p("tugla", 1, 0.5); p("patla", 0.6, 0.7); sars(0.6); m(c[0], 26); halka(1.6, c[0], 0.5); });
        // kafesin içi ateş
        if (t > 0.95 && t < 2.2) {
          m(c[0], 20);
          for (let i = 0; i < 5; i++) { const an = A(TAU), rr = A(0.6); alev(s.x + Math.cos(an) * rr, o + A(0.4), s.z + Math.sin(an) * rr, c, 1.3); }
          Math.random() < 0.5 && kor(s.x + g(0.8), o + A(2), s.z + g(0.8), c[1]);
          Math.random() < 0.3 && le(s.x + g(0.5), o + A(2.8, 1), s.z + g(0.5), [0.2, 0.08, 0.03], { s0: 0.3, s1: 1.2, a: 0.35 });
        }
        _.uT.value = F(t, 1.0, 1.9);
        t > 1.95 && Y(2, () => { X(1); O(u.kup, 70, { renk: k(Math.random() < 0.6 ? "#1a0a06" : "#3a2010") }); m(c[1], 30); });
        // çöküş: kemik parçaları düşer
        t > 2.25 && Y(3, () => { cokus = true; p("tuglalar", 0.6, 1.3); sars(0.4); for (const K of kab) { for (const q of K.L) q.v.set(g(1.2), A(1.5), g(1.2)); K.dik.visible = false; for (const bq of K.bog) bq.visible = false; } kemikM.color.set("#3a2e22"); kemikM.emissiveIntensity = 0.15; omur.forEach((q) => (q.visible = false)); });
        if (cokus) for (const K of kab) for (const q of K.L) {
          q.v.y -= 9.8 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.dn.x * dt; q.m.rotation.z += q.dn.z * dt;
          if (q.m.position.y < o + 0.05) { q.m.position.y = o + 0.05; q.v.multiplyScalar(0.3); q.v.y = Math.abs(q.v.y) * 0.4; }
          q.m.scale.multiplyScalar(t > 2.9 ? 0.9 : 1);
        }
        t > 3.5 && x();
      };
    },

    // 2 · Ölüm Meleği — karanlık çöker, arkada kukuletalı gölge belirir, dev tırpan savrulur, kurbanın ruhu çekilir, beden gölgeye döner.
    f_olummelegi() {
      const sis = zeminDisk(zeminT((cx, R) => { const gr = cx.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, "rgba(6,10,20,.9)"); gr.addColorStop(0.6, "rgba(10,18,36,.6)"); gr.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = gr; cx.fillRect(-R, -R, 2 * R, 2 * R); }), 3.2);
      const melekT = tuval(1, 1.6, (cx, W, H) => {
        // kukuletalı pelerin silueti: yırtık etek, boşlukta iki göz
        const gr = cx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(4,6,12,1)"); gr.addColorStop(0.75, "rgba(8,10,20,.95)"); gr.addColorStop(1, "rgba(8,10,20,0)");
        cx.fillStyle = gr; cx.beginPath(); cx.moveTo(W * 0.5, H * 0.02);
        cx.bezierCurveTo(W * 0.78, H * 0.02, W * 0.84, H * 0.2, W * 0.8, H * 0.3); cx.bezierCurveTo(W * 0.98, H * 0.45, W * 0.96, H * 0.75, W * 0.92, H * 0.96);
        for (let i = 0; i < 9; i++) { const xx = W * (0.92 - (i + 0.5) * 0.093); cx.lineTo(xx, H * (0.82 + (i % 2) * 0.16)); }
        cx.lineTo(W * 0.06, H * 0.96); cx.bezierCurveTo(W * 0.04, H * 0.75, W * 0.02, H * 0.45, W * 0.2, H * 0.3); cx.bezierCurveTo(W * 0.16, H * 0.2, W * 0.22, H * 0.02, W * 0.5, H * 0.02); cx.fill();
        cx.fillStyle = "#000"; cx.beginPath(); cx.ellipse(W * 0.5, H * 0.17, W * 0.16, H * 0.1, 0, 0, TAU); cx.fill();
        cx.shadowColor = "#9ad8ff"; cx.shadowBlur = 18; cx.fillStyle = "#d8f4ff";
        for (const sx of [-1, 1]) { cx.beginPath(); cx.ellipse(W * 0.5 + sx * W * 0.06, H * 0.17, W * 0.028, H * 0.012, sx * 0.3, 0, TAU); cx.fill(); }
        cx.shadowBlur = 0; cx.strokeStyle = "rgba(140,170,220,.25)"; cx.lineWidth = 3;
        for (let i = 0; i < 6; i++) { cx.beginPath(); cx.moveTo(W * (0.3 + i * 0.08), H * 0.34); cx.quadraticCurveTo(W * (0.28 + i * 0.09), H * 0.6, W * (0.26 + i * 0.1), H * 0.9); cx.stroke(); }
      }, 256);
      const melek = ag(new T.PlaneGeometry(2.1, 3.36), new T.MeshBasicMaterial({ map: melekT, transparent: true, depthWrite: false, fog: false, opacity: 0, side: T.DoubleSide }));
      melek.renderOrder = 7;
      // tırpan: sap + hilal bıçak (Shape)
      const tirpan = new T.Group(); U(tirpan);
      const sap = new T.Mesh(new T.CylinderGeometry(0.03, 0.035, 2.6, 8), std("#1a1410", { roughness: 0.7, metalness: 0.1 })); sap.position.y = 1.3; tirpan.add(sap);
      const sh = new T.Shape(); sh.moveTo(0, 0.08); sh.quadraticCurveTo(0.9, 0.6, 1.9, -0.35); sh.quadraticCurveTo(1.0, 0.05, 0, -0.22); sh.closePath();
      const bicak = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.015, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 24 }), std("#7a8698", { roughness: 0.12, metalness: 1, emissive: "#2a5ad0", emissiveIntensity: 0.15 }));
      bicak.position.set(0, 2.55, 0); tirpan.add(bicak);
      for (const yy of [2.5, 2.2]) { const hk = new T.Mesh(new T.TorusGeometry(0.045, 0.012, 6, 12), std("#c8d4e4", { metalness: 1, roughness: 0.2 })); hk.position.y = yy; hk.rotation.x = PI / 2; tirpan.add(hk); }
      tirpan.visible = false;
      tirpan.scale.setScalar(1.25);
      const ruh = isikPano(parilti(), 0.9, "#9ad8ff"); ruh.visible = false;
      const arka = () => w(s.x, o, s.z).addScaledVector(ileri(), 1.1);
      const taban = new T.Matrix4(), qb = new T.Quaternion(), qr = new T.Quaternion();
      d.guncelle = (t, dt) => {
        sis.scale.setScalar(Math.max(0.001, eo(F(t, 0, 0.6)))); sis.material.opacity = 1 - F(t, 2.9, 3.5);
        if (t < 2.6 && Math.random() < 0.5) le(s.x + g(1.6), o + A(0.5), s.z + g(1.6), [0.03, 0.04, 0.08], { s0: 0.5, s1: 1.8, a: 0.45 });
        const B = arka(); melek.position.set(B.x, o + 1.68 + Math.sin(t * 2.2) * 0.05 + (1 - eo(F(t, 0.2, 0.9))) * -0.6, B.z);
        melek.rotation.y = yuz(); melek.material.opacity = eo(F(t, 0.2, 0.8)) * (1 - F(t, 2.6, 3.3)); melek.scale.set(1.25 + 0.04 * Math.sin(t * 5), 1.25, 1);
        t > 0.2 && Y(0, () => { p("bsal0", 0.7, 0.6); m("#3a6aff", 8); });
        // tırpan: meleğin elinde, ekran düzleminde (kameraya dik) yukarıdan aşağı dev yay
        const S0 = sag(), I0 = ileri(), K0 = I0.clone().negate();
        taban.makeBasis(S0, yukari, K0); qb.setFromRotationMatrix(taban);
        const kal = eo(F(t, 0.55, 0.95)), sv = ez(F(t, 0.98, 1.3));
        const aci = 0.9 + kal * 0.5 - sv * 3.3; // havaya kalkar, sonra savrulur
        qr.setFromAxisAngle(K0, aci); tirpan.quaternion.copy(qr).multiply(qb);
        const el = w(B.x, o + 1.55, B.z).addScaledVector(K0, 0.55).addScaledVector(S0, -0.35);
        tirpan.position.copy(el).addScaledVector(w(0, 1.3 * 1.25, 0).applyQuaternion(tirpan.quaternion), -1);
        tirpan.visible = t > 0.45 && t < 2.6; bicak.material.emissiveIntensity = 0.15 + 0.9 * F(t, 0.9, 1.0) * (1 - F(t, 1.3, 1.6));
        // iz: savruluş boyunca bıçak ağzından soğuk mavi kıvılcım şeridi
        if (sv > 0.02 && sv < 0.995) {
          tirpan.updateMatrixWorld(true);
          for (let i = 0; i < 7; i++) { const u0 = A(1), P = w(0.3 + u0 * 1.6, 2.55 + 0.08 + Math.sin(u0 * PI) * 0.18 - u0 * 0.3, 0).applyMatrix4(tirpan.matrixWorld); $(P.x, P.y, P.z, { vx: g(0.2), vy: g(0.2), vz: g(0.2), yc: 0, c: k(i % 3 ? "#d8f4ff" : "#4a8aff"), s0: A(0.07, 0.035), s1: 0.005, o: A(0.45, 0.25), isi: 9 }); }
        }
        t > 1.17 && Y(1, () => { p("cam", 1, 0.75); p("et", 1, 0.8); sars(0.55); m("#9ad8ff", 30); halka(1.4, "#9ad8ff", 0.45); for (let i = 0; i < 40; i++) $(r.x, r.y, r.z, { vx: S0.x * A(6, 2) + g(1), vy: g(1.5), vz: S0.z * A(6, 2) + g(1), yc: 1, c: k(i % 3 ? "#d8f4ff" : "#4a8aff"), s0: A(0.05, 0.02), s1: 0.01, o: A(0.6, 0.3), isi: 9, boy: 0.12 }); });
        // ruh çekilir: göğüsten yukarı, meleğe doğru süzülür
        const rp = F(t, 1.25, 2.4); ruh.visible = rp > 0 && rp < 1;
        if (ruh.visible) {
          const P = w().lerpVectors(r, w(B.x, o + 3.2, B.z), ez(rp)); P.x += Math.sin(rp * 9) * 0.25 * (1 - rp); ruh.position.copy(P); billboard(ruh); ruh.scale.setScalar(1.2 - rp * 0.8);
          for (let i = 0; i < 3; i++) $(P.x, P.y, P.z, { vx: g(0.3), vy: -A(0.6), vz: g(0.3), yc: 0, c: k("#bfe6ff"), s0: A(0.05, 0.02), s1: 0.005, o: A(0.6, 0.3), isi: 9 });
        }
        _.uT.value = F(t, 1.2, 1.5); _.uZ.value = F(t, 1.3, 2.4) * 1.5;
        t > 2.3 && Y(2, () => { X(1); O(u.kup, 60, { renk: k("#0a0c14") }); p("bsap", 0.6, 0.6); });
        // kara tüyler
        if (t > 0.4 && t < 2.8 && Math.random() < 0.6) $(s.x + g(2), o + A(3.2, 2), s.z + g(2), { vx: g(0.4), vy: -A(0.6, 0.2), vz: g(0.4), yc: 0.2, c: k("#0a0a10"), s0: A(0.07, 0.04), s1: 0.03, o: A(1.6, 0.9), isi: 0, boy: 0.1 });
        t > 3.6 && x();
      };
    },

    // 3 · Cehennem Ocağı — zemin lav çemberine döner, kızgın zincirler fırlayıp kurbanı bağlar, alev sütunu, zincirler onu yere çeker.
    f_cehennem() {
      const disk = zeminDisk(catlakT("#ff4a0a", "rgba(20,4,2,.94)", "#ffb030"), 2.0);
      const halkaM = std("#1a1614", { roughness: 0.42, metalness: 0.9, emissive: "#ff2a04", emissiveIntensity: 0.1 });
      const linkGeo = new T.TorusGeometry(0.11, 0.032, 8, 14).scale(1, 1.45, 1);
      const sutun = atesSutun(0.7, ["#fff0a0", "#ff4a08"]);
      const ZN = 6, HL = 20, zin = [];
      const hedefler = () => [r, w(r.x, r.y - 0.35, r.z), w(s.x, o + 0.5, s.z), w(r.x, r.y + 0.25, r.z)];
      for (let i = 0; i < ZN; i++) {
        const an = (i / ZN) * TAU + 0.3, L = [];
        for (let q = 0; q < HL; q++) L.push(ag(linkGeo, halkaM));
        zin.push({ an, L, gec: i * 0.04, h: i % 4 });
      }
      const qa = new T.Quaternion(), zx = w(0, 0, 1);
      d.guncelle = (t) => {
        disk.scale.setScalar(Math.max(0.001, eo(F(t, 0, 0.3)))); disk.material.opacity = 1 - F(t, 2.9, 3.4);
        disk.material.color.setScalar(1 - 0.7 * F(t, 2.4, 3.2));
        t > 0.02 && Y(0, () => { p("patla", 0.5, 1.6); sars(0.45); for (let i = 0; i < 30; i++) kor(s.x + g(1.4), o + 0.05, s.z + g(1.4), c[i % 2]); });
        const H = hedefler(), cek = F(t, 1.75, 2.15);
        halkaM.emissiveIntensity = 0.1 + 1.5 * F(t, 0.7, 1.5);
        sutun(t, 3.6 * eo(F(t, 0.8, 1.05)) * (1 - 0.5 * F(t, 1.95, 2.3)), (1 - F(t, 2.0, 2.4)) * 0.9);
        for (const Z of zin) {
          const P = eo(F(t, 0.2 + Z.gec, 0.6 + Z.gec)) * (1 - cek);
          const B0 = w(s.x + Math.cos(Z.an) * 1.7, o - 0.05, s.z + Math.sin(Z.an) * 1.7);
          const E = H[Z.h].clone(); E.y -= cek * 1.5;
          const sal = (1 - F(t, 0.6, 0.9)) * 0.5; // fırlarken dalgalı, gerilince düz
          for (let q = 0; q < HL; q++) {
            const u0 = (q / HL) * P, m0 = Z.L[q];
            m0.visible = P > 0.02 && u0 < P;
            const pos = w().lerpVectors(B0, E, u0); pos.y += Math.sin(u0 * PI) * (0.6 + sal) * (1 - F(t, 0.8, 1.0) * 0.8);
            const nx = w().lerpVectors(B0, E, u0 + 0.02); nx.y += Math.sin((u0 + 0.02) * PI) * (0.6 + sal) * (1 - F(t, 0.8, 1.0) * 0.8);
            m0.position.copy(pos); qa.setFromUnitVectors(zx, nx.sub(pos).normalize()); m0.quaternion.copy(qa); m0.rotateZ(q % 2 ? PI / 2 : 0); m0.rotateY(PI / 2);
          }
        }
        t > 0.62 && Y(1, () => { p("tugla", 1, 0.5); sars(0.5); m(c[0], 22); });
        if (t > 0.8 && t < 2.1) {
          m(c[0], 24);
          for (let i = 0; i < 7; i++) { const an = A(TAU), rr = A(0.5); alev(s.x + Math.cos(an) * rr, o + A(0.3), s.z + Math.sin(an) * rr, c, 1.6); }
          Math.random() < 0.6 && kor(s.x + g(1), o + A(2.5), s.z + g(1), c[1]);
        }
        _.uT.value = F(t, 0.85, 1.9);
        t > 1.95 && Y(2, () => {
          X(1); p("patla", 1, 0.7); sars(0.6); m(c[1], 36); halka(1.8, c[0], 0.55);
          for (let i = 0; i < 90; i++) $(s.x + g(0.4), o + 0.2, s.z + g(0.4), { vx: g(2.5), vy: A(9, 4), vz: g(2.5), yc: 9, c: k(c[i % 2]), s0: A(0.12, 0.05), s1: 0.02, o: A(1.1, 0.6), isi: 9 });
          O(u.damla, 60, { renk: k(c[(Math.random() * 2) | 0]) });
        });
        t > 2.1 && Math.random() < 0.4 && le(s.x + g(1), o + A(1.5), s.z + g(1), [0.12, 0.08, 0.06], { s0: 0.3, s1: 1.4, a: 0.4 });
        t > 3.5 && x();
      };
    },

    // 4 · Kraken — zemin karanlık suya döner, dipte dev göz açılır, dokunaçlar kurbanı sarıp derinlere çeker.
    f_kraken() {
      const suT = zeminT((cx, R) => {
        cx.beginPath(); cx.arc(0, 0, R - 2, 0, TAU); cx.clip();
        const gr = cx.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, "rgba(2,14,24,.97)"); gr.addColorStop(0.7, "rgba(6,40,60,.9)"); gr.addColorStop(1, "rgba(10,80,100,0)");
        cx.fillStyle = gr; cx.fillRect(-R, -R, 2 * R, 2 * R);
        cx.strokeStyle = "rgba(120,230,230,.35)"; cx.lineWidth = 3;
        for (let i = 1; i < 9; i++) { cx.beginPath(); cx.arc(g(6), g(6), (R * i) / 9, 0, TAU); cx.stroke(); }
      });
      const su = zeminDisk(suT, 2.4);
      const gozT = tuval(1, 1, (cx, W, H) => {
        const gr = cx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); gr.addColorStop(0, "#fff6a0"); gr.addColorStop(0.35, "#ffb21a"); gr.addColorStop(0.8, "#7a2a00"); gr.addColorStop(1, "rgba(0,0,0,0)");
        cx.fillStyle = gr; cx.beginPath(); cx.arc(W / 2, H / 2, W / 2, 0, TAU); cx.fill();
        cx.fillStyle = "#050200"; cx.beginPath(); cx.ellipse(W / 2, H / 2, W * 0.07, H * 0.4, 0, 0, TAU); cx.fill();
        cx.fillStyle = "rgba(255,255,255,.8)"; cx.beginPath(); cx.arc(W * 0.42, H * 0.36, W * 0.05, 0, TAU); cx.fill();
      }, 256);
      const goz = ag(new T.PlaneGeometry(1.4, 1.4).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: gozT, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, blending: T.AdditiveBlending }));
      goz.position.set(s.x, o + 0.04, s.z); goz.renderOrder = 4;
      const DK = 7, SG = 34, kure = new T.SphereGeometry(1, 12, 8);
      const etM = std("#5a1a3a", { roughness: 0.32, metalness: 0.15, emissive: "#14040c" }), vantM = std("#f0c8b0", { roughness: 0.5, metalness: 0 });
      const gov = U(new T.InstancedMesh(kure, etM, DK * SG)), vant = U(new T.InstancedMesh(kure, vantM, DK * SG)), isl = U(new T.InstancedMesh(kure, isk("#3affe8", 0.9), DK * SG));
      for (const q of [gov, vant, isl]) q.frustumCulled = false;
      const DKL = []; for (let i = 0; i < DK; i++) DKL.push({ an: (i / DK) * TAU + g(0.2), f: A(TAU), gec: A(0.25), yon: i % 2 ? 1 : -1 });
      const m4 = new T.Matrix4(), qt = new T.Quaternion(), sc = w(), ilk = w(0, 1, 0);
      const yol = (D, u0, t, boy, sar, dib) => {
        const an = D.an + u0 * (0.6 + sar * 2.6) * D.yon, rr = 1.25 * (1 - u0) ** 1.2 + (0.32 + 0.05 * Math.sin(u0 * 12)) * u0 * (sar > 0.3 ? 1 : 1 + (0.3 - sar) * 4);
        const dal = Math.sin(u0 * 7 - t * 6 + D.f) * 0.12 * (1 - sar);
        return w(s.x + Math.cos(an + dal) * rr, o - dib + u0 * boy, s.z + Math.sin(an + dal) * rr);
      };
      d.guncelle = (t) => {
        su.scale.setScalar(Math.max(0.001, eo(F(t, 0, 0.4)))); su.rotation.y = t * 0.3; su.material.opacity = 1 - F(t, 2.9, 3.5);
        const ac = F(t, 0.35, 0.7) * (1 - F(t, 2.3, 2.7)); goz.scale.set(Math.max(0.001, ac), 1, Math.max(0.001, ac * 0.9)); goz.rotation.y = yuz() + PI / 2; goz.material.opacity = ac;
        t > 0.05 && Y(0, () => { p("bsal0", 0.8, 0.5); for (let i = 0; i < 40; i++) { const an = A(TAU); $(s.x + Math.cos(an) * 1.2, o + 0.05, s.z + Math.sin(an) * 1.2, { vx: Math.cos(an) * A(2), vy: A(4, 1.5), vz: Math.sin(an) * A(2), yc: 9, c: k(i % 2 ? "#bff8ff" : "#4ad0e0"), s0: A(0.06, 0.03), s1: 0.02, o: A(0.8, 0.4), isi: 2 }); } });
        const sar = eo(F(t, 0.9, 1.5)), cek = ez(F(t, 1.8, 2.35));
        let n0 = 0;
        for (const D of DKL) {
          const boy = 2.7 * eo(F(t, 0.2 + D.gec, 0.9 + D.gec)) * (1 - cek * 0.2), dib = cek * 2.8;
          for (let q = 0; q < SG; q++) {
            const u0 = q / SG, P = yol(D, u0, t, boy, sar, dib), Q0 = yol(D, u0 + 1 / SG, t, boy, sar, dib), rd = boy < 0.02 || P.y < o - 0.1 ? 0 : 0.17 * (1 - u0 * 0.88);
            qt.setFromUnitVectors(ilk, Q0.clone().sub(P).normalize());
            gov.setMatrixAt(n0, m4.compose(P, qt, sc.set(rd, rd * 1.6, rd)));
            const ic = w(s.x - P.x, 0, s.z - P.z).normalize().multiplyScalar(rd * 0.75), V0 = P.clone().add(ic);
            vant.setMatrixAt(n0, m4.compose(V0, qt, sc.set(q % 2 ? 0 : rd * 0.38, rd * 0.2, rd * 0.38)));
            isl.setMatrixAt(n0, m4.compose(P.clone().sub(ic), qt, sc.setScalar(q % 3 ? 0 : rd * 0.22)));
            n0++;
          }
        }
        gov.instanceMatrix.needsUpdate = vant.instanceMatrix.needsUpdate = isl.instanceMatrix.needsUpdate = true;
        t > 0.95 && Y(1, () => { p("et", 1, 0.9); sars(0.5); });
        t > 1.4 && Y(2, () => { p("et", 1, 0.8); sars(0.4); m("#3affe8", 18); });
        if (t > 0.3 && t < 2.4 && Math.random() < 0.6) { const an = A(TAU); $(s.x + Math.cos(an) * A(1.4), o + 0.05, s.z + Math.sin(an) * A(1.4), { vx: g(0.6), vy: A(3, 1), vz: g(0.6), yc: 9, c: k("#bff8ff"), s0: A(0.05, 0.02), s1: 0.01, o: A(0.6, 0.3), isi: 1 }); }
        _.uT.value = F(t, 1.0, 1.9);
        t > 1.95 && Y(3, () => {
          X(1); p("patla", 0.6, 0.6); sars(0.6); halka(1.5, "#4ad0e0", 0.5);
          for (let i = 0; i < 120; i++) $(s.x + g(0.4), o + 0.1, s.z + g(0.4), { vx: g(2.2), vy: A(8, 3), vz: g(2.2), yc: 9.8, c: k(i % 3 ? "#e8ffff" : "#4ad0e0"), s0: A(0.09, 0.04), s1: 0.02, o: A(1.1, 0.6), isi: 2 });
        });
        t > 3.6 && x();
      };
    },

    // 5 · Ruh Feneri — yeşil ruh alevi, etrafta çığlık atan ruhlar, gökten fener iner, kurbanın ruhu fenere hapsolur.
    f_ruhfeneri() {
      const yesil = ["#5affa8", "#c8ffe0", "#1ad870"];
      const disk = zeminDisk(zeminT((cx, R) => { const gr = cx.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, "rgba(90,255,168,.55)"); gr.addColorStop(0.5, "rgba(10,60,30,.6)"); gr.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = gr; cx.fillRect(-R, -R, 2 * R, 2 * R); cx.strokeStyle = "rgba(160,255,200,.7)"; cx.lineWidth = 4; for (const k0 of [0.55, 0.8]) { cx.beginPath(); cx.arc(0, 0, R * k0, 0, TAU); cx.stroke(); } }), 2.0, { blending: T.AdditiveBlending });
      const fener = new T.Group(); U(fener);
      const demir = std("#1c1a16", { roughness: 0.45, metalness: 0.9 }), pirinc = std("#b88a3a", { roughness: 0.3, metalness: 1 });
      const ek = (g0, mt, y0, rx = 0) => { const m0 = new T.Mesh(g0, mt); m0.position.y = y0; m0.rotation.x = rx; fener.add(m0); return m0; };
      ek(new T.ConeGeometry(0.42, 0.35, 8), demir, 0.62); ek(new T.TorusGeometry(0.12, 0.025, 6, 16), pirinc, 0.88);
      ek(new T.TorusGeometry(0.36, 0.03, 6, 24), pirinc, 0.44, PI / 2); ek(new T.TorusGeometry(0.36, 0.03, 6, 24), pirinc, -0.44, PI / 2);
      ek(new T.CylinderGeometry(0.38, 0.3, 0.12, 8), demir, -0.52);
      for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU, m0 = ek(new T.CylinderGeometry(0.018, 0.018, 0.9, 5), demir, 0); m0.position.x = Math.cos(an) * 0.35; m0.position.z = Math.sin(an) * 0.35; }
      const ic = new T.Mesh(new T.SphereGeometry(0.26, 16, 12), isk("#5affa8", 0.9)); fener.add(ic);
      const hale = isikPano(parilti(), 2.2, "#5affa8");
      const ruhT = ruhYuz("rgba(90,255,168,.85)"), RUH = [];
      for (let i = 0; i < 7; i++) { const m0 = ag(new T.PlaneGeometry(0.55, 0.82), new T.MeshBasicMaterial({ map: ruhT, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide, opacity: 0 })); m0.renderOrder = 9; RUH.push({ m: m0, an: (i / 7) * TAU, h: A(1.8, 0.4), hz: A(2.4, 1.5) }); }
      d.guncelle = (t) => {
        disk.scale.setScalar(Math.max(0.001, eo(F(t, 0, 0.35)))); disk.material.opacity = 1 - F(t, 2.6, 3.2);
        t > 0.02 && Y(0, () => { p("elektrik", 1, 0.8); m(yesil[0], 18); });
        if (t < 2.2) for (let i = 0; i < 4; i++) { const an = A(TAU), rr = A(1.0, 0.3); alev(s.x + Math.cos(an) * rr, o + 0.05, s.z + Math.sin(an) * rr, yesil, 0.9); }
        // fener iner, sallanır, sonunda yükselir
        const in0 = eo(F(t, 0.3, 0.9)), cik = F(t, 2.3, 3.2);
        fener.position.set(s.x, o + 4.4 - in0 * 1.5 + cik * cik * 3, s.z); fener.rotation.z = Math.sin(t * 3) * 0.12; fener.rotation.y = t * 0.6;
        fener.scale.setScalar(1 + 0.12 * F(t, 1.9, 2.05) * (1 - F(t, 2.05, 2.4)));
        hale.position.copy(fener.position); billboard(hale); hale.material.opacity = 0.55 + 0.45 * F(t, 1.9, 2.1) * (1 - F(t, 2.1, 2.6)) - cik * 0.5;
        ic.scale.setScalar(0.8 + 0.25 * Math.sin(t * 13) + F(t, 1, 2) * 0.5);
        if (t < 3) m(yesil[0], 10 + 20 * F(t, 1.9, 2.05) * (1 - F(t, 2.05, 2.6)));
        // ruh çekimi
        if (t > 0.9 && t < 2.0) for (const P of ee(12).slice(0, 5)) { const dv = w().subVectors(fener.position, P); $(P.x, P.y, P.z, { vx: dv.x * 1.6 + g(0.3), vy: dv.y * 1.6, vz: dv.z * 1.6 + g(0.3), yc: 0, c: k(yesil[(Math.random() * 2) | 0]), s0: A(0.07, 0.03), s1: 0.01, o: A(0.6, 0.4), isi: 9, boy: 0.08 }); }
        _.uT.value = F(t, 0.9, 2.0);
        t > 1.95 && Y(1, () => { X(1); p("cam", 1, 1.1); p("bsap", 0.7, 0.9); sars(0.45); halka(1.2, yesil[0], 0.4); });
        // çığlık atan ruhlar dönerek yükselir, sonra fenere dalar
        for (const R0 of RUH) {
          const dal = ez(F(t, 1.6, 2.0)), aa = R0.an + t * R0.hz;
          const P = w(s.x + Math.cos(aa) * 1.25, o + R0.h + Math.sin(t * 3 + R0.an) * 0.15, s.z + Math.sin(aa) * 1.25).lerp(fener.position, dal);
          R0.m.position.copy(P); billboard(R0.m); R0.m.material.opacity = F(t, 0.3, 0.7) * (1 - F(t, 1.85, 2.0)); R0.m.scale.setScalar(1 - dal * 0.7 + 0.08 * Math.sin(t * 17 + R0.an));
        }
        if (t > 2.0 && t < 3.2 && Math.random() < 0.5) kor(fener.position.x + g(0.3), fener.position.y - 0.4, fener.position.z + g(0.3), yesil[0]);
        t > 3.5 && x();
      };
    },

    // 6 · Buz Cadısı — yerde büyü çemberi, mor kristaller kurbanı yutar, dikenli buz dalgası, kristal heykel tuzla buz olur.
    f_buzcadisi() {
      const mor = ["#b08aff", "#f0e8ff", "#6a4aff"];
      const muhurT = zeminT((cx, R) => {
        cx.strokeStyle = "#c8a8ff"; cx.shadowColor = "#9a6aff"; cx.shadowBlur = 12; cx.lineWidth = 5;
        for (const k0 of [0.95, 0.82, 0.42]) { cx.beginPath(); cx.arc(0, 0, R * k0, 0, TAU); cx.stroke(); }
        cx.lineWidth = 3; cx.beginPath();
        for (let i = 0; i <= 7; i++) { const an = ((i * 3) % 7) / 7 * TAU - PI / 2; const xx = Math.cos(an) * R * 0.82, yy = Math.sin(an) * R * 0.82; i ? cx.lineTo(xx, yy) : cx.moveTo(xx, yy); }
        cx.stroke();
        for (let i = 0; i < 28; i++) { const an = (i / 28) * TAU; cx.beginPath(); cx.moveTo(Math.cos(an) * R * 0.86, Math.sin(an) * R * 0.86); cx.lineTo(Math.cos(an) * R * (i % 2 ? 0.91 : 0.94), Math.sin(an) * R * (i % 2 ? 0.91 : 0.94)); cx.stroke(); }
        for (let i = 0; i < 7; i++) { const an = (i / 7) * TAU - PI / 2; cx.beginPath(); cx.arc(Math.cos(an) * R * 0.62, Math.sin(an) * R * 0.62, R * 0.06, 0, TAU); cx.stroke(); }
      });
      const muhur = zeminDisk(muhurT, 2.1, { blending: T.AdditiveBlending, color: "#d8c0ff" });
      const kM = fiz("#c8b0ff", { opacity: 0.82, emissive: "#5a2aff", emissiveIntensity: 0.4, flatShading: true });
      const kGeo = new T.OctahedronGeometry(1, 0).scale(0.45, 1.6, 0.45), KR = [];
      for (let i = 0; i < 14; i++) { const an = (i / 14) * TAU + g(0.2), rr = A(0.55, 0.25), m0 = ag(kGeo, kM); m0.position.set(s.x + Math.cos(an) * rr, o, s.z + Math.sin(an) * rr); m0.rotation.set(g(0.5), A(TAU), -Math.cos(an) * 0.35); KR.push({ m: m0, boy: A(0.65, 0.35), gec: A(0.5) + 0.25 }); }
      const govK = ee(16).map((P) => { const m0 = ag(kGeo, kM); m0.position.copy(P); m0.rotation.set(g(1.5), A(TAU), g(1.5)); return { m: m0, boy: A(0.16, 0.08), gec: A(0.4) + 0.7 }; });
      const dGeo = new T.ConeGeometry(0.16, 1, 5).translate(0, 0.5, 0), DIK = [];
      for (let i = 0; i < 26; i++) { const an = (i / 26) * TAU + g(0.1), m0 = ag(dGeo, kM); const rr = A(2.6, 1.3); m0.position.set(s.x + Math.cos(an) * rr, o - 0.05, s.z + Math.sin(an) * rr); m0.quaternion.setFromUnitVectors(yukari, w(Math.cos(an) * 0.6, 1, Math.sin(an) * 0.6).normalize()); DIK.push({ m: m0, rr, boy: A(1.3, 0.6) }); }
      const hepsi = [...KR, ...govK].map((q) => q.m).concat(DIK.map((q) => q.m));
      d.guncelle = (t) => {
        muhur.scale.setScalar(Math.max(0.001, eo(F(t, 0, 0.45)))); muhur.rotation.y = t * 0.8; muhur.material.opacity = 1 - F(t, 2.4, 3.1);
        t > 0.02 && Y(0, () => { p("bsal0", 0.7, 1.2); m(mor[0], 14); });
        if (t < 1.7) m(mor[0], 12);
        if (t > 0.1 && t < 1.7 && Math.random() < 0.7) { const an = A(TAU); $(s.x + Math.cos(an) * 1.75, o + 0.05, s.z + Math.sin(an) * 1.75, { vx: 0, vy: A(3, 1.5), vz: 0, yc: -0.5, c: k(mor[(Math.random() * 2) | 0]), s0: A(0.04, 0.02), s1: 0.01, o: A(0.9, 0.5), isi: 9, boy: 0.15 }); }
        for (const K of KR) { const P = eo(F(t, K.gec, K.gec + 0.35)); K.m.scale.set(P, P * K.boy, P); K.m.visible = P > 0.01 && t < 1.78; }
        for (const K of govK) { const P = eo(F(t, K.gec, K.gec + 0.3)); K.m.scale.setScalar(Math.max(0.001, P * K.boy)); K.m.visible = P > 0.01 && t < 1.78; }
        t > 0.3 && Y(1, () => p("cam", 0.8, 1.2));
        // dikenli buz dalgası dışa doğru
        const dalga = F(t, 1.05, 1.5) * 2.8;
        for (const D of DIK) { const P = D.rr < dalga ? eo(Math.min(1, (dalga - D.rr) * 3)) * (1 - F(t, 1.9, 2.4)) : 0; D.m.scale.set(1, Math.max(0.001, P * D.boy), 1); D.m.visible = P > 0.01; }
        t > 1.05 && Y(2, () => { p("cam", 1, 0.85); sars(0.5); halka(2.6, mor[1], 0.35); });
        _.uT.value = F(t, 0.3, 1.3);
        t > 1.6 && Y(3, () => m("#ffffff", 34));
        t > 1.78 && Y(4, () => {
          X(1); p("cam", 1, 1.3); p("cam", 0.7, 1.4); sars(0.6); hepsiGizle(hepsi.slice(0, KR.length + govK.length));
          O(u.kris, 260, { s: A(0.09, 0.03), boy: A(1.6, 0.8), renk: k(mor[(Math.random() * 3) | 0]) });
          for (let i = 0; i < 6; i++) le(s.x + g(0.8), o + A(1.6, 0.2), s.z + g(0.8), [0.8, 0.75, 1], { s0: 0.4, s1: 1.6, a: 0.4 });
        });
        if (t > 1.8 && t < 3.2 && Math.random() < 0.7) $(s.x + g(1.6), o + A(2.6, 1.2), s.z + g(1.6), { vx: g(0.2), vy: -A(0.6, 0.2), vz: g(0.2), yc: 0.1, c: k(mor[1]), s0: A(0.03, 0.012), s1: 0.005, o: A(1.4, 0.7), isi: 6 });
        t > 3.4 && x();
      };
    },

    // 7 · Anka — alev çemberi, kurban yanıp kül olur, küllerinden altın-kızıl anka kuşu doğar, kanat çırpıp göğe yükselir.
    f_anka() {
      const ates = ["#ff5a10", "#ffd040", "#ff9a20"];
      const disk = zeminDisk(catlakT("#ff7a1a", "rgba(30,10,2,.85)", "#ffd060"), 1.8);
      const tuyT = tuval(1, 4, (cx, W, H) => {
        // alev tüyü: uzun yaprak, kökte altın, uçta kızıl, ortada damar
        const gr = cx.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, "#fff0a0"); gr.addColorStop(0.35, "#ffb020"); gr.addColorStop(0.75, "#ff4a10"); gr.addColorStop(1, "rgba(200,20,0,0)");
        cx.fillStyle = gr; cx.beginPath(); cx.moveTo(W / 2, H); cx.bezierCurveTo(W * 1.05, H * 0.7, W * 0.85, H * 0.2, W / 2, 0); cx.bezierCurveTo(W * 0.15, H * 0.2, -W * 0.05, H * 0.7, W / 2, H); cx.fill();
        cx.strokeStyle = "rgba(255,250,200,.8)"; cx.lineWidth = W * 0.06; cx.beginPath(); cx.moveTo(W / 2, H); cx.lineTo(W / 2, H * 0.1); cx.stroke();
      }, 64);
      const tuyM = new T.MeshBasicMaterial({ map: tuyT, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
      const tuyGeo = new T.PlaneGeometry(0.32, 1.28).translate(0, 0.64, 0);
      const kus = new T.Group(); U(kus); kus.visible = false;
      const kanat = (sx) => {
        const omuz = new T.Group(); omuz.position.set(sx * 0.12, 0.05, 0); kus.add(omuz);
        for (let i = 0; i < 11; i++) { const m0 = new T.Mesh(tuyGeo, tuyM); const aa = (i / 10) * 1.25; m0.position.set(sx * (0.15 + i * 0.13), -i * 0.015, -i * 0.02); m0.rotation.set(-PI / 2, 0, sx * (-PI / 2 + aa)); m0.scale.setScalar(1 + i * 0.1); omuz.add(m0); }
        return omuz;
      };
      const SOL = kanat(-1), SAG = kanat(1);
      for (let i = 0; i < 7; i++) { const m0 = new T.Mesh(tuyGeo, tuyM); m0.position.set(0, -0.05, -0.2); m0.rotation.set(-PI / 2 - 0.15, 0, PI + (i - 3) * 0.16); m0.scale.set(1.2, 1.6 + Math.abs(i - 3) * -0.12, 1); kus.add(m0); }
      const gov = new T.Mesh(new T.SphereGeometry(0.2, 14, 10).scale(0.8, 0.8, 1.6), std("#ffb020", { emissive: "#ff6a10", emissiveIntensity: 1.2, metalness: 0.8, roughness: 0.25 })); kus.add(gov);
      const bas = new T.Mesh(new T.SphereGeometry(0.12, 12, 8), gov.material); bas.position.set(0, 0.12, 0.34); kus.add(bas);
      const gaga = new T.Mesh(new T.ConeGeometry(0.045, 0.18, 6), std("#ffe08a", { metalness: 1, roughness: 0.2 })); gaga.position.set(0, 0.1, 0.48); gaga.rotation.x = PI / 2; kus.add(gaga);
      for (let i = 0; i < 3; i++) { const m0 = new T.Mesh(tuyGeo, tuyM); m0.position.set(0, 0.18, 0.3); m0.rotation.set(-0.6 - i * 0.25, 0, (i - 1) * 0.3); m0.scale.setScalar(0.35); kus.add(m0); }
      const hale = isikPano(parilti(), 3, "#ffb030"); hale.visible = false;
      d.guncelle = (t, dt) => {
        disk.scale.setScalar(Math.max(0.001, eo(F(t, 0, 0.3)))); disk.material.opacity = 1 - F(t, 2.4, 3.0);
        t > 0.02 && Y(0, () => { p("patla", 0.5, 1.6); m(ates[0], 16); });
        if (t < 1.1) { m(ates[0], 18); for (let i = 0; i < 6; i++) { const an = A(TAU), rr = A(0.55); alev(s.x + Math.cos(an) * rr, o + A(1.6), s.z + Math.sin(an) * rr, ates, 1.1); } }
        _.uT.value = F(t, 0.1, 1.0);
        t > 1.0 && Y(1, () => { X(1); O(u.kup, 60, { renk: k(Math.random() < 0.5 ? "#1a0c06" : "#3a1a08") }); });
        // doğuş
        const dg = F(t, 1.05, 1.4), ylk = F(t, 1.4, 3.3);
        kus.visible = hale.visible = t > 1.05 && t < 3.4;
        t > 1.05 && Y(2, () => { p("patla", 1, 0.7); p("bsap", 0.8, 1.1); sars(0.55); halka(1.8, ates[1], 0.5); m(ates[1], 40); for (let i = 0; i < 70; i++) { const an = A(TAU); $(s.x, o + 0.3, s.z, { vx: Math.cos(an) * A(6, 2), vy: A(5, 1), vz: Math.sin(an) * A(6, 2), yc: 3, c: k(ates[i % 3]), s0: A(0.1, 0.04), s1: 0.02, o: A(0.9, 0.4), isi: 9 }); } });
        if (kus.visible) {
          const I0 = ileri(), P = w(s.x, o + 0.6 + eo(dg) * 1.2 + ylk * ylk * 4.5, s.z).addScaledVector(I0, ylk * ylk * 3);
          kus.position.copy(P); kus.scale.setScalar(0.35 + eo(dg) * 1.05);
          kus.rotation.set(-0.9 + ylk * 0.5, Math.atan2(I0.x, I0.z), 0);
          const cir = Math.sin(t * 11) * 0.75 * (0.4 + dg * 0.6); SOL.rotation.z = cir + 0.2; SAG.rotation.z = -cir - 0.2;
          hale.position.copy(P); billboard(hale); hale.material.opacity = 0.7 * (1 - F(t, 2.8, 3.4));
          m(ates[1], 26 * (1 - ylk));
          for (const W0 of [SOL, SAG]) { const U0 = w(W0 === SOL ? -1.6 : 1.6, 0, 0).applyMatrix4(kus.matrixWorld); for (let i = 0; i < 2; i++) $(U0.x, U0.y, U0.z, { vx: g(0.6), vy: -A(1), vz: g(0.6), yc: 0.5, c: k(ates[(Math.random() * 3) | 0]), s0: A(0.1, 0.05), s1: 0.01, o: A(0.7, 0.3), isi: 9 }); }
          for (let i = 0; i < 3; i++) $(P.x + g(0.15), P.y - 0.3, P.z + g(0.15), { vx: g(0.4), vy: -A(1.5, 0.5), vz: g(0.4), yc: 0, c: k(ates[(Math.random() * 3) | 0]), s0: A(0.14, 0.06), s1: 0.01, o: A(0.8, 0.3), isi: 9 });
        }
        if (t > 1.2 && t < 3.4 && Math.random() < 0.5) $(s.x + g(2.5), o + A(4, 2), s.z + g(2.5), { vx: g(0.3), vy: -A(0.8, 0.3), vz: g(0.3), yc: 0.2, c: k(ates[1]), s0: A(0.05, 0.025), s1: 0.02, o: A(1.6, 0.8), isi: 7, boy: 0.08 });
        t > 1.0 && t < 2.6 && Math.random() < 0.3 && le(s.x + g(0.5), o + A(0.8), s.z + g(0.5), [0.15, 0.1, 0.08], { s0: 0.3, s1: 1.2, a: 0.3 });
        t > 3.6 && x();
      };
    },

    // 9 · Ruh Ejderi — zemin yeşim su gölüne döner, yeşim ejder kurbanın çevresinde sarmal çizerek yükselir, tepede kükrer, yukarıdan kurbanın içinden dalar: kurban yeşime döner, parçalanır, su sütunu fışkırır.
    f_ruhejder() { ejderSahne(EJ_RUH); },
    // Lav Ejderi — Ruh Ejderi'nin ateş hali: lav gölünden çıkan alev ejderi kurbanın içinden dalar, kurban kül olur, ateş sütunu yükselir.
    f_lavejder() { ejderSahne(EJ_LAV); },

    // Zombi — zemin zehirli yeşil balçığa döner, yerden çürük kollar fırlayıp kurbanı yakalar, kurban çürüyüp yeşil balçığa dağılır, kollar geri batar.
    f_zombi() {
      const disk = zeminDisk(catlakT("#6aff2a", "rgba(10,20,4,.95)", "#c8ff6a"), 2.2);
      const etM = std("#6a7a52", { roughness: 0.9, metalness: 0, emissive: "#1a2a08", emissiveIntensity: 0.4 }), kanM = std("#3a1a10", { roughness: 0.8, metalness: 0 });
      const KN = 9, kollar = [];
      for (let i = 0; i < KN; i++) {
        const G = new T.Group(); U(G);
        const kol = new T.Mesh(new T.CylinderGeometry(0.055, 0.075, 0.9, 7).translate(0, 0.45, 0), etM); G.add(kol);
        const el = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), etM); el.scale.set(1, 1.2, 0.6); el.position.y = 0.95; G.add(el);
        for (let q = 0; q < 4; q++) { const pm = new T.Mesh(new T.CylinderGeometry(0.014, 0.01, 0.14, 4).translate(0, 0.07, 0), q % 2 ? etM : kanM); pm.position.set(-0.05 + q * 0.033, 1.02, 0); pm.rotation.x = 0.4; G.add(pm); }
        const an = (i / KN) * TAU + g(0.2), rr = A(0.75, 0.45);
        kollar.push({ G, an, rr, gec: A(0.35), egim: A(0.5, 0.2) });
      }
      let bitti = false;
      d.guncelle = (t, dt) => {
        disk.scale.setScalar(Math.max(0.001, eo(F(t, 0, 0.4)))); disk.material.opacity = 1 - F(t, 3.0, 3.6);
        t > 0.05 && Y(0, () => { p("et", 0.7, 0.5); toz([0.2, 0.35, 0.08], 10, 1.4); });
        if (t < 2.8 && Math.random() < 0.5) le(s.x + g(1.5), o + 0.05, s.z + g(1.5), [0.25, 0.45, 0.1], { s0: 0.3, s1: 1.2, a: 0.35 });
        for (const K of kollar) {
          const cik = eo(F(t, 0.25 + K.gec, 0.7 + K.gec)) * (1 - ez(F(t, 2.4, 3.0))), tut = eo(F(t, 0.9, 1.25));
          const x0 = s.x + Math.cos(K.an) * K.rr * (1 - tut * 0.45), z0 = s.z + Math.sin(K.an) * K.rr * (1 - tut * 0.45);
          K.G.position.set(x0, o - 1.05 + cik * 1.05 + Math.sin(t * 9 + K.an) * 0.02, z0);
          K.G.rotation.set(0, -K.an + PI / 2, 0); K.G.rotateX(-(K.egim + tut * 0.5));
          K.G.scale.setScalar(1.45 + 0.2 * Math.sin(K.an * 3)); K.G.visible = cik > 0.01;
          if (cik > 0.05 && cik < 0.9 && Math.random() < 0.3) $(x0, o + 0.05, z0, { vx: g(1), vy: A(2.5, 0.8), vz: g(1), yc: 9, c: k("#4a3a20"), s0: A(0.06, 0.03), s1: 0.02, o: A(0.6, 0.3), isi: 0 });
        }
        t > 0.5 && Y(1, () => { p("et", 1, 0.6); sars(0.3); });
        t > 1.2 && Y(2, () => { p("et", 1, 0.45); p("bsal0", 0.6, 0.4); sars(0.45); m("#6aff2a", 12); });
        _.uT.value = F(t, 1.1, 2.0);
        if (t > 1.3 && t < 2.2 && Math.random() < 0.7) $(r.x + g(0.3), r.y + g(0.6), r.z + g(0.3), { vx: g(0.6), vy: A(1.5, 0.3), vz: g(0.6), yc: 1, c: k(Math.random() < 0.5 ? "#8aff3a" : "#4a6a1a"), s0: A(0.07, 0.03), s1: 0.02, o: A(0.9, 0.4), isi: 3 });
        if (!bitti && t > 2.05) {
          bitti = true; X(1); p("et", 1, 0.7); p("patla", 0.5, 0.5); sars(0.5); halka(1.3, "#6aff2a", 0.45);
          O(u.damla, 90, { renk: k("#5aa020") });
          for (let i = 0; i < 90; i++) $(s.x + g(0.4), o + A(1.6, 0.2), s.z + g(0.4), { vx: g(3), vy: A(4, 0.5), vz: g(3), yc: 9.8, c: k(i % 3 ? "#7ac82a" : "#3a2a14"), s0: A(0.09, 0.04), s1: 0.03, o: A(1.1, 0.5), isi: 0 });
        }
        t > 3.7 && x();
      };
    },

    // 8 · Yıldız Büyüsü — kurbanın çevresi kozmik bir cebe döner, gövdesi takımyıldıza dönüşür, usturlap halkaları sıkışır, süpernova.
    f_yildizbuyu() {
      const gokT = tuval(2, 1, (cx, W, H) => {
        const gr = cx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#06051a"); gr.addColorStop(0.5, "#1a0e3a"); gr.addColorStop(1, "#05040f"); cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
        for (let i = 0; i < 9; i++) { const g2 = cx.createRadialGradient(A(W), A(H), 0, A(W), A(H), A(W * 0.2, W * 0.08)); g2.addColorStop(0, i % 2 ? "rgba(140,80,255,.35)" : "rgba(60,120,255,.3)"); g2.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = g2; cx.fillRect(0, 0, W, H); }
        for (let i = 0; i < 900; i++) { cx.fillStyle = `rgba(255,${200 + ((Math.random() * 55) | 0)},${180 + ((Math.random() * 75) | 0)},${A(1, 0.3)})`; const rr = Math.random() < 0.05 ? A(2.2, 1.2) : A(1, 0.4); cx.beginPath(); cx.arc(A(W), A(H), rr, 0, TAU); cx.fill(); }
      }, 1024);
      const kubbe = ag(new T.SphereGeometry(3.4, 32, 20), new T.MeshBasicMaterial({ map: gokT, side: T.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      kubbe.position.set(s.x, o + 1, s.z); kubbe.renderOrder = 2;
      const altin = std("#ffd27a", { metalness: 1, roughness: 0.18, emissive: "#8a5a10", emissiveIntensity: 0.6 });
      const HAL = [0, 1, 2].map((i) => { const m0 = ag(new T.TorusGeometry(1.4 - i * 0.22, 0.025, 8, 80), altin); m0.position.copy(r); return { m: m0, ex: A(TAU), hz: (i % 2 ? -1 : 1) * (1.6 + i * 0.7) }; });
      const tik = ag(new T.TorusGeometry(1.4, 0.05, 4, 24), altin); tik.visible = false;
      const NK = ee(14), yT = parilti();
      const YIL = NK.map((P) => { const m0 = isikPano(yT, 0.35, "#fff0c0"); m0.position.copy(P); m0.visible = false; return m0; });
      const cizgiGeo = new T.BufferGeometry(); const cz = new Float32Array((NK.length - 1) * 6);
      cizgiGeo.setAttribute("position", new T.BufferAttribute(cz, 3));
      const cizgi = U(new T.LineSegments(cizgiGeo, new T.LineBasicMaterial({ color: "#ffd27a", transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false })));
      cizgi.frustumCulled = false;
      const cekirdek = isikPano(yT, 1, "#ffffff"); cekirdek.visible = false;
      d.guncelle = (t) => {
        kubbe.material.opacity = 0.92 * eo(F(t, 0, 0.5)) * (1 - F(t, 2.6, 3.3)); kubbe.rotation.y = t * 0.12;
        kubbe.scale.setScalar(Math.min(9, Math.max(1, (kam().distanceTo(kubbe.position) + 1.5) / 3.4)));
        t > 0.02 && Y(0, () => { p("elektrik", 0.6, 1.6); m("#8a6aff", 12); });
        // takımyıldız: gövde noktalarında yıldızlar, aralarında altın çizgiler
        const cp = F(t, 0.45, 1.3), top = ez(F(t, 1.55, 1.85));
        YIL.forEach((m0, i) => { const P = w().lerpVectors(NK[i], r, top); m0.position.copy(P); billboard(m0); m0.visible = cp * NK.length > i && t < 1.9; m0.scale.setScalar(0.8 + 0.4 * Math.sin(t * 9 + i)); });
        for (let i = 0; i < NK.length - 1; i++) { const A0 = YIL[i].position, B0 = YIL[i + 1].position, on = cp * NK.length > i + 1 ? 1 : 0; cz.set([A0.x, A0.y, A0.z, on ? B0.x : A0.x, on ? B0.y : A0.y, on ? B0.z : A0.z], i * 6); }
        cizgiGeo.attributes.position.needsUpdate = true; cizgi.material.opacity = cp > 0 && t < 1.9 ? 0.9 : 0;
        t > 0.5 && Y(1, () => p("cam", 0.5, 1.6));
        _.uT.value = F(t, 0.6, 1.6);
        // usturlap halkaları
        const sk = 1 - 0.85 * ez(F(t, 1.2, 1.75));
        for (const H of HAL) { H.m.visible = t > 0.3 && t < 1.85; H.m.scale.setScalar(Math.max(0.001, eo(F(t, 0.3, 0.7)) * sk)); H.m.rotation.set(H.ex + t * H.hz, t * H.hz * 0.7, 0); H.m.position.copy(r); }
        t > 1.6 && Y(2, () => { X(1); p("bsal0", 0.9, 1.5); });
        // çekirdek → süpernova → yukarı fırlayan yıldız
        const nova = F(t, 1.85, 2.0), ucus = F(t, 2.05, 2.9);
        cekirdek.visible = t > 1.6 && t < 2.95;
        if (cekirdek.visible) {
          const P = r.clone(); P.y += ucus * ucus * 9; cekirdek.position.copy(P); billboard(cekirdek);
          cekirdek.scale.setScalar(0.4 + F(t, 1.6, 1.85) * 0.6 + nova * 3 * (1 - F(t, 2.0, 2.2)) - ucus * 0.5);
          if (ucus > 0) for (let i = 0; i < 4; i++) $(P.x + g(0.1), P.y - 0.2, P.z + g(0.1), { vx: g(0.3), vy: -A(2, 0.5), vz: g(0.3), yc: 0, c: k(i % 2 ? "#ffd27a" : "#b08aff"), s0: A(0.1, 0.04), s1: 0.01, o: A(0.7, 0.3), isi: 9 });
        }
        t > 1.88 && Y(3, () => {
          p("cam", 1, 0.9); p("patla", 0.7, 1.2); sars(0.6); m("#ffffff", 44); halka(2.2, "#d8c8ff", 0.55);
          for (let i = 0; i < 140; i++) { const an = A(TAU), el = g(0.5); $(r.x, r.y, r.z, { vx: Math.cos(an) * Math.cos(el) * A(9, 4), vy: Math.sin(el) * A(6, 2), vz: Math.sin(an) * Math.cos(el) * A(9, 4), yc: 0.5, c: k(["#ffd27a", "#b08aff", "#ffffff", "#6a8aff"][i % 4]), s0: A(0.09, 0.03), s1: 0.01, o: A(1, 0.5), isi: 9, boy: 0.12 }); }
        });
        t > 3.5 && x();
      };
    },
  };
};

/* PUSU — Kağıt koleksiyonu bitirişleri (2026-12-09).
   kagit_yama.py bunu oyun.js'in başına koyar; PUSU_KBIT_OC bitiriş tablosuna eklenir, PUSU_KBIT(ctx) sahne nesnesine yayılır.
   Kaynak parçalar: _kagit_bas.js + _efsun_on.js (PUSU_EBIT→PUSU_KBIT) + _efsun_sahne.js'in araç başlığı + _kagit_sahne.js → kagit_bitiris.js */
var PUSU_KBIT_OC = {
  f_kg_akm: { ad: "Bin turna", r: ["#f4efe4", "#c83a32", "#1e2a52"], y: 1, tema: "isik", s: "f_kg_akm" },
  f_kg_m4: { ad: "Buruşuk dantel", r: ["#ffffff", "#bfe0ff", "#6a9ad8"], y: 1, tema: "buz", s: "f_kg_m4" },
  f_kg_glock: { ad: "Silgi", r: ["#f8f8f0", "#2a3cff", "#ff8aa8"], y: 10, tema: "isik", s: "f_kg_glock" },
};

var PUSU_KBIT = (C) => {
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
  const resim = (ad) => { const D0 = (PUSU_KBIT.dok ||= {}); if (!D0[ad]) { D0[ad] = new T.TextureLoader().load(`doku/bitiris/${ad}.webp`); D0[ad].colorSpace = T.SRGBColorSpace; } return D0[ad]; };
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

  // ---- Kağıt'a özel araçlar
  const RN = (h) => new T.Color(h);
  const kagitM = (renk, ek = {}) => new T.MeshStandardMaterial({ color: renk, roughness: 0.95, metalness: 0, side: T.DoubleSide, flatShading: true, ...ek });
  // origami turna: kanatlar + boyun + kuyruk + gövde omurgası (düz üçgenler)
  const turnaGeo = (() => {
    const v = [-0.55, 0.12, 0, 0, 0, 0.2, 0, 0, -0.2, 0.55, 0.12, 0, 0, 0, -0.2, 0, 0, 0.2, 0, 0, 0.12, 0, 0.36, 0.52, 0, -0.06, 0.24, 0, 0, -0.12, 0, 0.3, -0.5, 0, -0.06, -0.24, 0, 0, 0.2, 0, -0.18, 0, 0, 0, -0.2];
    const g0 = new T.BufferGeometry(); g0.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g0.computeVertexNormals(); return g0;
  })();
  const washiT = () => tuval(1, 1, (cx, W, H) => {
    cx.fillStyle = "#1e2a52"; cx.fillRect(0, 0, W, H);
    for (let yy = 0; yy < H + 40; yy += 40) for (let xx = 0; xx < W + 40; xx += 40) for (let q = 3; q > 0; q--) { cx.beginPath(); cx.arc(xx + ((yy / 40) % 2) * 20, yy, q * 6.5, PI, 0); cx.fillStyle = q % 2 ? "#c83a32" : "#f4efe4"; cx.fill(); }
  }, 512);
  const danteT = () => tuval(1, 1, (cx, W, H) => {
    cx.fillStyle = "#ffffff"; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = "destination-out";
    for (let yy = 16; yy < H; yy += 32) for (let xx = 16; xx < W; xx += 32) {
      for (let q = 0; q < 6; q++) { const an = (q / 6) * TAU; cx.beginPath(); cx.ellipse(xx + Math.cos(an) * 7, yy + Math.sin(an) * 7, 5, 2.4, an, 0, TAU); cx.fill(); }
      cx.beginPath(); cx.arc(xx + 16, yy + 16, 3, 0, TAU); cx.fill();
    }
  }, 256);
  const defterT = () => tuval(1, 1.3, (cx, W, H) => {
    cx.fillStyle = "#fbfaf2"; cx.fillRect(0, 0, W, H);
    cx.strokeStyle = "rgba(90,140,220,.55)"; cx.lineWidth = 2; for (let yy = 60; yy < H; yy += 26) { cx.beginPath(); cx.moveTo(0, yy); cx.lineTo(W, yy); cx.stroke(); }
    cx.strokeStyle = "rgba(230,60,60,.7)"; cx.beginPath(); cx.moveTo(60, 0); cx.lineTo(60, H); cx.stroke();
    cx.fillStyle = "#e8e4d8"; for (let yy = 40; yy < H; yy += 90) { cx.beginPath(); cx.arc(24, yy, 9, 0, TAU); cx.fill(); }
    cx.strokeStyle = "rgba(40,60,255,.8)"; cx.lineWidth = 3; cx.lineCap = "round";
    for (let i = 0; i < 7; i++) { const xx = A(W - 140, 90), yy = A(H - 60, 40); cx.beginPath(); for (let q = 0; q < 6; q++) cx.lineTo(xx + q * 9 + g(8), yy + g(14)); cx.stroke(); }
  }, 512);
  const bulut = (n, renkler, yar) => { for (let i = 0; i < n; i++) { const an = A(TAU), rr = A(yar); $(s.x + Math.cos(an) * rr, o + A(2), s.z + Math.sin(an) * rr, { vx: g(1.5), vy: A(2.5, 0.5), vz: g(1.5), yc: 3, c: k(renkler[i % renkler.length]), s0: A(0.07, 0.03), s1: 0.02, o: A(1.2, 0.6), isi: 0, boy: 0.05 }); } };

  return {
    // ================= Kağıt koleksiyonu
    // 1 · Bin Turna (AK-47 washi origami) — zeminde washi deseni açılır, kurban kâğıda döner, yüzlerce origami turnaya dağılıp sarmal çizerek göğe uçar.
    f_kg_akm() {
      const tx = washiT(); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(3, 3);
      const disk = zeminDisk(tx, 2.0, { opacity: 0.95 });
      const N = 150, renk = ["#c83a32", "#f4efe4", "#1e2a52", "#e8a040"];
      const tur = U(new T.InstancedMesh(turnaGeo, kagitM("#ffffff"), N)); tur.frustumCulled = false;
      const P0 = [], V0 = [], R0 = [], sc0 = [];
      for (let i = 0; i < N; i++) { tur.setColorAt(i, RN(renk[i % renk.length])); P0.push(w()); V0.push(w()); R0.push(A(TAU)); sc0.push(A(0.34, 0.18)); }
      tur.instanceColor.needsUpdate = true;
      const m4 = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), sc = w();
      let cik = -1;
      d.guncelle = (t, dt) => {
        disk.scale.setScalar(Math.max(0.001, eo(F(t, 0, 0.5)))); disk.rotation.y = -t * 0.2; disk.material.opacity = 0.95 * (1 - F(t, 3.0, 3.6));
        t > 0.05 && Y(0, () => { p("bsap", 0.5, 1.5); bulut(40, renk, 1.6); });
        _.uT.value = F(t, 0.2, 1.0);
        t > 1.15 && Y(1, () => {
          cik = t; X(1); p("bsal0", 0.8, 1.3); p("bsap", 0.7, 1.8); sars(0.35); m("#f4efe4", 14); halka(1.2, "#c83a32", 0.35);
          const B = ee(N); for (let i = 0; i < N; i++) { P0[i].copy(B[i] || r); const an = Math.atan2(P0[i].z - s.z, P0[i].x - s.x); V0[i].set(Math.cos(an) * A(2.4, 0.8), A(3.4, 1.2), Math.sin(an) * A(2.4, 0.8)); }
          O(u.konf, 60, { renk: k("#c83a32") });
        });
        if (cik < 0) { tur.visible = false; } else {
          tur.visible = true; const tt = t - cik;
          for (let i = 0; i < N; i++) {
            const an = R0[i] + tt * (1.8 + (i % 5) * 0.25), rr = 0.25 + tt * 0.7;
            const P = P0[i].clone().addScaledVector(V0[i], Math.min(tt, 0.35)).add(w(Math.cos(an) * rr * 0.6, tt * tt * 0.45 + Math.sin(tt * 9 + i) * 0.08, Math.sin(an) * rr * 0.6));
            eu.set(Math.sin(tt * 14 + i) * 0.5, -an + PI / 2, Math.cos(tt * 11 + i) * 0.3); qt.setFromEuler(eu);
            const s0 = sc0[i] * eo(Math.min(1, tt * 5)) * (1 - F(t, 3.1, 3.7)); sc.set(s0, s0 * (0.7 + 0.3 * Math.abs(Math.sin(tt * 18 + i))), s0);
            tur.setMatrixAt(i, m4.compose(P, qt, sc));
          }
          tur.instanceMatrix.needsUpdate = true;
        }
        t > 3.8 && x();
      };
    },

    // 2 · Buruşuk Dantel (M4A4 kirigami) — yerden dantel oymalı kâğıt silindir yükselip kurbanı sarar, buruşup kâğıt topa döner, top sekerek kayar.
    f_kg_m4() {
      const dt0 = danteT(); dt0.wrapS = dt0.wrapT = T.RepeatWrapping; dt0.repeat.set(5, 3);
      const silM = new T.MeshStandardMaterial({ map: dt0, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.9, metalness: 0, color: "#ffffff", emissive: "#bfe0ff", emissiveIntensity: 0.25 });
      const sil = ag(new T.CylinderGeometry(0.62, 0.7, 1, 40, 8, true).translate(0, 0.5, 0), silM); sil.position.set(s.x, o, s.z);
      const ic = ag(new T.CylinderGeometry(0.58, 0.66, 1, 40, 1, true).translate(0, 0.5, 0), new T.MeshBasicMaterial({ color: "#9ccaff", transparent: true, opacity: 0.35, side: T.BackSide, depthWrite: false })); ic.position.copy(sil.position);
      // buruşuk top: gürültülü ikosahedron
      const topG = new T.IcosahedronGeometry(1, 2), pa = topG.attributes.position;
      for (let i = 0; i < pa.count; i++) { const v = w().fromBufferAttribute(pa, i), f0 = 0.78 + 0.22 * Math.abs(Math.sin(v.x * 9 + v.y * 7) * Math.cos(v.z * 8 - v.x * 5)); v.multiplyScalar(f0); pa.setXYZ(i, v.x, v.y, v.z); }
      topG.computeVertexNormals();
      const top = ag(topG, kagitM("#f4f8ff")); top.visible = false;
      const pos = w(), hiz = w(); let topT = -1;
      // ilk deformasyon için silindirin köşelerini sakla
      const sg = sil.geometry.attributes.position, ana = sg.array.slice();
      d.guncelle = (t, dt) => {
        const bo = 2.3 * eo(F(t, 0.15, 0.75)), bur = ez(F(t, 1.25, 1.6));
        sil.visible = ic.visible = t < 1.62; sil.rotation.y = t * 1.4; ic.rotation.y = -t;
        sil.scale.set(1, Math.max(0.001, bo), 1); ic.scale.copy(sil.scale);
        if (bur > 0) { // içe çöker + kırışır
          for (let i = 0; i < sg.count; i++) { const x0 = ana[i * 3], y0 = ana[i * 3 + 1], z0 = ana[i * 3 + 2], ka = 1 - bur * (0.85 + 0.15 * Math.sin(y0 * 30 + x0 * 20)); sg.setXYZ(i, x0 * ka, 0.55 + (y0 - 0.55) * (1 - bur * 0.8) + Math.sin(x0 * 40 + z0 * 30) * 0.06 * bur, z0 * ka); }
          sg.needsUpdate = true;
        }
        t > 0.15 && Y(0, () => { p("bsap", 0.6, 1.7); });
        _.uT.value = F(t, 0.6, 1.2);
        t > 1.2 && Y(1, () => { p("bsap", 0.9, 0.9); p("et", 0.5, 1.6); });
        t > 1.6 && Y(2, () => {
          X(1); topT = t; top.visible = true; pos.set(s.x, o + 1.2, s.z); const I0 = ileri(); hiz.set(-I0.x * 2.6 + sag().x * 1.2, 4.2, -I0.z * 2.6 + sag().z * 1.2);
          p("tugla", 0.4, 1.8); sars(0.3); m("#bfe0ff", 10); O(u.konf, 50, { renk: k("#ffffff") });
          for (let i = 0; i < 40; i++) $(s.x + g(0.4), o + 1.2 + g(0.6), s.z + g(0.4), { vx: g(3), vy: A(4, 1), vz: g(3), yc: 6, c: k(i % 2 ? "#ffffff" : "#bfe0ff"), s0: A(0.06, 0.03), s1: 0.02, o: A(1, 0.5), isi: 0, boy: 0.05 });
        });
        if (topT >= 0) {
          hiz.y -= 9.8 * dt; pos.addScaledVector(hiz, dt);
          if (pos.y < o + 0.42) { pos.y = o + 0.42; if (hiz.y < -1) { hiz.y *= -0.48; p("tugla", 0.25, 2); } else hiz.y = 0; hiz.x *= 0.85; hiz.z *= 0.85; }
          top.position.copy(pos); top.rotation.x += dt * hiz.length() * 2.4; top.rotation.z += dt * 2;
          const tt = t - topT; top.scale.setScalar(0.42 * eo(Math.min(1, tt * 6)) * (1 - F(t, 3.3, 3.8)) + 0.001);
        }
        t > 3.9 && x();
      };
    },

    // 3 · Silgi (Glock defter kâğıdı) — yerde dev defter sayfası açılır, tükenmez kalem kurbanın çevresini karalar, kurban silgiyle silinir, silgi tozu ve yapışkan notlar uçuşur.
    f_kg_glock() {
      const sayfa = ag(new T.PlaneGeometry(2.6, 3.4).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: defterT(), transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      sayfa.position.set(s.x, o + 0.03, s.z); sayfa.renderOrder = 3;
      // karalama: kurbanın çevresinde titrek sarmal
      const nk = []; for (let i = 0; i <= 90; i++) { const u0 = i / 90, an = u0 * 7 * TAU, rr = 0.55 + 0.12 * Math.sin(u0 * 37) + g(0.05); nk.push(w(s.x + Math.cos(an) * rr, o + 0.1 + u0 * 1.85 + g(0.04), s.z + Math.sin(an) * rr)); }
      const egri = new T.CatmullRomCurve3(nk), kalemG = new T.TubeGeometry(egri, 700, 0.014, 4, false), toplam = kalemG.index.count;
      const kalem = ag(kalemG, new T.MeshBasicMaterial({ color: "#2238ff", transparent: true })); kalemG.setDrawRange(0, 0);
      const notlar = []; for (let i = 0; i < 6; i++) { const n0 = ag(new T.PlaneGeometry(0.28, 0.28), kagitM(["#ffe86a", "#ff9ac0", "#8ae8ff"][i % 3])); n0.visible = false; notlar.push({ n0, v: w(g(2.5), A(4.5, 2), g(2.5)), d: w(g(9), g(9), g(9)) }); }
      let silT = -1;
      d.guncelle = (t, dt) => {
        sayfa.scale.set(Math.max(0.001, eo(F(t, 0, 0.35))), 1, Math.max(0.001, eo(F(t, 0.05, 0.45)))); sayfa.material.opacity = 1 - F(t, 3.1, 3.7);
        t > 0.02 && Y(0, () => p("bsap", 0.5, 2));
        const kp = F(t, 0.3, 1.3); kalemG.setDrawRange(0, Math.floor((toplam * kp) / 6) * 6);
        kalem.material.opacity = 1 - F(t, 2.2, 2.8);
        if (kp > 0 && kp < 1) { const uc = egri.getPoint(kp); $(uc.x, uc.y, uc.z, { vx: g(0.3), vy: g(0.3), vz: g(0.3), yc: 2, c: k("#2238ff"), s0: 0.04, s1: 0.01, o: 0.4, isi: 0 }); if (Math.random() < 0.25) p("bsap", 0.15, 2.4); }
        _.uT.value = F(t, 0.9, 1.4);
        // silgi: aşağıdan yukarı silinir
        _.uZ.value = F(t, 1.45, 2.5) * 1.6;
        t > 1.45 && Y(1, () => { silT = t; p("bsap", 0.8, 1.2); sars(0.2); m("#ffffff", 8); });
        if (silT > 0 && t < 2.6) {
          const yy = o + 1.9 * F(t, 1.45, 2.5);
          for (let i = 0; i < 4; i++) $(s.x + g(0.45), yy + g(0.1), s.z + g(0.45), { vx: g(1.4), vy: A(1.5, -0.3), vz: g(1.4), yc: 6, c: k(i % 2 ? "#ff8aa8" : "#c8c0c0"), s0: A(0.05, 0.025), s1: 0.02, o: A(0.9, 0.4), isi: 0, boy: 0.04 });
        }
        t > 2.45 && Y(2, () => { X(1); m("#ffffff", 6); for (const N0 of notlar) { N0.n0.visible = true; N0.n0.position.set(s.x + g(0.3), o + 1.2, s.z + g(0.3)); } p("bsap", 0.6, 1.6); });
        for (const N0 of notlar) if (N0.n0.visible) { N0.v.y -= 4 * dt; N0.n0.position.addScaledVector(N0.v, dt); N0.v.multiplyScalar(0.985); N0.n0.rotation.x += N0.d.x * dt; N0.n0.rotation.y += N0.d.y * dt; if (N0.n0.position.y < o + 0.02) { N0.n0.position.y = o + 0.02; N0.v.set(0, 0, 0); N0.d.set(0, 0, 0); N0.n0.rotation.set(-PI / 2, 0, N0.n0.rotation.z); } N0.n0.scale.setScalar(1 - F(t, 3.2, 3.7) + 0.001); }
        t > 3.8 && x();
      };
    },
  };
};

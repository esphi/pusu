/* PUSU — Bölgesel vuruş tepkisi (2026-12-09, Ömer: "adamın neresine vurursam orası sallansın").
   vur_yama.py bunu oyun.js'in başına koyar. Her karakterin (Vn) kemiklerine dünya uzayında açısal yaylar:
   mermi noktası r ve yönü d → tork ekseni r×d; vurulan kemik + ebeveyn zinciri azalan güçle sallanır.
   - kafa: kafa/boyun savrulur; gövde: göğüs + vurulan taraftaki omuz geri; karın: öne katlanma
   - kol: omuz + silah (sağ kol) ya da sol el tutamaktan kopar (sol kol), IK eli silaha geri götürür
   - bacak: uyluk/baldır savrulur, diz bükülür, kalça o tarafa düşer (topallama)
   - kök: kısa sendeleme (≤6 cm); ölüm: ragdoll'a vurulan kemikten ek itki
   Kancalar (oyun.js): sarsil→vur, guncelle→govde/bas, silah konumu→silah, kol IK→ik, ol→olum, kan konumu→kan */
var PUSU_VUR = (() => {
  let V = null, Q = null;
  const hazir = (o) => { if (!V) { V = o.position.constructor; Q = o.quaternion.constructor; } return !!V; };
  const now = () => performance.now() / 1000;
  const IKM = new WeakMap();
  // kemik → [yay sertliği, sönüm, açı sınırı]
  const YAY = { Head: [210, 9, .95], neck_01: [260, 11, .5], spine_03: [230, 10, .55], spine_02: [250, 11, .45], spine_01: [250, 11, .5],
    pelvis: [200, 12, .32], clavicle_l: [260, 10, .55], clavicle_r: [260, 10, .55],
    thigh_l: [190, 10, .75], thigh_r: [190, 10, .75], calf_l: [170, 9, 1.05], calf_r: [170, 9, 1.05], foot_l: [230, 10, .7], foot_r: [230, 10, .7] };
  const SIRA = ["pelvis", "spine_01", "spine_02", "spine_03", "neck_01", "clavicle_l", "clavicle_r", "thigh_l", "calf_l", "foot_l", "thigh_r", "calf_r", "foot_r"];
  const COCUK = { upperarm: "lowerarm", lowerarm: "hand", thigh: "calf", calf: "foot", foot: "ball", spine_01: "spine_02", spine_02: "spine_03", spine_03: "neck_01", neck_01: "Head", pelvis: "spine_01" };
  const durum = (f) => f._vr ||= { k: {}, sp: new V(), sv: new V(), sr: new V(), sw: new V(), lp: new V(), lv: new V(), kp: new V(), kv: new V(), son: null };
  const yay = (vr, ad) => vr.k[ad] ||= { a: new V(), w: new V() };
  const kpos = (K, ad, v = new V()) => (K[ad] ? K[ad].getWorldPosition(v) : null);
  const ileri = (f) => new V(-Math.sin(f.g.rotation.y), 0, -Math.cos(f.g.rotation.y));
  const sag = (f) => new V(Math.cos(f.g.rotation.y), 0, -Math.sin(f.g.rotation.y));
  // kemiğe tork: eksen = r × d (r: eklemden isabet noktasına), büyüklük g (rad/sn)
  const tork = (f, vr, ad, p, d, g) => {
    const K = f.f.K, b = K[ad];
    if (!b || !YAY[ad]) return;
    const o = b.getWorldPosition(new V());
    let r;
    if (p) r = p.clone().sub(o);
    else {
      const c = COCUK[ad.replace(/_[lr]$/, "")] || null, cb = c && K[ad.endsWith("_l") || ad.endsWith("_r") ? c + ad.slice(-2) : c];
      r = cb ? cb.getWorldPosition(new V()).sub(o).multiplyScalar(.6) : new V(0, .12, 0);
    }
    const ax = r.clone().cross(d);
    if (ax.lengthSq() < 1e-6) ax.set(0, 1, 0).cross(d);
    yay(vr, ad).w.addScaledVector(ax.normalize(), g);
  };
  // kemiği hedef yöne bük (diz/kalça): çocuk yönünü 'hedef'e doğru çeviren eksen
  const buk = (f, vr, ad, hedef, g) => {
    const K = f.f.K, b = K[ad], c = K[(COCUK[ad.replace(/_[lr]$/, "")] || "") + ad.slice(-2)];
    if (!b || !c) return;
    const yon = c.getWorldPosition(new V()).sub(b.getWorldPosition(new V())).normalize();
    const ax = yon.cross(hedef);
    if (ax.lengthSq() < 1e-6) return;
    yay(vr, ad).w.addScaledVector(ax.normalize(), g);
  };
  const enYakin = (K, adlar, p) => {
    let en = adlar[0], d = 1e9;
    for (const a of adlar) {
      const b = K[a]; if (!b) continue;
      // segment ortası (kemikten çocuğuna)
      const c = K[(COCUK[a.replace(/_[lr]$/, "")] || "") + a.slice(-2)];
      const o = b.getWorldPosition(new V()), m = c ? o.clone().lerp(c.getWorldPosition(new V()), .5) : o;
      const x = m.distanceToSquared(p);
      if (x < d) { d = x; en = a; }
    }
    return en;
  };

  const H = {};
  // sarsil kancası: bol = bas|govde|karin|kol|bacak, (dx,dz) atış yönü, guc ≈ silah gücü, P = {p: isabet noktası, d: yön} (yerel tahminde)
  H.vur = (f, bol, dx, dz, guc = 1, P) => {
    try {
      if (!f?.f?.K || !f.g || !hazir(f.g) || !f.canli) return;
      const K = f.f.K, vr = durum(f);
      IKM.set(K, f);
      f.g.updateMatrixWorld(true);
      const d = P?.d ? new V(P.d.x, P.d.y, P.d.z).normalize() : new V(dx || 0, 0, dz || 0);
      if (d.lengthSq() < 1e-6) d.copy(ileri(f)).negate(); else d.normalize();
      let p = P?.p ? new V(P.p.x, P.p.y, P.p.z) : null;
      const g = Math.min(1.8, Math.max(.45, guc)) * (.85 + Math.random() * .3);
      const yan = (s) => (p ? (p.clone().sub(f.g.position).dot(sag(f)) >= 0 ? "_r" : "_l") : s);
      const rs = Math.random() < .5 ? "_l" : "_r";
      let kemik = "spine_03";
      if (bol === "bas") {
        kemik = "Head";
        tork(f, vr, "Head", p, d, 13 * g); tork(f, vr, "neck_01", p, d, 5 * g); tork(f, vr, "spine_03", null, d, 2 * g);
        vr.sw.addScaledVector(new V(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(), 3 * g);
      } else if (bol === "govde") {
        const s = yan(rs);
        tork(f, vr, "spine_03", p, d, 7.5 * g); tork(f, vr, "spine_02", p, d, 3.5 * g); tork(f, vr, "neck_01", null, d, -2 * g);
        tork(f, vr, "clavicle" + s, null, d, 6 * g);
        vr.kv.addScaledVector(d, .55 * g);
        vr.sw.addScaledVector(new V(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(), 2.5 * g);
      } else if (bol === "karin") {
        kemik = "spine_01";
        const fw = ileri(f);
        tork(f, vr, "spine_01", p, d, 6 * g); tork(f, vr, "pelvis", p, d, 2.5 * g);
        // öne katlanma: gövde ileri bükülür (darbe arkadan gelse bile refleks)
        buk(f, vr, "spine_02", fw.clone().setY(-.4).normalize(), 4.5 * g);
        buk(f, vr, "spine_03", fw.clone().setY(-.6).normalize(), 3 * g);
        vr.kv.addScaledVector(d, .5 * g);
      } else if (bol === "kol") {
        const s = p ? null : rs;
        kemik = p ? enYakin(K, ["upperarm_l", "lowerarm_l", "hand_l", "upperarm_r", "lowerarm_r", "hand_r"], p) : (Math.random() < .55 ? "upperarm" : Math.random() < .7 ? "lowerarm" : "hand") + s;
        const t = kemik.slice(-2), alt = /lower|hand/.test(kemik) ? 1.35 : 1;
        if (!p) p = kpos(K, kemik)?.lerp(kpos(K, (COCUK[kemik.slice(0, -2)] || "hand") + t) || kpos(K, kemik), .5) || null;
        tork(f, vr, "clavicle" + t, p, d, 7 * g); tork(f, vr, "spine_03", null, d, 1.6 * g);
        if (t === "_r") {
          vr.sv.addScaledVector(d, 1.25 * g * alt).y += .35 * g;
          const ax = (p ? p.clone().sub(f.g.position) : new V(0, 1, 0)).cross(d).normalize();
          vr.sw.addScaledVector(ax, 9 * g * alt);
        } else {
          vr.lv.addScaledVector(d, 2.6 * g * alt); vr.lv.y += .9 * g;
          vr.sw.addScaledVector(d.clone().cross(new V(0, 1, 0)).normalize(), 2.5 * g);
        }
      } else if (bol === "bacak") {
        kemik = p ? enYakin(K, ["thigh_l", "calf_l", "foot_l", "thigh_r", "calf_r", "foot_r"], p) : (Math.random() < .6 ? "thigh" : "calf") + rs;
        const t = kemik.slice(-2), fw = ileri(f);
        if (!p) p = kpos(K, kemik)?.lerp(kpos(K, (COCUK[kemik.slice(0, -2)] || "foot") + t) || kpos(K, kemik), .5) || null;
        tork(f, vr, kemik, p, d, 8 * g);
        if (kemik !== "thigh" + t) tork(f, vr, "thigh" + t, p, d, 3.5 * g);
        // diz bükülür, uyluk öne gelir, kalça o tarafa düşer
        buk(f, vr, "calf" + t, fw.clone().negate().setY(-.3).normalize(), 9 * g);
        buk(f, vr, "thigh" + t, fw.clone().setY(-.2).normalize(), 3.5 * g);
        yay(vr, "pelvis").w.addScaledVector(fw, (t === "_r" ? 1 : -1) * 2.6 * g);
        tork(f, vr, "spine_02", null, sag(f).multiplyScalar(t === "_r" ? 1 : -1), 2.2 * g);
        vr.kv.addScaledVector(d, .3 * g);
      }
      vr.son = { t: now(), bol, kemik, d: d.clone(), p: p ? p.clone() : null, g };
    } catch (e) { if (!H.hata) { H.hata = 1; console.warn("PUSU_VUR", e); } }
  };

  const adim = (s, k, c, lim, dt) => {
    const n = Math.max(1, Math.ceil(dt / .008)), h = Math.min(dt, .05) / n;
    for (let i = 0; i < n; i++) {
      s.w.addScaledVector(s.a, -k * h).multiplyScalar(Math.max(0, 1 - c * h));
      s.a.addScaledVector(s.w, h);
    }
    const L = s.a.length();
    if (L > lim) { s.a.multiplyScalar(lim / L); s.w.multiplyScalar(.5); }
    return L;
  };
  const vadim = (p, v, k, c, lim, dt) => adim({ a: p, w: v }, k, c, lim, dt);
  let qa, qb, va;
  const dondur = (b, a) => {
    const L = a.length();
    if (L < 1e-4) return;
    qa ||= new Q(); qb ||= new Q(); va ||= new V();
    b.parent.getWorldQuaternion(qb).invert();
    va.copy(a).multiplyScalar(1 / L).applyQuaternion(qb);
    b.quaternion.premultiply(qa.setFromAxisAngle(va, L));
    b.updateMatrixWorld(true);
  };
  // kemik ve kök: animasyondan sonra, kafa hesaplanmadan önce (her kare)
  H.govde = (f, dt) => {
    const vr = f._vr;
    f._vrDt = dt;
    if (!vr || !f.canli) return;
    try {
      const K = f.f.K;
      let aktif = 0;
      for (const ad of SIRA) {
        const s = vr.k[ad]; if (!s) continue;
        const [k, c, lim] = YAY[ad];
        if (adim(s, k, c, lim, dt) > 1e-4 || s.w.lengthSq() > 1e-6) { aktif = 1; if (K[ad]) dondur(K[ad], s.a); }
      }
      // kök sendelemesi (g yerel uzayında)
      vadim(vr.kp, vr.kv, 130, 12, .065, dt);
      const kok = f.f.kok;
      if (vr.kp.lengthSq() > 1e-7 || vr.kv.lengthSq() > 1e-7) {
        const c = Math.cos(f.g.rotation.y), s = Math.sin(f.g.rotation.y);
        kok.position.x = vr.kp.x * c - vr.kp.z * s;
        kok.position.z = vr.kp.x * s + vr.kp.z * c;
        aktif = 1;
      } else if (kok.position.x || kok.position.z) kok.position.x = kok.position.z = 0;
      vadim(vr.sp, vr.sv, 160, 13, .14, dt); vadim(vr.sr, vr.sw, 210, 12, .6, dt); vadim(vr.lp, vr.lv, 120, 11, .22, dt);
      if (aktif && f.g.updateMatrixWorld) f.g.updateMatrixWorld(true);
    } catch (e) { if (!H.hata) { H.hata = 1; console.warn("PUSU_VUR", e); } }
  };
  // kafa: ateş ettiği yöne bakış kurulduktan sonra
  H.bas = (f) => {
    const s = f._vr?.k.Head;
    if (!s || !f.canli) return;
    const [k, c, lim] = YAY.Head;
    adim(s, k, c, lim, f._vrDt || .016);
    if (f.f.K.Head) dondur(f.f.K.Head, s.a);
  };
  // silah konumu/yönü: sağ kol ya da gövde vurulunca silah savrulur (iki el IK ile takip eder)
  H.silah = (f, pos, q) => {
    const vr = f._vr;
    if (!vr) return pos;
    pos.add(vr.sp);
    const L = vr.sr.length();
    if (L > 1e-4) { qa ||= new Q(); va ||= new V(); q.premultiply(qa.setFromAxisAngle(va.copy(vr.sr).multiplyScalar(1 / L), L)); }
    return pos;
  };
  // kol IK hedefi: sol kol vurulunca sol el tutamaktan kopar
  H.ik = (K, yan, t) => {
    if (yan !== "l") return t;
    const f = IKM.get(K), vr = f?._vr;
    if (!vr || vr.lp.lengthSq() < 1e-7) return t;
    return t.clone().add(vr.lp);
  };
  // ölüm: ragdoll'a vurulan kemikten itki (bacaktan vurulan bacağı süpürülerek, kafadan vurulan kafası savrularak düşer)
  H.olum = (f) => {
    try {
      const vr = f._vr, b = f.bez;
      if (!vr?.son || !b?.P || now() - vr.son.t > .4) return;
      const { kemik, d, g, bol } = vr.son, h = 1 / 120;
      const it = (ad, k) => { const p = b.P[ad]; if (p) { p.o.x -= d.x * k * h; p.o.y -= (d.y * k + (bol === "bacak" ? -.6 * k : 0)) * h; p.o.z -= d.z * k * h; } };
      const ad = kemik === "spine_01" ? "pelvis" : kemik;
      it(ad, 5.5 * g);
      const c = COCUK[ad.replace(/_[lr]$/, "")];
      if (c) it(/_[lr]$/.test(ad) ? c + ad.slice(-2) : c, 3.5 * g);
      if (bol === "bas") it("tepe", 6 * g);
      vr.k = {}; vr.son = null;
    } catch {}
  };
  // ağdan gelen vuruşta kan noktası: tahmin edilen isabet noktası ya da vurulan kemik
  H.kan = (f, bol, v) => {
    const s = f?._vr?.son;
    if (!s?.p || now() - s.t > .35 || s.bol !== bol) return v;
    return v.copy ? v.copy(s.p).addScaledVector(s.d, -.08) : v;
  };
  return H;
})();

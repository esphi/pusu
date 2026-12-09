// Serbest Şehir — insanlar: oyunun ajan modelleri (mixamo iskeleti) + animasyon klipleri, bölgesel vuruş tepkisi
// (PUSU_VUR, oyundakiyle aynı), Verlet ragdoll, silah tutma (iki kemikli IK), kemik kapsülleriyle isabet testi,
// yaya ve yaya polis yapay zekâsı.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

const G1 = 1.065;
export const ZS = { pelvis: "Hips", spine_01: "Spine", spine_02: "Spine1", spine_03: "Spine2", neck_01: "Neck", Head: "Head" };
for (const [a, e] of [["l", "Left"], ["r", "Right"]]) {
  Object.assign(ZS, { ["clavicle_" + a]: e + "Shoulder", ["upperarm_" + a]: e + "Arm", ["lowerarm_" + a]: e + "ForeArm", ["hand_" + a]: e + "Hand", ["thigh_" + a]: e + "UpLeg", ["calf_" + a]: e + "Leg", ["foot_" + a]: e + "Foot", ["ball_" + a]: e + "ToeBase", ["middle_01_" + a]: e + "HandMiddle1" });
}
const KLIPLER = { dur: "idle", yF: "walk_f", kF: "run_f", kB: "run_b", kL: "run_l", kR: "run_r", hava: "jump", cok: "crouch_idle" };
export const SILAHLAR = {
  yumruk: { ad: "Yumruk", tur: "yumruk", hasar: 18, rpm: 120, sarjor: 0 },
  hizli: { ad: "Glock-18", tur: "tabanca", hasar: 26, rpm: 380, sarjor: 17, yedek: 120, ses: "hizli", sap: .012, tepme: .9, mesafe: 60 },
  akm: { ad: "AK-47", tur: "tufek", hasar: 34, rpm: 600, oto: 1, sarjor: 30, yedek: 210, ses: "akm", sap: .016, tepme: 1.1, mesafe: 110 },
  pompa: { ad: "Pompalı", tur: "pompali", hasar: 15, saçma: 8, rpm: 68, sarjor: 7, yedek: 42, ses: "pompa", sap: .055, tepme: 2.2, mesafe: 30 },
};

export class Varliklar {
  constructor() { this.y = new GLTFLoader(); this.model = {}; this.klip = {}; this.silah = {}; }
  async yukle(ajanlar, silahlar, ilerle = () => {}) {
    const isler = [];
    let n = 0; const top = ajanlar.length + silahlar.length + Object.keys(KLIPLER).length;
    const bit = () => ilerle(++n / top);
    for (const a of ajanlar) isler.push(this.y.loadAsync(`model/ajan_${a}.glb`).then((g) => { this.model[a] = g.scene; bit(); }).catch(() => bit()));
    for (const s of silahlar) isler.push(this.y.loadAsync(`model/${s}.glb`).then((g) => { this.silah[s] = g.scene; g.scene.traverse((o) => { if (o.isMesh) o.castShadow = true; }); bit(); }).catch(() => bit()));
    for (const [k, d] of Object.entries(KLIPLER)) isler.push(this.y.loadAsync(`model/anim/${d}.glb`).then((g) => { this.klip[k] = g.animations[0]; bit(); }).catch(() => bit()));
    await Promise.all(isler);
    this.ajanlar = Object.keys(this.model);
    // her model için ölçeklenmiş klipler (oyundaki IB ile aynı: kalça yüksekliği modele göre)
    this.mk = {};
    for (const a of this.ajanlar) {
      const m = this.model[a]; m.scale.setScalar(G1); m.updateMatrixWorld(true);
      const h = m.getObjectByName("mixamorigHips"); const py = h ? h.getWorldPosition(new THREE.Vector3()).y : 1;
      const kl = {};
      for (const [k, c0] of Object.entries(this.klip)) {
        const c = c0.clone();
        c.tracks = c.tracks.filter((t) => /quaternion$/.test(t.name) || /mixamorigHips\.position$/.test(t.name));
        for (const t of c.tracks) if (/position$/.test(t.name)) {
          const o = py / G1 / .9637; t.values = t.values.slice();
          for (let l = 0; l < t.values.length; l += 3) { t.values[l] = 0; t.values[l + 1] = k === "hava" ? py / G1 * .97 : t.values[l + 1] * o; t.values[l + 2] = 0; }
        }
        kl[k] = c;
      }
      this.mk[a] = kl;
      m.traverse((o) => { if (o.isSkinnedMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; for (const t of ["map", "normalMap"]) if (o.material[t]) o.material[t].anisotropy = 8; } });
    }
  }
}

const _v = () => new THREE.Vector3();
const yonlendir = (b, cocuk, hedef, q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion()) => {
  const p = b.getWorldPosition(_v()), c = (cocuk.isObject3D ? cocuk.getWorldPosition(_v()) : cocuk.clone()).sub(p), t = hedef.clone().sub(p);
  if (c.lengthSq() < 1e-8 || t.lengthSq() < 1e-8) return;
  q1.setFromUnitVectors(c.normalize(), t.normalize());
  b.getWorldQuaternion(q2).premultiply(q1);
  b.parent.getWorldQuaternion(q1).invert(); b.quaternion.copy(q1.multiply(q2)); b.updateMatrixWorld(true);
};
// iki kemikli IK: omuz-dirsek-el
function ik2(K, yan, hedef, kutup, L) {
  const ust = K["upperarm_" + yan], alt = K["lowerarm_" + yan], el = K["hand_" + yan];
  if (!ust || !alt || !el) return;
  const S = ust.getWorldPosition(_v()), d = hedef.clone().sub(S), L1 = L[0], L2 = L[1];
  const dist = Math.min(Math.max(d.length(), .05), (L1 + L2) * .999); d.normalize();
  const ca = (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  const pn = kutup.clone().addScaledVector(d, -kutup.dot(d)).normalize();
  const E = S.clone().addScaledVector(d, L1 * ca).addScaledVector(pn, L1 * sa), W = S.clone().addScaledVector(d, dist);
  yonlendir(ust, alt, E); yonlendir(alt, el, W);
}

// ---------- Ragdoll (Verlet) — oyundakiyle aynı parçacık adları (PUSU_VUR.olum uyumlu) ----------
const MB = ["pelvis", "spine_03", "neck_01", "Head", "upperarm_l", "lowerarm_l", "hand_l", "upperarm_r", "lowerarm_r", "hand_r", "thigh_l", "calf_l", "foot_l", "thigh_r", "calf_r", "foot_r"];
const BAG = [["pelvis", "spine_03"], ["spine_03", "neck_01"], ["neck_01", "Head"], ["Head", "tepe"], ["neck_01", "tepe"], ["spine_03", "Head"], ["upperarm_l", "upperarm_r"], ["spine_03", "upperarm_l"], ["spine_03", "upperarm_r"], ["neck_01", "upperarm_l"], ["neck_01", "upperarm_r"],
  ["upperarm_l", "lowerarm_l"], ["lowerarm_l", "hand_l"], ["upperarm_r", "lowerarm_r"], ["lowerarm_r", "hand_r"], ["thigh_l", "thigh_r"], ["pelvis", "thigh_l"], ["pelvis", "thigh_r"], ["spine_03", "thigh_l"], ["spine_03", "thigh_r"],
  ["thigh_l", "calf_l"], ["calf_l", "foot_l"], ["thigh_r", "calf_r"], ["calf_r", "foot_r"], ["upperarm_l", "thigh_l"], ["upperarm_r", "thigh_r"], ["upperarm_l", "thigh_r"], ["upperarm_r", "thigh_l"]];
const ENAZ = [["thigh_l", "foot_l", .62], ["thigh_r", "foot_r", .62], ["upperarm_l", "hand_l", .2], ["upperarm_r", "hand_r", .2], ["pelvis", "Head", .5], ["foot_l", "foot_r", .14], ["Head", "thigh_l", .55], ["Head", "thigh_r", .55], ["hand_l", "spine_03", .12], ["hand_r", "spine_03", .12], ["calf_l", "calf_r", .12]];
const YARICAP = { Head: .11, tepe: .08, pelvis: .12, spine_03: .13, neck_01: .07 };
const ZINCIR = [["spine_01", "spine_03"], ["spine_03", "neck_01"], ["neck_01", "Head"], ["Head", "tepe"], ["clavicle_l", "upperarm_l"], ["upperarm_l", "lowerarm_l"], ["lowerarm_l", "hand_l"], ["clavicle_r", "upperarm_r"], ["upperarm_r", "lowerarm_r"], ["lowerarm_r", "hand_r"], ["thigh_l", "calf_l"], ["calf_l", "foot_l"], ["thigh_r", "calf_r"], ["calf_r", "foot_r"]];
class Bez {
  constructor(K, dunya, v) {
    this.K = K; this.d = dunya; this.t = 0; this.P = {}; this.bir = 0;
    for (const n of MB) { const p = K[n].getWorldPosition(_v()); this.P[n] = { p, o: p.clone() }; }
    const hb = this.P.Head.p, nb = this.P.neck_01.p;
    const tp = hb.clone().addScaledVector(hb.clone().sub(nb).normalize(), .17); this.P.tepe = { p: tp, o: tp.clone() };
    const h = 1 / 120;
    for (const n in this.P) { const q = this.P[n]; q.o.x -= v.x * h; q.o.y -= v.y * h; q.o.z -= v.z * h; }
    this.L = BAG.map(([a, b]) => [this.P[a], this.P[b], this.P[a].p.distanceTo(this.P[b].p)]);
    this.E = ENAZ.map(([a, b, k]) => [this.P[a], this.P[b], k]);
    // dinlenme yönleri: her zincir kemiğinin çocuk parçacığına yerel ofseti
    this.Z = ZINCIR.filter(([b]) => K[b]).map(([b, c]) => { const bq = K[b].getWorldQuaternion(new THREE.Quaternion()), bp = K[b].getWorldPosition(_v()); const off = this.P[c].p.clone().sub(bp).applyQuaternion(bq.clone().invert()); return [K[b], c, off]; });
    const f = (a, b) => this.P[b].p.clone().sub(this.P[a].p);
    this.B0 = taban(f("thigh_r", "thigh_l"), f("pelvis", "spine_03"));
    this.Q0 = K.pelvis.getWorldQuaternion(new THREE.Quaternion());
    this.ofs = K.pelvis.getWorldPosition(_v()).sub(this.P.pelvis.p);
  }
  it(ad, v) { const q = this.P[ad]; if (q) { const h = 1 / 120; q.o.x -= v.x * h; q.o.y -= v.y * h; q.o.z -= v.z * h; } }
  guncelle(dt) {
    if (this.t > 7) return false;
    this.t += dt; this.bir = Math.min(.05, this.bir + dt);
    const h = 1 / 120; let n = 0, oynadi = 0;
    while (this.bir >= h && n++ < 6) { this.bir -= h; oynadi += this.adim(h); }
    this.uygula();
    if (this.t > 2.5 && oynadi < .0004 * n) this.t = Math.max(this.t, 6.9);
    return true;
  }
  adim(h) {
    const sur = .993; let top = 0;
    for (const k in this.P) {
      const s = this.P[k], x = s.p.x, y = s.p.y, z = s.p.z;
      s.p.x += (x - s.o.x) * sur; s.p.y += (y - s.o.y) * sur - 13 * h * h; s.p.z += (z - s.o.z) * sur;
      s.o.set(x, y, z); top += Math.abs(s.p.x - x) + Math.abs(s.p.y - y) + Math.abs(s.p.z - z);
    }
    for (let it = 0; it < 7; it++) {
      for (const [a, b, L] of this.L) { const dx = b.p.x - a.p.x, dy = b.p.y - a.p.y, dz = b.p.z - a.p.z, d = Math.hypot(dx, dy, dz) || 1e-6, k = (d - L) / d * .5; a.p.x += dx * k; a.p.y += dy * k; a.p.z += dz * k; b.p.x -= dx * k; b.p.y -= dy * k; b.p.z -= dz * k; }
      for (const [a, b, L] of this.E) { const dx = b.p.x - a.p.x, dy = b.p.y - a.p.y, dz = b.p.z - a.p.z, d = Math.hypot(dx, dy, dz) || 1e-6; if (d < L) { const k = (d - L) / d * .5; a.p.x += dx * k; a.p.y += dy * k; a.p.z += dz * k; b.p.x -= dx * k; b.p.y -= dy * k; b.p.z -= dz * k; } }
    }
    for (const k in this.P) {
      const s = this.P[k], r = YARICAP[k] || .06;
      const zy = this.d.yer(s.p.x, s.p.z) + r;
      if (s.p.y < zy) { s.p.y = zy; s.o.y = zy + (s.p.y - s.o.y) * .1; s.o.x += (s.p.x - s.o.x) * .35; s.o.z += (s.p.z - s.o.z) * .35; }
      const ox = s.p.x, oz = s.p.z;
      if (this.d.coz(s.p, r, s.p.y - r, r * 2)) { s.o.x += (s.p.x - ox) * .5; s.o.z += (s.p.z - oz) * .5; }
    }
    return top;
  }
  uygula() {
    const K = this.K, f = (a, b) => this.P[b].p.clone().sub(this.P[a].p);
    const B = taban(f("thigh_r", "thigh_l"), f("pelvis", "spine_03"));
    const R = new THREE.Quaternion().setFromRotationMatrix(B.multiply(this.B0.clone().transpose()));
    const pw = R.multiply(this.Q0.clone()), pel = K.pelvis;
    pel.parent.updateMatrixWorld(true);
    const pq = pel.parent.getWorldQuaternion(new THREE.Quaternion());
    pel.quaternion.copy(pq.clone().invert().multiply(pw));
    const hedef = this.P.pelvis.p.clone().add(this.ofs.clone().applyQuaternion(R));
    pel.position.copy(pel.parent.worldToLocal(hedef));
    pel.updateMatrixWorld(true);
    const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
    for (const [b, c, off] of this.Z) {
      const bp = b.getWorldPosition(_v()), bq = b.getWorldQuaternion(new THREE.Quaternion());
      const simdi = off.clone().applyQuaternion(bq), hedef2 = this.P[c].p.clone().sub(bp);
      if (simdi.lengthSq() < 1e-8 || hedef2.lengthSq() < 1e-8) continue;
      q1.setFromUnitVectors(simdi.normalize(), hedef2.normalize());
      bq.premultiply(q1); b.parent.getWorldQuaternion(q2).invert(); b.quaternion.copy(q2.multiply(bq)); b.updateMatrixWorld(true);
    }
  }
}
function taban(x, y) {
  x = x.clone().normalize(); const z = x.clone().cross(y).normalize(); y = z.clone().cross(x).normalize();
  return new THREE.Matrix4().makeBasis(x, y, z);
}

// ---------- kapsüller (isabet) ----------
const KAPSUL = [["pelvis", "spine_02", .17, "karin"], ["spine_02", "neck_01", .2, "govde"], ["neck_01", "Head", .08, "govde"], ["Head", null, .13, "bas"],
  ["upperarm_l", "lowerarm_l", .075, "kol"], ["lowerarm_l", "hand_l", .062, "kol"], ["upperarm_r", "lowerarm_r", .075, "kol"], ["lowerarm_r", "hand_r", .062, "kol"],
  ["thigh_l", "calf_l", .1, "bacak"], ["calf_l", "foot_l", .075, "bacak"], ["thigh_r", "calf_r", .1, "bacak"], ["calf_r", "foot_r", .075, "bacak"]];
function isinKapsul(o, d, a, b, r) {
  // ışın ile segment arası en yakın nokta (yaklaşık): segmenti 6 örnekle tara + küre testi
  let en = null;
  for (let i = 0; i <= 5; i++) {
    const c = a.clone().lerp(b, i / 5);
    const oc = o.clone().sub(c), bb = oc.dot(d), cc = oc.lengthSq() - r * r, D = bb * bb - cc;
    if (D < 0) continue;
    const t = -bb - Math.sqrt(D);
    if (t > 0 && (!en || t < en.t)) en = { t, c };
  }
  return en;
}

let SAYAC = 0;
export class Insan {
  constructor(oyun, model, ops = {}) {
    this.oyun = oyun; this.id = ++SAYAC; this.ad = model; this.ops = ops;
    const V = oyun.varlik, kaynak = V.model[model];
    const kok = SkeletonUtils.clone(kaynak);
    kok.rotation.y = Math.PI;
    this.g = new THREE.Group(); this.g.add(kok); oyun.sahne.add(this.g);
    kok.traverse((o) => { if (o.isSkinnedMesh) { o.material = o.material.clone(); o.castShadow = true; } });
    const K = {};
    for (const k in ZS) { const b = kok.getObjectByName("mixamorig" + ZS[k]); if (b) K[k] = b; }
    this.f = { K, kok };
    this.mx = new THREE.AnimationMixer(kok); this.ak = {};
    for (const [k, c] of Object.entries(V.mk[model])) { const a = this.ak[k] = this.mx.clipAction(c); a.play(); a.setEffectiveWeight(k === "dur" ? 1 : 0); if (k === "hava") a.paused = true; }
    this.w = Object.fromEntries(Object.keys(this.ak).map((k) => [k, k === "dur" ? 1 : 0]));
    this.faz = Math.random();
    this.canli = true; this.can = ops.can ?? 100; this.maxCan = this.can;
    this.p = this.g.position; this.v = new THREE.Vector3(); this.yon = 0; this.bakYon = 0; this.yerde = true; this.vy = 0;
    this.silahAd = null; this.silahG = null; this.nisan = 0; this.nisanYon = new THREE.Vector3(0, 0, 1); this.cokme = 0;
    // kol uzunlukları
    kok.updateMatrixWorld(true);
    this.L = {};
    for (const y of ["l", "r"]) { const a = K["upperarm_" + y].getWorldPosition(_v()), b = K["lowerarm_" + y].getWorldPosition(_v()), c = K["hand_" + y].getWorldPosition(_v()); this.L[y] = [a.distanceTo(b), b.distanceTo(c)]; }
    this.boy = K.Head.getWorldPosition(_v()).y + .12;
    this.yokT = 0;
  }
  get konum() { return this.p; }
  ileri() { return new THREE.Vector3(Math.sin(this.yon), 0, Math.cos(this.yon)); }
  silahAl(ad) {
    if (this.silahAd === ad) return;
    if (this.silahG) { this.g.remove(this.silahG); this.silahG = null; }
    this.silahAd = ad;
    const S = SILAHLAR[ad];
    if (!S || S.tur === "yumruk" || !this.oyun.varlik.silah[ad]) return;
    const g = this.oyun.varlik.silah[ad].clone(true);
    this.P = {}; g.traverse((o) => { if (o.name) this.P[o.name] = o; });
    this.silahG = g; this.oyun.sahne.add(g);
  }
  // ---------- her kare ----------
  guncelle(dt, kamUzak = 0) {
    if (!this.canli) {
      if (this.bez) { if (!this.bez.guncelle(dt)) this.bez = this.bez; }
      this.yokT += dt;
      if (this.silahG) this.silahG.visible = false;
      return;
    }
    this.g.rotation.y = this.yon + Math.PI; // oyun kuralı: g.rotation.y = yaw, ileri = (-sin,-cos)
    // animasyon ağırlıkları (yere göre hız)
    const c = Math.cos(this.yon), s = Math.sin(this.yon);
    const ilr = this.v.x * s + this.v.z * c, yan = -this.v.x * c + this.v.z * s, hz = Math.hypot(ilr, yan);
    const kos = Math.min(1, Math.max(0, (hz - 1.9) / 1.4)), yur = Math.min(1, hz / 1.2), M = this.yerde ? 1 : 0;
    const top = Math.abs(ilr) + Math.abs(yan) || 1, b = Math.max(0, ilr) / top, gr = Math.max(0, -ilr) / top, sl = Math.max(0, -yan) / top, sg = Math.max(0, yan) / top;
    const cok = this.cokme;
    const k = { hava: 1 - M, cok: M * cok, dur: M * (1 - cok) * (1 - yur), yF: M * (1 - cok) * yur * b * (1 - kos), kF: M * (1 - cok) * yur * b * kos, kB: M * (1 - cok) * yur * gr, kL: M * (1 - cok) * yur * sl, kR: M * (1 - cok) * yur * sg };
    let t = 0;
    for (const n in k) { if (!this.ak[n]) continue; this.w[n] += (k[n] - this.w[n]) * Math.min(1, dt * (n === "hava" ? 14 : 9)); t += this.w[n]; }
    for (const n in k) if (this.ak[n]) this.ak[n].setEffectiveWeight(this.w[n] / (t || 1));
    const T = kos > .5 ? 2.45 : 1.6; // adım döngüsü (m)
    this.faz = (this.faz + dt * hz / T) % 1;
    for (const n of ["yF", "kF", "kB", "kL", "kR"]) { const a = this.ak[n]; if (a) { a.timeScale = 0; a.time = this.faz * a.getClip().duration; } }
    if (this.ak.hava) this.ak.hava.time = this.ak.hava.getClip().duration * .5;
    // uzaktakini seyrek güncelle
    this.atla = (this.atla || 0) + dt;
    const aralik = kamUzak > 60 ? .1 : kamUzak > 30 ? .05 : 0;
    if (this.atla >= aralik) { this.mx.update(this.atla); this.atla = 0; }
    this.g.updateMatrixWorld(true);
    // nişan: gövde eğilimi + PUSU_VUR yayları + kol IK
    const K = this.f.K;
    if (this.silahG || this.yumrukT > 0) this._govdeNisan();
    window.PUSU_VUR?.govde(this, dt);
    window.PUSU_VUR?.bas(this);
    if (this.silahG) this._silahPoz(dt);
    else if (this.yumrukT > 0) this._yumrukPoz(dt);
  }
  _govdeNisan() {
    const K = this.f.K, d = this.nisanYon, sag = new THREE.Vector3(-Math.cos(this.yon), 0, Math.sin(this.yon));
    const pitch = Math.asin(Math.max(-1, Math.min(1, d.y))) * this.nisan;
    // gövdeyi nişan yönüne çevir (bel bükülmesi)
    const hedefYaw = Math.atan2(d.x, d.z), fark = Math.atan2(Math.sin(hedefYaw - this.yon), Math.cos(hedefYaw - this.yon)) * this.nisan;
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (const [n, w] of [["spine_01", .3], ["spine_02", .35], ["spine_03", .35]]) {
      const b = K[n]; if (!b) continue;
      b.parent.getWorldQuaternion(q).invert();
      const ax1 = up.clone().applyQuaternion(q), ax2 = sag.clone().applyQuaternion(q);
      b.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax1, fark * w)).premultiply(new THREE.Quaternion().setFromAxisAngle(ax2, pitch * w * -1));
      b.updateMatrixWorld(true);
    }
  }
  _silahPoz(dt) {
    const K = this.f.K, S = SILAHLAR[this.silahAd], d = this.nisanYon.clone().normalize();
    const nisan = this.nisan, tufek = S.tur !== "tabanca";
    const up = new THREE.Vector3(0, 1, 0), sag = new THREE.Vector3().crossVectors(d, up).normalize().negate();
    // sağ el: (-fz, fx) kuralıyla: sag = (-dz, 0, dx)
    sag.set(-d.z, 0, d.x).normalize();
    const omuzR = K.upperarm_r.getWorldPosition(_v()), omuzL = K.upperarm_l.getWorldPosition(_v()), ort = omuzR.clone().lerp(omuzL, .5);
    // hazır duruş (aşağı) ↔ nişan
    const asagi = new THREE.Vector3(d.x, -.75, d.z).normalize(), yon = asagi.lerp(d, nisan).normalize();
    let tut;
    if (tufek) tut = omuzR.clone().addScaledVector(yon, .24 + .06 * nisan).addScaledVector(up, -.07).addScaledVector(sag, -.05 * nisan);
    else tut = ort.clone().addScaledVector(yon, .28 + .2 * nisan).addScaledVector(up, -.06 + .02 * nisan).addScaledVector(sag, .03);
    // tepme yayı
    this.tep = this.tep || { x: 0, v: 0 }; this.tep.v += (-this.tep.x * 380 - this.tep.v * 26) * dt; this.tep.x += this.tep.v * dt;
    tut.addScaledVector(yon, -this.tep.x * .06);
    const yon2 = yon.clone().addScaledVector(up, this.tep.x * .25).normalize();
    // silah yönelimi: model namlusu -Z, üstü +Y
    const z = yon2.clone().negate(), x = new THREE.Vector3().crossVectors(up, z).normalize(), y = new THREE.Vector3().crossVectors(z, x);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    window.PUSU_VUR?.silah(this, tut, q);
    this.silahG.position.copy(tut); this.silahG.quaternion.copy(q); this.silahG.updateMatrixWorld(true);
    this.silahG.visible = true;
    // eller
    const kutupR = sag.clone().multiplyScalar(.6).addScaledVector(up, -1).addScaledVector(yon, -.2);
    ik2(K, "r", tut.clone().addScaledVector(sag, -.015).addScaledVector(up, -.02), kutupR, this.L.r);
    const solH = this.P?.sol ? this.P.sol.getWorldPosition(_v()) : tut.clone().addScaledVector(yon, .25);
    const solT = window.PUSU_VUR ? window.PUSU_VUR.ik(K, "l", solH) : solH;
    ik2(K, "l", solT, sag.clone().multiplyScalar(-.7).addScaledVector(up, -1), this.L.l);
    // el yönleri: parmaklar kabzayı kavrar
    if (K.middle_01_r) yonlendir(K.hand_r, K.middle_01_r, K.hand_r.getWorldPosition(_v()).addScaledVector(yon2, .35).addScaledVector(up, -.75).addScaledVector(sag, -.25));
    if (K.middle_01_l) yonlendir(K.hand_l, K.middle_01_l, K.hand_l.getWorldPosition(_v()).addScaledVector(yon2, .5).addScaledVector(sag, .6).addScaledVector(up, -.3));
  }
  _yumrukPoz(dt) {
    this.yumrukT -= dt;
    const K = this.f.K, d = this.nisanYon, up = new THREE.Vector3(0, 1, 0), sag = new THREE.Vector3(-d.z, 0, d.x).normalize();
    const k = Math.sin(Math.max(0, Math.min(1, 1 - this.yumrukT / .32)) * Math.PI);
    const omuz = K.upperarm_r.getWorldPosition(_v());
    const hedef = omuz.clone().addScaledVector(d, .18 + .42 * k).addScaledVector(up, -.12 + .06 * k).addScaledVector(sag, -.12 * k);
    ik2(K, "r", hedef, sag.clone().multiplyScalar(.8).addScaledVector(up, -.6), this.L.r);
  }
  namlu(v = _v()) { return this.P?.namlu ? this.P.namlu.getWorldPosition(v) : v.copy(this.p).setY(this.p.y + 1.4); }
  // ---------- isabet ----------
  kabaKure() { return { c: this.p.clone().setY(this.p.y + .95), r: 1.15 }; }
  isin(o, d, tMax) {
    if (!this.canli && !this.bez) return null;
    const { c, r } = this.kabaKure(), oc = o.clone().sub(c), b = oc.dot(d), cc = oc.lengthSq() - r * r;
    if (b * b - cc < 0 || (b > 0 && cc > 0)) return null;
    const K = this.f.K; let en = null;
    for (const [a, bb, rr, bol] of KAPSUL) {
      if (!K[a]) continue;
      const pa = K[a].getWorldPosition(_v());
      const pb = bb ? K[bb].getWorldPosition(_v()) : pa.clone().addScaledVector(pa.clone().sub(K.neck_01.getWorldPosition(_v())).normalize(), .1);
      const h = isinKapsul(o, d, pa, pb, rr);
      if (h && h.t < tMax && (!en || h.t < en.t)) en = { t: h.t, bol, p: o.clone().addScaledVector(d, h.t), kim: this };
    }
    return en;
  }
  // hasar: dönüş öldü mü
  vurul(bol, p, d, hasar, guc = 1) {
    if (!this.canli) { // cesede vuruş: ragdoll'u it
      if (this.bez) { let en = "pelvis", dd = 1e9; for (const n in this.bez.P) { const x = this.bez.P[n].p.distanceToSquared(p); if (x < dd) { dd = x; en = n; } } this.bez.it(en, d.clone().multiplyScalar(4 * guc)); this.bez.t = Math.min(this.bez.t, 3); }
      return false;
    }
    window.PUSU_VUR?.vur(this, bol, d.x, d.z, guc, { p, d });
    const carp = { bas: 4, govde: 1, karin: .9, kol: .55, bacak: .6 }[bol] || 1;
    this.can -= hasar * carp;
    if (this.can <= 0) { this.ol(d, guc * (bol === "bas" ? 1.3 : 1)); return true; }
    return false;
  }
  ol(d = new THREE.Vector3(), guc = 1, ekHiz = null) {
    if (!this.canli) return;
    this.canli = false; this.can = 0; this.yokT = 0;
    this.g.updateMatrixWorld(true);
    const v = this.v.clone().add(d.clone().multiplyScalar(1.6 * guc)); if (ekHiz) v.add(ekHiz);
    this.bez = new Bez(this.f.K, this.oyun.dunya, v);
    window.PUSU_VUR?.olum(this);
    if (this.silahG) { this.oyun.sahne.remove(this.silahG); this.silahG = null; }
  }
  kaldir() { this.oyun.sahne.remove(this.g); if (this.silahG) this.oyun.sahne.remove(this.silahG); this.mx.stopAllAction(); this.silindi = true; }
  // basit hareket: hedef hız → yerde ivmelen, çarpışma, yer yüksekliği
  hareket(dt, hedefV, ivme = 12) {
    const k = Math.min(1, ivme * dt);
    this.v.x += (hedefV.x - this.v.x) * k; this.v.z += (hedefV.z - this.v.z) * k;
    this.p.x += this.v.x * dt; this.p.z += this.v.z * dt;
    const yer = this.oyun.dunya.yer(this.p.x, this.p.z);
    if (!this.yerde || this.vy > 0) { this.vy -= 22 * dt; this.p.y += this.vy * dt; if (this.p.y <= yer) { this.p.y = yer; if (!this.yerde) this.inis?.(this.vy); this.yerde = true; this.vy = 0; } else this.yerde = false; }
    else { if (yer > this.p.y + .3) this.p.y = yer; else this.p.y += (yer - this.p.y) * Math.min(1, dt * 18); }
    const n = this.oyun.dunya.coz(this.p, .34, this.p.y, 1.7);
    if (n) { const vn = this.v.x * n.x + this.v.z * n.z; if (vn < 0) { this.v.x -= n.x * vn; this.v.z -= n.z * vn; } }
    return n;
  }
  donTo(a, dt, hiz = 10) { const f = Math.atan2(Math.sin(a - this.yon), Math.cos(a - this.yon)); this.yon += f * Math.min(1, dt * hiz); }
}

// ---------- Yaya yapay zekâsı ----------
export class Yaya extends Insan {
  constructor(oyun, model, dugum) {
    super(oyun, model, { can: 55 + Math.random() * 40 });
    this.d0 = dugum; this.hedef = dugum.kom[Math.floor(Math.random() * dugum.kom.length)];
    this.p.set(dugum.x + (Math.random() - .5) * .8, oyun.dunya.yer(dugum.x, dugum.z), dugum.z + (Math.random() - .5) * .8);
    this.durum = "yuru"; this.hiz = 1.2 + Math.random() * .45; this.bekle = 0; this.korkuT = 0; this.yan = (Math.random() - .5) * 1.1;
    this.topal = 0;
  }
  kork(kaynak, siddet = 1) {
    if (!this.canli) return;
    this.tehdit = kaynak.clone(); this.korkuT = 8 + Math.random() * 8;
    const d = Math.hypot(kaynak.x - this.p.x, kaynak.z - this.p.z);
    if (this.durum !== "kac" && this.durum !== "sin") {
      if (d < 9 && Math.random() < .35 * siddet) { this.durum = "sin"; this.sinT = 2.5 + Math.random() * 2.5; }
      else this._kacHedef();
    }
  }
  _kacHedef() {
    this.durum = "kac"; const t = this.tehdit;
    let en = null, ed = -1;
    for (const n of [this.d0, this.hedef, ...this.hedef.kom]) { const d = (n.x - t.x) ** 2 + (n.z - t.z) ** 2; if (d > ed) { ed = d; en = n; } }
    this.d0 = this.hedef; this.hedef = en || this.hedef;
  }
  vurul(bol, p, d, hasar, guc) {
    const o = super.vurul(bol, p, d, hasar, guc);
    if (this.canli) { if (bol === "bacak") this.topal = 1; this.kork(p.clone().addScaledVector(d, -6), 2); this.durum = "kac"; this.sendeleT = .35; }
    return o;
  }
  dusun(dt) {
    if (!this.canli) return;
    const O = this.oyun, hv = new THREE.Vector3();
    this.korkuT -= dt;
    if (this.sendeleT > 0) { this.sendeleT -= dt; this.hareket(dt, hv, 4); return; }
    if (this.durum === "sin") {
      this.cokme += (1 - this.cokme) * Math.min(1, dt * 6); this.sinT -= dt;
      if (this.tehdit) this.donTo(Math.atan2(this.tehdit.x - this.p.x, this.tehdit.z - this.p.z), dt, 4);
      if (this.sinT <= 0) { this._kacHedef(); }
      this.hareket(dt, hv, 8); return;
    }
    this.cokme += (0 - this.cokme) * Math.min(1, dt * 6);
    if (this.durum === "kac" && this.korkuT <= 0) this.durum = "yuru";
    const kac = this.durum === "kac";
    const hiz = (kac ? 4.6 + this.id % 3 * .4 : this.hiz) * (1 - this.topal * .45);
    // hedefe yürü (kaldırımda hafif yan kayması)
    const h = this.hedef, dx = h.x - this.p.x, dz = h.z - this.p.z, d = Math.hypot(dx, dz);
    if (d < .9) {
      const onceki = this.d0; this.d0 = h;
      if (kac && this.tehdit) {
        let en = null, ed = -1;
        for (const n of h.kom) { if (n === onceki && h.kom.length > 1) continue; const e = (n.x - this.tehdit.x) ** 2 + (n.z - this.tehdit.z) ** 2; if (e > ed) { ed = e; en = n; } }
        this.hedef = en;
      } else { const l = h.kom.filter((n) => n !== onceki); this.hedef = l[Math.floor(Math.random() * l.length)] || onceki; }
      // karşıya geçiş: araç kontrolü
      if (!kac && O.dunya.yolda((this.hedef.x + h.x) / 2, (this.hedef.z + h.z) / 2)) this.bekle = .2;
      return;
    }
    if (this.bekle > 0) {
      // yolda araç varsa bekle
      const mx = (h.x + this.p.x) / 2, mz = (h.z + this.p.z) / 2;
      const tehlike = O.araclar.some((a) => a.hiz() > 2 && Math.hypot(a.p.x - mx, a.p.z - mz) < 16);
      this.bekle = tehlike ? Math.min(this.bekle + dt, 7) : 0;
      if (tehlike && this.bekle < 7) { this.hareket(dt, hv, 8); this.donTo(Math.atan2(dx, dz), dt, 5); return; }
      this.bekle = 0;
    }
    hv.set(dx / d * hiz, 0, dz / d * hiz);
    // üstüne gelen araçtan kaç
    for (const a of O.araclar) {
      const ah = a.hiz(); if (ah < 5) continue;
      const rx = this.p.x - a.p.x, rz = this.p.z - a.p.z, rd = Math.hypot(rx, rz); if (rd > 9) continue;
      const av = a.vel(), yaklas = -(rx * av.x + rz * av.z) / rd; if (yaklas > 3) { const sy = (rx * av.z - rz * av.x) > 0 ? 1 : -1; hv.set(av.z / ah * sy * 5.5, 0, -av.x / ah * sy * 5.5); if (!this.kacisT) { this.kacisT = 1; O.kalabalik?.panik(this.p, 6, .5); } }
    }
    if (this.kacisT) this.kacisT = Math.max(0, this.kacisT - dt) || 0;
    this.hareket(dt, hv, kac ? 10 : 6);
    if (hv.lengthSq() > .01) this.donTo(Math.atan2(hv.x, hv.z), dt, kac ? 10 : 6);
  }
}

// ---------- Yaya polis ----------
export class PolisPiyade extends Insan {
  constructor(oyun, model, x, z) {
    super(oyun, model, { can: 110 });
    this.p.set(x, oyun.dunya.yer(x, z), z); this.silahAl("hizli"); this.polis = true;
    this.atesT = 1 + Math.random(); this.durum = "kovala"; this.seriN = 0; this.gorT = 0;
  }
  dusun(dt) {
    if (!this.canli) return;
    const O = this.oyun, hedef = O.oyuncuHedef(), hv = new THREE.Vector3();
    if (!hedef || O.aranma <= 0) { // sakin: araca dön / bekle
      this.nisan += (0 - this.nisan) * Math.min(1, dt * 4); this.hareket(dt, hv); return;
    }
    const dx = hedef.x - this.p.x, dz = hedef.z - this.p.z, d = Math.hypot(dx, dz);
    const goz = this.p.clone().setY(this.p.y + 1.55), hp = hedef.clone().setY(hedef.y + 1.1);
    this.gorT -= dt;
    if (this.gorT <= 0) { this.gorT = .25; this.gorur = d < 70 && O.dunya.gorus(goz, hp); }
    const istenen = O.oyuncuArabada() ? 6 : 9;
    if (!this.gorur || d > istenen + 6) { hv.set(dx / d * 5.2, 0, dz / d * 5.2); this.nisan += (0 - this.nisan) * Math.min(1, dt * 5); }
    else if (d < istenen - 3) hv.set(-dx / d * 1.6, 0, -dz / d * 1.6);
    else { const yx = -dz / d, yz = dx / d, s = Math.sin(O.zaman * .7 + this.id) > 0 ? 1 : -1; hv.set(yx * 1.2 * s, 0, yz * 1.2 * s); }
    this.hareket(dt, hv, 10);
    this.donTo(Math.atan2(dx, dz), dt, 8);
    if (this.gorur && d < 45) {
      this.nisan += (1 - this.nisan) * Math.min(1, dt * 5);
      this.nisanYon.copy(hp).sub(this.namlu(_v())).normalize();
      this.atesT -= dt;
      if (this.atesT <= 0 && this.nisan > .8) {
        this.seriN++; this.atesT = this.seriN % 3 === 0 ? .9 + Math.random() * .7 : .22 + Math.random() * .1;
        O.npcAtes(this, hp, d);
        this.tep = this.tep || { x: 0, v: 0 }; this.tep.v += 9;
      }
    }
    // çok yakın ve oyuncu duruyorsa: enselendin
    if (d < 1.6 && O.aranma <= 2 && !O.oyuncuArabada()) O.enseleme(dt);
  }
}

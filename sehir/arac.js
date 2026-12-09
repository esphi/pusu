// Serbest Şehir — araçlar: prosedürel modeller (sedan, hatchback, taksi, polis, dolmuş), arcade sürüş fiziği
// (el freni drifti, ağırlık aktarımı, süspansiyon), çarpışma (statik + araç-araç + insan), hasar/duman/yangın/patlama,
// trafik (şerit grafiği + pure pursuit) ve polis kovalama yapay zekâsı.
import * as THREE from "three";
import { yolX, N, YOL, SERIT, P as PER, YARI } from "./dunya.js";

const _v = () => new THREE.Vector3();
const TIPLER = {
  sedan: { L: 4.5, W: 1.84, H: 1.45, dingil: 2.7, iz: 1.56, r: .34, ivme: 7.2, vmax: 46, kutle: 1.0, can: 100 },
  hatch: { L: 4.0, W: 1.78, H: 1.48, dingil: 2.5, iz: 1.52, r: .32, ivme: 7.8, vmax: 44, kutle: .9, can: 90 },
  taksi: { L: 4.5, W: 1.84, H: 1.45, dingil: 2.7, iz: 1.56, r: .34, ivme: 7.2, vmax: 45, kutle: 1.0, can: 100 },
  polis: { L: 4.6, W: 1.86, H: 1.47, dingil: 2.75, iz: 1.58, r: .35, ivme: 9.0, vmax: 52, kutle: 1.25, can: 150 },
  dolmus: { L: 5.2, W: 1.95, H: 2.2, dingil: 3.2, iz: 1.66, r: .36, ivme: 5.2, vmax: 36, kutle: 1.6, can: 140 },
  spor: { L: 4.35, W: 1.9, H: 1.22, dingil: 2.6, iz: 1.62, r: .34, ivme: 11, vmax: 62, kutle: .95, can: 90 },
};
const BOYALAR = ["#e9e9e6", "#111316", "#9aa0a6", "#4a4f55", "#1d3557", "#8b1e1e", "#c9b79c", "#2f4f3a", "#5b6f8a", "#d8d2c4", "#6d1a36"];

function plakaDoku(yazi) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 56; const x = c.getContext("2d");
  x.fillStyle = "#f4f4f0"; x.fillRect(0, 0, 256, 56); x.fillStyle = "#1d4fb0"; x.fillRect(0, 0, 30, 56);
  x.fillStyle = "#fff"; x.font = "700 16px Arial"; x.textAlign = "center"; x.fillText("TR", 15, 40);
  x.fillStyle = "#111"; x.font = "800 38px BarlowC, Arial Narrow, Arial"; x.fillText(yazi, 143, 42);
  x.strokeStyle = "#111"; x.lineWidth = 3; x.strokeRect(1.5, 1.5, 253, 53);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function yaziDoku(yazi, renk, zemin = null, w = 512, h = 128) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
  if (zemin) { x.fillStyle = zemin; x.fillRect(0, 0, w, h); }
  x.fillStyle = renk; x.font = `800 ${h * .72}px BarlowC, Arial Narrow, Arial`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(yazi, w / 2, h * .54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const ORTAK = {};
function ortak() {
  if (ORTAK.lastik) return ORTAK;
  ORTAK.lastik = new THREE.MeshStandardMaterial({ color: "#151515", roughness: .9 });
  ORTAK.jant = new THREE.MeshStandardMaterial({ color: "#b8bcc2", roughness: .25, metalness: 1 });
  ORTAK.cam = new THREE.MeshPhysicalMaterial({ color: "#0e151c", roughness: .04, metalness: .3, clearcoat: 1, transparent: true, opacity: .88 });
  ORTAK.koyu = new THREE.MeshStandardMaterial({ color: "#1a1b1d", roughness: .6, metalness: .2 });
  ORTAK.krom = new THREE.MeshStandardMaterial({ color: "#d0d4d8", roughness: .15, metalness: 1 });
  ORTAK.far = new THREE.MeshStandardMaterial({ color: "#f8f6ee", emissive: "#fff3d6", emissiveIntensity: .5, roughness: .1 });
  ORTAK.yanik = new THREE.MeshStandardMaterial({ color: "#121110", roughness: 1 });
  ORTAK.tekerGeo = new THREE.CylinderGeometry(1, 1, 1, 22).rotateZ(Math.PI / 2);
  ORTAK.jantGeo = new THREE.CylinderGeometry(.66, .66, 1.04, 14).rotateZ(Math.PI / 2);
  ORTAK.kolGeo = new THREE.BoxGeometry(1.06, .14, .62);
  return ORTAK;
}

function profilSekli(t, tip) {
  const s = new THREE.Shape(), L = t.L / 2, r = t.r + .08, xa = t.dingil / 2;
  const alt = .3;
  if (tip === "dolmus") {
    s.moveTo(-L, alt); s.lineTo(-xa - r, alt); s.absarc(-xa, t.r, r, Math.PI, 0, true); s.lineTo(xa - r, alt); s.absarc(xa, t.r, r, Math.PI, 0, true);
    s.lineTo(L, alt); s.lineTo(L + .02, .75); s.lineTo(L - .25, 1.05); s.lineTo(L - .9, 1.18); s.lineTo(L - .95, 1.2); s.lineTo(-L + .02, 1.2); s.lineTo(-L, .5); s.lineTo(-L, alt);
    return s;
  }
  const kaput = tip === "spor" ? .74 : .82, bagaj = tip === "hatch" ? .95 : tip === "spor" ? .8 : .9;
  s.moveTo(-L, alt + .05); s.lineTo(-xa - r, alt); s.absarc(-xa, t.r, r, Math.PI, 0, true); s.lineTo(xa - r, alt); s.absarc(xa, t.r, r, Math.PI, 0, true);
  s.lineTo(L - .05, alt); s.quadraticCurveTo(L + .06, alt + .1, L + .04, .56); s.quadraticCurveTo(L, kaput - .02, L - .2, kaput);
  s.lineTo(L * .42, kaput + .12); s.lineTo(-L * .62, kaput + .14);
  if (tip === "hatch") { s.lineTo(-L + .12, bagaj + .1); s.lineTo(-L, .62); }
  else { s.lineTo(-L + .3, bagaj + .02); s.quadraticCurveTo(-L - .02, bagaj, -L - .03, .62); }
  s.lineTo(-L, alt + .05);
  return s;
}
function kabinSekli(t, tip) {
  const s = new THREE.Shape(), L = t.L / 2;
  if (tip === "dolmus") { s.moveTo(-L + .1, 1.18); s.lineTo(L - .95, 1.18); s.lineTo(L - 1.35, t.H - .05); s.lineTo(-L + .15, t.H - .05); s.lineTo(-L + .1, 1.18); return s; }
  const tavan = t.H - .03, on = tip === "spor" ? L * .5 : L * .42, arka = tip === "hatch" ? -L + .14 : -L * .62;
  const ust0 = tip === "hatch" ? -L + .32 : arka + (tip === "spor" ? .75 : .52), ust1 = on - (tip === "spor" ? 1.1 : .78);
  s.moveTo(arka, .9); s.lineTo(on, .9); s.lineTo(ust1, tavan); s.lineTo(ust0, tavan); s.lineTo(arka, .9);
  return s;
}
function yanPanel(t, tip) {
  // kabin profili + pencere delikleri (pervaz/direkler kendiliğinden oluşur)
  const s = kabinSekli(t, tip), L = t.L / 2, tavan = t.H - .03;
  const pts = s.getPoints(), minX = Math.min(...pts.map((p) => p.x)), maxX = Math.max(...pts.map((p) => p.x));
  const ic = .1, y0 = .98, y1 = tavan - .07;
  const delik = (a, b, egik0, egik1) => { const h = new THREE.Path(); h.moveTo(a, y0); h.lineTo(b, y0); h.lineTo(b - egik1, y1); h.lineTo(a + egik0, y1); h.lineTo(a, y0); return h; };
  const m = (minX + maxX) / 2 + (tip === "dolmus" ? 0 : .1);
  if (tip === "dolmus") { for (let i = 0; i < 3; i++) { const a = minX + .2 + i * (maxX - minX - .6) / 3, b = a + (maxX - minX - .6) / 3 - .12; s.holes.push(delik(a, b, 0, i === 2 ? .3 : 0)); } }
  else {
    const egOn = (maxX - (maxX - (tip === "spor" ? 1.1 : .78) + (maxX - minX) * 0)) * 0;
    s.holes.push(delik(m + .06, maxX - .14, 0, (tip === "spor" ? .95 : .66)));
    s.holes.push(delik(minX + (tip === "hatch" ? .2 : .3), m - .06, tip === "hatch" ? .12 : .42, 0));
  }
  return s;
}

export class Arac {
  constructor(oyun, tip = "sedan", boya = null) {
    this.oyun = oyun; this.tip = tip; const t = this.T = TIPLER[tip]; const O = ortak();
    this.g = new THREE.Group(); this.govde = new THREE.Group(); this.g.add(this.govde);
    const renk = boya || (tip === "taksi" ? "#f2c40f" : tip === "polis" ? "#f4f6f8" : tip === "dolmus" ? "#e8c21c" : tip === "spor" ? ["#c8102e", "#ff7a00", "#1f8a4c", "#1a1a1a", "#f0f0f0"][Math.floor(Math.random() * 5)] : BOYALAR[Math.floor(Math.random() * BOYALAR.length)]);
    this.boyaM = new THREE.MeshPhysicalMaterial({ color: renk, roughness: .32, metalness: .55, clearcoat: 1, clearcoatRoughness: .06 });
    const ext = (sekil, w, bevel = .06) => { const g = new THREE.ExtrudeGeometry(sekil, { depth: w - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -(w - bevel * 2) / 2); g.rotateY(-Math.PI / 2); return g; };
    const mesh = (g, m, golge = true) => { const x = new THREE.Mesh(g, m); x.castShadow = golge; x.receiveShadow = true; this.govde.add(x); return x; };
    // gövde
    mesh(ext(profilSekli(t, tip), t.W, .07), this.boyaM);
    // kabin camı + yan paneller (pervaz) + tavan
    mesh(ext(kabinSekli(t, tip), t.W - .26, .03), O.cam, false);
    const yp = new THREE.ExtrudeGeometry(yanPanel(t, tip), { depth: .05, bevelEnabled: false, curveSegments: 4 }); yp.rotateY(-Math.PI / 2);
    for (const s of [-1, 1]) { const m = mesh(yp.clone().translate(s * (t.W / 2 - .12) + (s < 0 ? .05 : 0), 0, 0), this.boyaM); }
    const kab = kabinSekli(t, tip).getPoints(), tx0 = Math.min(...kab.filter((p) => p.y > t.H - .1).map((p) => p.x)), tx1 = Math.max(...kab.filter((p) => p.y > t.H - .1).map((p) => p.x));
    mesh(new THREE.BoxGeometry(t.W - .22, .05, tx1 - tx0 + .08).translate(0, t.H - .01, (tx0 + tx1) / 2), this.boyaM);
    // tamponlar, ızgara, farlar, stoplar, plakalar, aynalar
    const L = t.L / 2;
    mesh(new THREE.BoxGeometry(t.W - .02, .2, .16).translate(0, .4, L - .02), O.koyu);
    mesh(new THREE.BoxGeometry(t.W - .02, .2, .16).translate(0, .4, -L + .02), O.koyu);
    if (tip !== "dolmus") mesh(new THREE.BoxGeometry(t.W * .45, .12, .05).translate(0, .62, L + .03), O.koyu);
    this.farlar = []; this.stoplar = [];
    const stopM = this.stopM = new THREE.MeshStandardMaterial({ color: "#7a0c0c", emissive: "#ff1a1a", emissiveIntensity: .35, roughness: .2 });
    const geriM = this.geriM = new THREE.MeshStandardMaterial({ color: "#dddddd", emissive: "#ffffff", emissiveIntensity: 0, roughness: .2 });
    for (const s of [-1, 1]) {
      mesh(new THREE.BoxGeometry(.4, .13, .06).translate(s * (t.W / 2 - .3), tip === "dolmus" ? .72 : .67, L + .02), O.far, false);
      mesh(new THREE.BoxGeometry(.36, .14, .06).translate(s * (t.W / 2 - .28), tip === "dolmus" ? .9 : .76, -L - .01), stopM, false);
      mesh(new THREE.BoxGeometry(.1, .08, .06).translate(s * (t.W / 2 - .55), tip === "dolmus" ? .9 : .76, -L - .012), geriM, false);
      mesh(new THREE.BoxGeometry(.18, .1, .06).translate(s * (t.W / 2 + .06), 1.02, L * .38), this.boyaM);
    }
    const no = `34 ${String.fromCharCode(65 + Math.random() * 26 | 0)}${String.fromCharCode(65 + Math.random() * 26 | 0)} ${100 + Math.random() * 899 | 0}`;
    const pm = new THREE.MeshStandardMaterial({ map: plakaDoku(tip === "polis" ? "34 A 1453" : no), roughness: .4 });
    for (const s of [-1, 1]) { const p = mesh(new THREE.PlaneGeometry(.52, .115), pm, false); p.position.set(0, .45, s * (L + .105)); if (s < 0) p.rotation.y = Math.PI; }
    // tip ekleri
    if (tip === "taksi") {
      const tm = new THREE.MeshStandardMaterial({ map: yaziDoku("TAKSİ", "#111", "#ffd31a", 256, 64), emissive: "#ffe680", emissiveIntensity: .4, roughness: .4 }); tm.emissiveMap = tm.map;
      const ts = mesh(new THREE.BoxGeometry(.62, .2, .26).translate(0, t.H + .12, -.15), [O.koyu, O.koyu, O.koyu, O.koyu, tm, tm]);
      const sk = new THREE.Mesh(new THREE.BoxGeometry(t.W + .02, .1, 1.9), new THREE.MeshStandardMaterial({ color: "#151515", roughness: .5 })); // dama şeridi
      sk.position.set(0, .82, .1); sk.scale.set(1, .5, 1); this.govde.add(sk);
    }
    if (tip === "polis") {
      const mavi = new THREE.MeshStandardMaterial({ color: "#1846a8", roughness: .35, metalness: .3 });
      for (const s of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(.03, .2, t.L * .86).translate(s * (t.W / 2 + .005), .6, 0), mavi, false); }
      const ym = new THREE.MeshStandardMaterial({ map: yaziDoku("POLİS", "#1846a8"), transparent: true, roughness: .4 });
      for (const s of [-1, 1]) { const p = mesh(new THREE.PlaneGeometry(1.4, .35), ym, false); p.position.set(s * (t.W / 2 + .03), .88, -.2); p.rotation.y = s * Math.PI / 2; }
      const kp = mesh(new THREE.PlaneGeometry(1.1, .28), ym, false); kp.position.set(0, .89 + .07, L * .7); kp.rotation.x = -Math.PI / 2 + .12;
      // tepe lambası
      mesh(new THREE.BoxGeometry(1.3, .08, .3).translate(0, t.H + .04, -.05), O.koyu, false);
      this.tepeM = [new THREE.MeshStandardMaterial({ color: "#3a0505", emissive: "#ff1020", emissiveIntensity: 0 }), new THREE.MeshStandardMaterial({ color: "#05103a", emissive: "#1050ff", emissiveIntensity: 0 })];
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.55, .13, .26).translate(s * .33, t.H + .13, -.05), this.tepeM[s < 0 ? 0 : 1], false);
    }
    if (tip === "dolmus") {
      const ym = new THREE.MeshStandardMaterial({ map: yaziDoku("TAKSİM — KADIKÖY", "#fff", "#c0392b", 512, 64), roughness: .4, emissive: "#ffffff", emissiveIntensity: .2 }); ym.emissiveMap = ym.map;
      const p = mesh(new THREE.PlaneGeometry(1.5, .2), ym, false); p.position.set(0, t.H - .18, L - 1.33); p.rotation.x = -.5;
    }
    // tekerlekler
    this.tekerler = [];
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const piv = new THREE.Group(); piv.position.set(sx * t.iz / 2, t.r, sz * t.dingil / 2);
      const don = new THREE.Group(); piv.add(don);
      const tk = new THREE.Mesh(ORTAK.tekerGeo, O.lastik); tk.scale.set(.24, t.r, t.r); tk.castShadow = true; don.add(tk);
      const jt = new THREE.Mesh(ORTAK.jantGeo, O.jant); jt.scale.set(.24, t.r, t.r); don.add(jt);
      for (let k = 0; k < 5; k++) { const kol = new THREE.Mesh(ORTAK.kolGeo, O.krom); kol.scale.set(.25, t.r, t.r * .9); kol.rotation.x = k / 5 * Math.PI; kol.position.x = sx * .005; don.add(kol); }
      this.g.add(piv); this.tekerler.push({ piv, don, on: sz > 0, sx, sz });
    }
    oyun.sahne.add(this.g);
    // durum
    this.p = this.g.position; this.h = 0; this.v = new THREE.Vector3(); this.w = 0; this.y = 0; this.vy = 0;
    this.gaz = 0; this.fren = 0; this.dir = 0; this.elFreni = false; this.dirS = 0;
    this.can = t.can; this.yaniyor = 0; this.patladi = false;
    this.rol = { x: 0, v: 0 }; this.pit = { x: 0, v: 0 }; this.zip = { x: 0, v: 0 }; this.tilt = new THREE.Vector3(); this.tiltV = new THREE.Vector3();
    this.surucu = null; this.ai = null; this.kaymaT = 0; this.izT = 0; this.cember = [];
    const n = tip === "dolmus" ? 4 : 3, cr = t.W * .52;
    for (let i = 0; i < n; i++) this.cember.push({ z: (i / (n - 1) - .5) * (t.L - cr * 1.7), r: cr });
  }
  vel() { return this.v; }
  hiz() { return Math.hypot(this.v.x, this.v.z); }
  ileri() { return new THREE.Vector3(Math.sin(this.h), 0, Math.cos(this.h)); }
  sag() { return new THREE.Vector3(-Math.cos(this.h), 0, Math.sin(this.h)); }
  yerlestir(x, z, h) { this.p.set(x, 0, z); this.h = h; this.v.set(0, 0, 0); this.w = 0; this._gorsel(0); }
  // ---------- fizik ----------
  adim(dt) {
    if (this.patladi) { this._enkaz(dt); return; }
    const t = this.T, f = this.ileri(), r = this.sag();
    let vf = this.v.dot(f), vr = this.v.dot(r);
    const havada = this.y > .25;
    const ust = this.can <= 0 ? .2 : 1;
    if (!havada) {
      // motor / fren / geri
      const oran = Math.max(0, Math.min(1, vf / t.vmax));
      let a = 0;
      if (this.gaz > 0) a += this.gaz * t.ivme * (1 - oran * oran) * ust * (vf < -.5 ? 2.2 : 1);
      if (this.fren > 0) { if (vf > .6) a -= this.fren * 15; else a -= this.fren * 5.5 * (vf > -13 ? 1 : 0); }
      const surt = .18 + .0011 * vf * vf + (this.gaz === 0 && this.fren === 0 ? .9 : 0);
      vf += a * dt; vf -= Math.sign(vf) * Math.min(Math.abs(vf), surt * dt);
      if (this.elFreni) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 4.5 * dt);
      // direksiyon (hıza duyarlı)
      this.dirS += (this.dir - this.dirS) * Math.min(1, dt * (Math.abs(this.dir) > Math.abs(this.dirS) ? 7 : 11));
      const dmax = .62 / (1 + vf * vf / 520), delta = this.dirS * dmax;
      const hedefW = vf * Math.tan(delta) / t.dingil;
      const kayma = Math.abs(vr);
      const yGrip = this.elFreni ? 2.6 : kayma > 3.5 ? 5 : 11;
      this.w += (hedefW - this.w) * Math.min(1, yGrip * dt);
      if (this.elFreni && Math.abs(vf) > 6) this.w += this.dirS * Math.sign(vf) * 2.2 * dt; // kıç kaydır
      let latG = this.elFreni ? 1.1 : kayma > 4 ? 2.4 : 8.5;
      if (this.can <= 0) latG = 3;
      vr *= Math.exp(-latG * dt);
      this.kayma = kayma; this.vf = vf;
    } else { this.w *= Math.exp(-.5 * dt); }
    this.v.copy(f).multiplyScalar(vf).addScaledVector(r, vr);
    this.h += this.w * dt;
    this.p.x += this.v.x * dt; this.p.z += this.v.z * dt;
    // dikey (patlama/rampa)
    if (this.y > 0 || this.vy > 0) { this.vy -= 20 * dt; this.y += this.vy * dt; if (this.y <= 0) { if (this.vy < -5) { this.zip.v += this.vy * .4; this.oyun.ses.carpisma(this.p, Math.min(1, -this.vy / 15)); this.hasar(-this.vy * 1.2); } this.y = 0; this.vy = 0; } }
    this._carp(dt);
  }
  _carp(dt) {
    const D = this.oyun.dunya, f = this.ileri();
    for (const c of this.cember) {
      const cp = { x: this.p.x + f.x * c.z, z: this.p.z + f.z * c.z }, ox = cp.x, oz = cp.z;
      const n = D.coz(cp, c.r, this.y + .2, 1.3);
      if (!n) continue;
      const dx = cp.x - ox, dz = cp.z - oz; this.p.x += dx; this.p.z += dz;
      const vn = this.v.x * n.x + this.v.z * n.z;
      if (vn < 0) {
        const j = -(1.25) * vn;
        this.v.x += n.x * j; this.v.z += n.z * j;
        // teğetsel sürtünme
        const tx = -n.z, tz = n.x, vt = this.v.x * tx + this.v.z * tz; this.v.x -= tx * vt * .18; this.v.z -= tz * vt * .18;
        // açısal itki: köşeden çarpınca döner
        const rx = f.x * c.z, rz = f.z * c.z, cr = rx * n.z - rz * n.x;
        this.w += cr * j * .22;
        if (-vn > 2.5) this.darbe(-vn, { x: cp.x - n.x * c.r, y: this.y + .6, z: cp.z - n.z * c.r }, n);
      }
    }
  }
  darbe(guc, p, n) {
    this.hasar(Math.max(0, guc - 3) * 2.4);
    this.rol.v += (Math.random() - .5) * guc * .6; this.pit.v += guc * .35; this.zip.v += guc * .08;
    const O = this.oyun;
    O.ses.carpisma(p, Math.min(1.2, guc / 16));
    O.efekt.kivilcim(new THREE.Vector3(p.x, p.y, p.z), { x: n.x, y: .3, z: n.z }, Math.min(30, guc * 2), Math.min(9, guc * .5));
    if (this === O.oyuncuArac) O.sarsinti(Math.min(.9, guc / 22));
    if (guc > 8) O.kalabalik?.panik(new THREE.Vector3(p.x, 0, p.z), 18, .6);
  }
  hasar(x, kim = null) {
    if (this.patladi || x <= 0) return;
    this.can -= x;
    if (kim === "oyuncu" && this.ai) this.ai.korku = 10;
    if (this.can <= 0 && !this.yaniyor) { this.yaniyor = 5 + Math.random() * 2; }
  }
  patla() {
    if (this.patladi) return;
    const O = this.oyun; this.patladi = true; this.yaniyor = 0;
    O.patlama(this.p.clone().setY(.8), 1, this);
    this.vy = 7 + Math.random() * 3; this.tiltV.set((Math.random() - .5) * 5, (Math.random() - .5) * 2, (Math.random() - .5) * 5);
    this.boyaM.color.set("#151413"); this.boyaM.metalness = .2; this.boyaM.roughness = .95; this.boyaM.clearcoat = 0;
    ORTAK.cam.opacity = ORTAK.cam.opacity; // paylaşılan cam değişmez
    this.stopM.emissiveIntensity = 0; this.v.multiplyScalar(.4);
    this.enkazAtes = 14;
    if (this.surucu && this.surucu !== "oyuncu") this.surucu = null;
  }
  _enkaz(dt) {
    this.p.x += this.v.x * dt; this.p.z += this.v.z * dt; this.v.multiplyScalar(Math.exp(-1.5 * dt));
    if (this.y > 0 || this.vy > 0) { this.vy -= 20 * dt; this.y += this.vy * dt; this.tilt.addScaledVector(this.tiltV, dt); if (this.y <= 0) { this.y = 0; this.vy = Math.abs(this.vy) > 4 ? -this.vy * .25 : 0; this.tiltV.multiplyScalar(.3); } }
    else { this.tilt.x *= Math.exp(-2 * dt); this.tilt.z *= Math.exp(-2 * dt); }
    this._carp(dt);
  }
  // ---------- görsel ----------
  _gorsel(dt) {
    const t = this.T;
    this.g.rotation.set(0, this.h, 0);
    // ağırlık aktarımı: yanal → yatma, boylamsal → baş eğme
    const f = this.ileri(), r = this.sag();
    const vf = this.v.dot(f), vr = this.v.dot(r);
    const af = dt ? (vf - (this._vf ?? vf)) / dt : 0; this._vf = vf;
    const yanIv = this.w * vf;
    const yay = (s, hedef, k, c) => { s.v += ((hedef - s.x) * k - s.v * c) * dt; s.x += s.v * dt; };
    if (dt) { yay(this.rol, Math.max(-.09, Math.min(.09, yanIv * .007)), 120, 11); yay(this.pit, Math.max(-.06, Math.min(.06, -af * .006)), 140, 12); yay(this.zip, 0, 260, 13); }
    this.govde.rotation.set(this.pit.x + this.tilt.x, 0, this.rol.x + this.tilt.z);
    this.govde.position.y = this.zip.x * .15;
    this.p.y = this.y + this.oyun.dunya.yer(this.p.x, this.p.z) * .5;
    for (const w of this.tekerler) {
      w.don.rotation.x += (vf / t.r) * dt;
      if (w.on) w.piv.rotation.y = this.dirS * .55 / (1 + vf * vf / 520);
    }
    this.stopM.emissiveIntensity = this.fren > 0 && vf > .5 ? 2.2 : .35;
    this.geriM.emissiveIntensity = vf < -.5 && this.fren > 0 ? 1.5 : 0;
    if (this.tepeM) {
      const on = this.sirenAcik, ph = (this.oyun.zaman * 6) % 2;
      this.tepeM[0].emissiveIntensity = on && ph < 1 ? 4 : 0; this.tepeM[1].emissiveIntensity = on && ph >= 1 ? 4 : 0;
    }
  }
  guncelle(dt) {
    const O = this.oyun;
    if (this.ai) this.ai.sur(dt);
    const n = Math.max(1, Math.ceil(dt / (1 / 90))), h = dt / n;
    for (let i = 0; i < n; i++) this.adim(h);
    this._gorsel(dt);
    // efektler: kayma izi + duman, hasar dumanı, yangın
    const hz = this.hiz();
    if (!this.patladi && this.y < .1) {
      const kay = (this.kayma || 0) > 3.2 || (this.elFreni && hz > 4) || (this.gaz > .9 && (this.vf || 0) < 8 && (this.vf || 0) > .5 && this === O.oyuncuArac && this.T.ivme > 8);
      this.izT -= dt;
      if (kay && this.izT <= 0) {
        this.izT = .025;
        for (const w of this.tekerler) if (!w.on || this.kayma > 5) { const wp = w.piv.getWorldPosition(_v()); O.efekt.lastikIzi(wp, this.h); if (Math.random() < .5) O.efekt.lastikDumani(wp, Math.min(1.4, (this.kayma || 2) / 6)); }
      }
      this.kaymaSes = kay ? Math.max(this.kayma || 0, 6) : (this.kayma || 0) * .3;
    }
    if (!this.patladi && this.can < 50) { this.dumT = (this.dumT || 0) - dt; if (this.dumT <= 0) { this.dumT = this.can < 25 ? .06 : .14; O.efekt.arabaDumani(this.p.clone().addScaledVector(this.ileri(), this.T.L * .38).setY(this.y + .95), this.can < 25); } }
    if (this.yaniyor > 0) {
      this.yaniyor -= dt;
      for (let i = 0; i < 2; i++) O.efekt.alev(this.p.clone().addScaledVector(this.ileri(), this.T.L * .36).setY(this.y + 1), 1.2);
      if (this.yaniyor <= 0) this.patla();
    }
    if (this.enkazAtes > 0) { this.enkazAtes -= dt; if (Math.random() < .6) O.efekt.alev(this.p.clone().setY(this.y + .9), 1.6); if (Math.random() < .3) O.efekt.arabaDumani(this.p.clone().setY(this.y + 1.4), 1); }
  }
  // ışın-araç (yönlendirilmiş kutu)
  isin(o, d, tMax) {
    const t = this.T, c = this.p.clone().setY(this.y + t.H / 2), lo = o.clone().sub(c), ch = Math.cos(-this.h), sh = Math.sin(-this.h);
    const rx = (v) => new THREE.Vector3(v.x * ch + v.z * sh, v.y, -v.x * sh + v.z * ch);
    const O2 = rx(lo), D = rx(d), H = [t.W / 2, t.H / 2, t.L / 2];
    let tmin = 0, tmax = tMax, ax = -1;
    const oa = [O2.x, O2.y, O2.z], da = [D.x, D.y, D.z];
    for (let a = 0; a < 3; a++) {
      if (Math.abs(da[a]) < 1e-9) { if (Math.abs(oa[a]) > H[a]) return null; continue; }
      let t1 = (-H[a] - oa[a]) / da[a], t2 = (H[a] - oa[a]) / da[a]; if (t1 > t2) [t1, t2] = [t2, t1];
      if (t1 > tmin) { tmin = t1; ax = a; } tmax = Math.min(tmax, t2); if (tmin > tmax) return null;
    }
    if (ax < 0) return null;
    const p = o.clone().addScaledVector(d, tmin);
    const nl = [0, 0, 0]; nl[ax] = -Math.sign(da[ax]);
    const n = new THREE.Vector3(nl[0], nl[1], nl[2]); const ch2 = Math.cos(this.h), sh2 = Math.sin(this.h);
    return { t: tmin, p, n: { x: n.x * ch2 + n.z * sh2, y: n.y, z: -n.x * sh2 + n.z * ch2 }, arac: this };
  }
  // kapı noktası (sol, sürücü)
  kapi() { const r = this.sag(); return this.p.clone().addScaledVector(r, -(this.T.W / 2 + .6)).addScaledVector(this.ileri(), .2); }
  kaldir() { this.oyun.sahne.remove(this.g); this.silindi = true; this.motorSes?.kapat(); this.sirenSes?.kapat(); }
}

// araç-araç ve araç-insan çarpışmaları
export function araclarCarpis(O, dt) {
  const A = O.araclar;
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
    const a = A[i], b = A[j];
    const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z; if (dx * dx + dz * dz > 49) continue;
    const fa = a.ileri(), fb = b.ileri();
    for (const ca of a.cember) for (const cb of b.cember) {
      const ax = a.p.x + fa.x * ca.z, az = a.p.z + fa.z * ca.z, bx = b.p.x + fb.x * cb.z, bz = b.p.z + fb.z * cb.z;
      const ex = bx - ax, ez = bz - az, d2 = ex * ex + ez * ez, rr = ca.r + cb.r;
      if (d2 > rr * rr || d2 < 1e-6) continue;
      const d = Math.sqrt(d2), nx = ex / d, nz = ez / d, pen = rr - d;
      const ma = a.T.kutle * (a.patladi ? 2 : 1), mb = b.T.kutle * (b.patladi ? 2 : 1), top = ma + mb;
      a.p.x -= nx * pen * mb / top; a.p.z -= nz * pen * mb / top; b.p.x += nx * pen * ma / top; b.p.z += nz * pen * ma / top;
      const rvx = b.v.x - a.v.x, rvz = b.v.z - a.v.z, vn = rvx * nx + rvz * nz;
      if (vn >= 0) continue;
      const jj = -(1.3) * vn / (1 / ma + 1 / mb);
      a.v.x -= nx * jj / ma; a.v.z -= nz * jj / ma; b.v.x += nx * jj / mb; b.v.z += nz * jj / mb;
      const crA = (fa.x * ca.z) * nz - (fa.z * ca.z) * nx, crB = (fb.x * cb.z) * nz - (fb.z * cb.z) * nx;
      a.w -= crA * jj / ma * .16; b.w += crB * jj / mb * .16;
      const guc = -vn;
      if (guc > 2) {
        const p = { x: (ax + bx) / 2, y: .7, z: (az + bz) / 2 };
        a.darbe(guc * mb / top * 1.4, p, { x: -nx, z: -nz }); b.darbe(guc * ma / top * 1.4, p, { x: nx, z: nz });
        if (a.ai) a.ai.carpti(b, guc); if (b.ai) b.ai.carpti(a, guc);
        O.aracCarpti?.(a, b, guc);
      }
    }
  }
  // insanlar
  for (const a of A) {
    const hz = a.hiz(); if (hz < .5) continue;
    const f = a.ileri();
    for (const k of O.insanlar()) {
      if (k === O.oyuncu && O.oyuncuArac) continue;
      const dx = k.p.x - a.p.x, dz = k.p.z - a.p.z; if (dx * dx + dz * dz > 16) continue;
      for (const c of a.cember) {
        const cx = a.p.x + f.x * c.z, cz = a.p.z + f.z * c.z, ex = k.p.x - cx, ez = k.p.z - cz, d2 = ex * ex + ez * ez, rr = c.r + .32;
        if (d2 > rr * rr) continue;
        const d = Math.sqrt(d2) || .01, nx = ex / d, nz = ez / d, vn = a.v.x * nx + a.v.z * nz;
        if (!k.canli) { if (k.bez && hz > 2) for (const n in k.bez.P) { const q = k.bez.P[n]; if ((q.p.x - cx) ** 2 + (q.p.z - cz) ** 2 < 1.4) k.bez.it(n, new THREE.Vector3(a.v.x * .9, 1.5, a.v.z * .9)); k.bez.t = Math.min(k.bez.t, 3); } break; }
        if (vn > 3.5) {
          const yukari = Math.min(6, hz * .35);
          const v = new THREE.Vector3(a.v.x * 1.05 + nx * 2, yukari, a.v.z * 1.05 + nz * 2);
          O.ezildi(k, a, v, hz);
          a.v.multiplyScalar(.92); a.pit.v += .8; O.ses.carpisma(k.p, Math.min(.8, hz / 25));
        } else { k.p.x = cx + nx * rr; k.p.z = cz + nz * rr; }
        break;
      }
    }
  }
}

// ---------- Trafik sürücüsü (şerit grafiği + pure pursuit) ----------
const yon4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export class Surucu {
  constructor(arac, O) { this.a = arac; this.O = O; this.rota = []; this.korku = 0; this.takildi = 0; this.geriT = 0; this.hizH = 10 + Math.random() * 4; this.kornaT = 0; }
  // (i,j) kavşağından di yönünde çıkış
  baslat(i, j, di, ileri = .3) {
    this.i = i; this.j = j; this.di = di;
    const [dx, dz] = yon4[di];
    const a = this.O.dunya.kv(i, j), b = this.O.dunya.kv(i + dx, j + dz);
    const sx = -dz, sz = dx; // sağ: (-fz, fx)
    const ox = sx * SERIT, oz = sz * SERIT;
    const p0 = { x: a.x + dx * (YOL / 2 + 1) + ox, z: a.z + dz * (YOL / 2 + 1) + oz }, p1 = { x: b.x - dx * (YOL / 2 + 1) + ox, z: b.z - dz * (YOL / 2 + 1) + oz };
    const s = ileri;
    this.a.yerlestir(p0.x + (p1.x - p0.x) * s, p0.z + (p1.z - p0.z) * s, Math.atan2(dx, dz));
    this.rota = [p0, p1].map((p) => ({ ...p, k: 0 }));
    this.i += dx; this.j += dz; // hedef kavşak
    this._uzat(); this._uzat();
  }
  _uzat() {
    const D = this.O.dunya, [dx, dz] = yon4[this.di];
    const secenek = [];
    for (const [nd, w] of [[this.di, 3], [(this.di + 1) % 4, 1.2], [(this.di + 3) % 4, 1.2]]) { const [ex, ez] = yon4[nd]; if (D.kv(this.i + ex, this.j + ez)) secenek.push([nd, w]); }
    if (!secenek.length) secenek.push([(this.di + 2) % 4, 1]);
    let r = Math.random() * secenek.reduce((s, x) => s + x[1], 0), nd = secenek[0][0];
    for (const [d, w] of secenek) { r -= w; if (r <= 0) { nd = d; break; } }
    const c = D.kv(this.i, this.j), [ex, ez] = yon4[nd];
    const g = { x: c.x - dx * (YOL / 2 + 1) + -dz * SERIT, z: c.z - dz * (YOL / 2 + 1) + dx * SERIT };
    const cik = { x: c.x + ex * (YOL / 2 + 1) + -ez * SERIT, z: c.z + ez * (YOL / 2 + 1) + ex * SERIT };
    let ctrl;
    if (nd === this.di) ctrl = { x: (g.x + cik.x) / 2, z: (g.z + cik.z) / 2 };
    else if (nd === (this.di + 2) % 4) ctrl = { x: c.x + dx * 4, z: c.z + dz * 4 };
    else ctrl = { x: c.x + -dz * SERIT + -ez * SERIT, z: c.z + dx * SERIT + ex * SERIT };
    for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t; this.rota.push({ x: u * u * g.x + 2 * u * t * ctrl.x + t * t * cik.x, z: u * u * g.z + 2 * u * t * ctrl.z + t * t * cik.z, k: nd === this.di ? 0 : 1 }); }
    const n = D.kv(this.i + ex, this.j + ez);
    this.rota.push({ x: n.x - ex * (YOL / 2 + 1) + -ez * SERIT, z: n.z - ez * (YOL / 2 + 1) + ex * SERIT, k: 0 });
    this.di = nd; this.i += ex; this.j += ez;
  }
  carpti(diger, guc) { if (guc > 4) { this.korku = Math.max(this.korku, 6); this.kornaT = 0; } if (diger === this.O.oyuncuArac && guc > 3) this.ofke = 4; }
  sur(dt) {
    const a = this.a, O = this.O;
    if (a.can <= 0 || a.patladi || !a.surucu) { a.gaz = 0; a.fren = a.patladi ? 0 : .6; a.dir = 0; return; }
    if (this.dur) { a.gaz = 0; a.fren = 1; a.dir = 0; return; }
    this.korku = Math.max(0, this.korku - dt);
    // geçilen noktaları at
    while (this.rota.length > 2) {
      const p = this.rota[0], q = this.rota[1];
      const vx = q.x - p.x, vz = q.z - p.z, L2 = vx * vx + vz * vz || 1, t = ((a.p.x - p.x) * vx + (a.p.z - p.z) * vz) / L2;
      if (t > 1) this.rota.shift(); else break;
    }
    if (this.rota.length < 12) this._uzat();
    // ileri bakış noktası
    const f = a.ileri(), hz = a.hiz(), Ld = 5.5 + hz * .45;
    let kalan = Ld, hedef = this.rota[this.rota.length - 1], kv = 0;
    let px = a.p.x, pz = a.p.z;
    for (let i = 1; i < this.rota.length; i++) {
      const q = this.rota[i], dx = q.x - px, dz = q.z - pz, d = Math.hypot(dx, dz);
      if (q.k) kv = Math.max(kv, 1 - (Ld - kalan) / (Ld + 8));
      if (d >= kalan) { hedef = { x: px + dx / d * kalan, z: pz + dz / d * kalan }; break; }
      kalan -= d; px = q.x; pz = q.z;
    }
    // yaklaşan dönüş için yavaşla
    let donus = 0; { let s = 0; for (let i = 1; i < Math.min(this.rota.length, 14); i++) { const q = this.rota[i]; s += Math.hypot(q.x - this.rota[i - 1].x, q.z - this.rota[i - 1].z); if (s > 22) break; if (q.k) { donus = 1 - s / 22; break; } } }
    const tx = hedef.x - a.p.x, tz = hedef.z - a.p.z, lx = tx * a.sag().x + tz * a.sag().z, lz = tx * f.x + tz * f.z;
    const alfa = Math.atan2(lx, lz), delta = Math.atan(2 * a.T.dingil * Math.sin(alfa) / Ld);
    let istenen = (this.korku > 0 ? 22 : this.hizH) * (1 - donus * .55);
    // önündeki engeller
    let engel = 99;
    const tara = (x, z, gen) => { const rx = x - a.p.x, rz = z - a.p.z, ileri = rx * f.x + rz * f.z, yan = Math.abs(rx * a.sag().x + rz * a.sag().z); if (ileri > 0 && ileri < 22 && yan < gen) engel = Math.min(engel, ileri); };
    for (const b of O.araclar) if (b !== a) tara(b.p.x, b.p.z, 2.1);
    const oyuncuEngel = engel;
    for (const k of O.insanlar()) if (k.canli && (k !== O.oyuncu || !O.oyuncuArac)) tara(k.p.x, k.p.z, 1.5);
    if (this.korku <= 0) istenen = Math.min(istenen, Math.max(0, (engel - 6.5) * .9));
    else if (engel < 5) istenen = Math.min(istenen, 3);
    // takılma
    if (istenen < .5 && hz < .5) { this.takildi += dt; if (this.takildi > 3 && O.zaman - this.kornaT > 2.5 && Math.random() < .02) { O.ses.korna(a.p); this.kornaT = O.zaman; } }
    else this.takildi = Math.max(0, this.takildi - dt);
    if (this.takildi > 7) { istenen = 6; if (this.takildi > 9) this.takildi = 0; }
    a.dir = Math.max(-1, Math.min(1, delta / .5));
    const vf = a.v.dot(f);
    if (vf < istenen - .5) { a.gaz = Math.min(1, (istenen - vf) * .35); a.fren = 0; }
    else if (vf > istenen + .8) { a.gaz = 0; a.fren = Math.min(1, (vf - istenen) * .2); }
    else { a.gaz = .15; a.fren = 0; }
    a.elFreni = false;
  }
}

// ---------- Polis sürücüsü (kovalama) ----------
export class PolisSurucu {
  constructor(arac, O) { this.a = arac; this.O = O; this.geriT = 0; this.takildi = 0; this.inis = false; this.hizH = 40; }
  carpti(d, g) { if (d === this.O.oyuncuArac && g > 3 && this.O.aranma > 0) this.O.aranmaEkle(0, "polise çarptın"); }
  sur(dt) {
    const a = this.a, O = this.O;
    a.sirenAcik = O.aranma > 0 && !a.patladi && a.can > 0;
    if (a.can <= 0 || a.patladi || !a.surucu) { a.gaz = 0; a.fren = .5; return; }
    const hedef = O.oyuncuHedef();
    if (!hedef || O.aranma <= 0) { a.gaz = 0; a.fren = .6; a.dir = 0; return; }
    const f = a.ileri(), r = a.sag(), hz = a.hiz();
    const ov = O.oyuncuArac ? O.oyuncuArac.v : O.oyuncu.v, ongoru = Math.min(1.2, Math.hypot(hedef.x - a.p.x, hedef.z - a.p.z) / 30);
    const tx = hedef.x + ov.x * ongoru - a.p.x, tz = hedef.z + ov.z * ongoru - a.p.z, d = Math.hypot(tx, tz);
    let lx = tx * r.x + tz * r.z, lz = tx * f.x + tz * f.z;
    // engelden kaçınma: 3 ışın
    const D = O.dunya, o = a.p.clone().setY(.8), bak = (ang, L) => { const c = Math.cos(a.h + ang), s = Math.sin(a.h + ang); const h = D.isin(o, new THREE.Vector3(s, 0, c), L); return h ? h.t : L; };
    const L = 8 + hz * .7, on = bak(0, L), sl = bak(.45, L * .8), sg = bak(-.45, L * .8);
    let kac = 0; if (on < L) kac = sl > sg ? 1 : -1;
    let delta = Math.atan2(lx, lz) * 1.2 + kac * .5 * (1 - on / L);
    // yaya oyuncuya ulaştıysa dur ve memurları indir
    const yaya = !O.oyuncuArac;
    let istenen = this.hizH;
    if (yaya && d < 18) istenen = Math.max(0, (d - 9) * 1.2);
    else if (!yaya && d < 14) istenen = Math.max(8, (ov.length ? Math.hypot(ov.x, ov.z) : 10) + 4);
    if (lz < 0 && d < 25) { istenen = Math.min(istenen, 9); }
    // geri vites
    if (this.geriT > 0) { this.geriT -= dt; a.gaz = 0; a.fren = 1; a.dir = -Math.sign(delta) || 1; a.elFreni = false; return; }
    if (hz < 1.2 && istenen > 3) { this.takildi += dt; if (this.takildi > 1.3) { this.geriT = 1.1; this.takildi = 0; } } else this.takildi = 0;
    a.dir = Math.max(-1, Math.min(1, delta / .45));
    const vf = a.v.dot(f);
    a.elFreni = Math.abs(delta) > 1.2 && vf > 12;
    if (vf < istenen) { a.gaz = Math.min(1, (istenen - vf) * .3 + .2); a.fren = 0; } else { a.gaz = 0; a.fren = Math.min(1, (vf - istenen) * .15); }
    if (yaya && d < 16 && hz < 1.5 && !this.inis) { this.inis = true; O.polisIndir(a); }
    if (!yaya) this.inis = false;
  }
}

// rastgele şerit başlangıcı: oyuncuya uzaklık aralığında
export function seritSec(O, enaz, encok, gorunmesin = true) {
  for (let deneme = 0; deneme < 40; deneme++) {
    const i = Math.floor(Math.random() * (N + 1)), j = Math.floor(Math.random() * (N + 1)), di = Math.floor(Math.random() * 4);
    const [dx, dz] = yon4[di]; if (!O.dunya.kv(i + dx, j + dz)) continue;
    const s = .15 + Math.random() * .7, a = O.dunya.kv(i, j), b = O.dunya.kv(i + dx, j + dz);
    const x = a.x + (b.x - a.x) * s - dz * SERIT, z = a.z + (b.z - a.z) * s + dx * SERIT;
    const m = O.odak(), d = Math.hypot(x - m.x, z - m.z);
    if (d < enaz || d > encok) continue;
    if (gorunmesin && O.gorunurMu(new THREE.Vector3(x, 1, z)) && d < encok * .8) continue;
    if (O.araclar.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 9)) continue;
    return { i, j, di, s };
  }
  return null;
}

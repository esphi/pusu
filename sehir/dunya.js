// Serbest Şehir — şehir üretimi: yol ızgarası, bloklar, binalar, park/otopark/meydan, sokak eşyaları,
// çarpışma kutuları (ızgara dizinli), trafik şerit grafiği ve yaya kaldırım grafiği.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const BLOK = 44, YOL = 16, P = BLOK + YOL, N = 7, BOYUT = N * P, YARI = BOYUT / 2;
export const SERIT = 3.2, KAL = .15; // şerit merkezi yol ortasından, kaldırım yüksekliği
export const SINIR = YARI + 34;
export const yolX = (i) => -YARI + i * P;

export function rastgele(tohum) {
  let a = tohum >>> 0;
  const r = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.ar = (a, b) => a + (b - a) * r();
  r.tam = (a, b) => Math.floor(a + (b - a + 1) * r());
  r.sec = (l) => l[Math.floor(r() * l.length)];
  return r;
}

// ---------- doku yardımcıları ----------
const yukleResim = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const tuval = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
function dokuYap(c, tekrar = true, aniso = 8) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function dosyaDoku(yukleyici, ad, renk = true) {
  const t = yukleyici.load(`doku/${ad}.webp`);
  if (renk) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

// Cephe: sıva dokusu + pencere ızgarası (4 sütun × 4 kat = 12 m × 12 m). Renk tonlu sıva.
function cepheDokusu(siva, ton, rnd, tip) {
  const [c, x] = tuval(512, 512);
  x.fillStyle = ton; x.fillRect(0, 0, 512, 512);
  if (siva) { x.globalAlpha = .55; x.globalCompositeOperation = "multiply"; x.drawImage(siva, 0, 0, 512, 512); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; }
  const kat = 128, sut = 128;
  // kat bantları
  x.fillStyle = "rgba(0,0,0,.10)";
  for (let k = 0; k < 4; k++) x.fillRect(0, k * kat + kat - 7, 512, 5);
  for (let k = 0; k < 4; k++) for (let s = 0; s < 4; s++) {
    const px = s * sut, py = k * kat;
    const ww = tip === 2 ? 74 : 56, wh = tip === 2 ? 78 : 70, wx = px + (sut - ww) / 2, wy = py + 24;
    // pervaz
    x.fillStyle = "rgba(255,255,255,.55)"; x.fillRect(wx - 6, wy - 6, ww + 12, wh + 14);
    x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(wx - 6, wy + wh + 4, ww + 12, 4);
    // cam: gökyüzü yansıması degrade
    const g = x.createLinearGradient(wx, wy, wx + ww * .6, wy + wh);
    const perde = rnd() < .3;
    g.addColorStop(0, perde ? "#c9b9a0" : "#8fb3cf"); g.addColorStop(.45, perde ? "#a8957a" : "#3f5a73"); g.addColorStop(1, perde ? "#7d6c58" : "#1b2633");
    x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
    // çerçeve kayıtları
    x.fillStyle = tip === 1 ? "#5a4636" : "#e9e6df";
    x.fillRect(wx + ww / 2 - 2, wy, 4, wh); x.fillRect(wx, wy + wh * .32, ww, 4);
    x.strokeStyle = x.fillStyle; x.lineWidth = 4; x.strokeRect(wx + 2, wy + 2, ww - 4, wh - 4);
    // ışık parlaması
    x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.moveTo(wx + 6, wy + 6); x.lineTo(wx + ww * .45, wy + 6); x.lineTo(wx + 6, wy + wh * .55); x.fill();
    if (rnd() < .25) { x.fillStyle = "rgba(60,40,30,.55)"; x.fillRect(wx, wy, ww, wh * (.3 + rnd() * .5)); } // panjur
  }
  // kir lekeleri
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(40,30,20,${.03 + rnd() * .05})`; const px = rnd() * 512; x.fillRect(px, rnd() * 512, 2 + rnd() * 3, 20 + rnd() * 60); }
  return dokuYap(c);
}
// Zemin kat dükkan cephesi (12 m genişlik × 4.5 m): vitrin + kapı + tabela bandı
function dukkanDokusu(rnd) {
  const [c, x] = tuval(512, 192);
  x.fillStyle = "#3a3632"; x.fillRect(0, 0, 512, 192);
  const renkler = ["#7a2f24", "#2b4a6b", "#2e5b3a", "#6b5a2a", "#4a2b5a", "#5c5c5c"];
  for (let s = 0; s < 2; s++) {
    const px = s * 256;
    x.fillStyle = renkler[Math.floor(rnd() * renkler.length)]; x.fillRect(px + 6, 4, 244, 46); // tabela zemini
    const g = x.createLinearGradient(px, 60, px + 120, 190);
    g.addColorStop(0, "#9fbad0"); g.addColorStop(.5, "#3e5669"); g.addColorStop(1, "#15202b");
    x.fillStyle = "#1d1b19"; x.fillRect(px + 10, 56, 236, 136);
    x.fillStyle = g; x.fillRect(px + 16, 62, 150, 124); // vitrin
    x.fillStyle = "#2a1e16"; x.fillRect(px + 176, 62, 64, 130); // kapı
    x.fillStyle = "rgba(160,200,230,.5)"; x.fillRect(px + 184, 70, 48, 70);
    x.fillStyle = "rgba(255,240,200,.25)"; x.fillRect(px + 24, 120, 134, 60); // içerisi ışık
    x.fillStyle = "rgba(255,255,255,.2)"; x.beginPath(); x.moveTo(px + 20, 66); x.lineTo(px + 90, 66); x.lineTo(px + 20, 140); x.fill();
  }
  return dokuYap(c);
}
const TABELALAR = ["BAKKAL", "BERBER", "ECZANE", "KASAP", "FIRIN", "ÇAY OCAĞI", "TEKEL", "KUAFÖR", "DÖNER", "LOKANTA", "KIRTASİYE", "OPTİK", "EMLAK", "TERZİ", "BÜFE", "PİDECİ", "MANAV", "KUYUMCU", "OTO YIKAMA", "KAHVEHANE", "TATLICI", "NALBUR", "ÇİÇEKÇİ", "SİMİTÇİ", "KÖFTECİ", "FOTOĞRAFÇI", "LOSTRA", "MUHALLEBİCİ", "BALIKÇI", "ŞARKÜTERİ", "SAATÇİ", "KUNDURACI"];
function tabelaAtlasi() {
  const [c, x] = tuval(1024, 1024);
  const zem = ["#c0392b", "#1f5f99", "#1e7a46", "#d38b1a", "#6c3483", "#20262e", "#a93226", "#117a65"];
  TABELALAR.forEach((ad, i) => {
    const col = i % 2, row = Math.floor(i / 2), px = col * 512, py = row * 64;
    x.fillStyle = zem[i % zem.length]; x.fillRect(px, py, 512, 64);
    x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(px, py, 512, 6);
    x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(px, py + 58, 512, 6);
    x.font = "800 42px BarlowC, Arial Narrow, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillStyle = "rgba(0,0,0,.35)"; x.fillText(ad, px + 258, py + 35);
    x.fillStyle = i % 3 === 0 ? "#ffe28a" : "#ffffff"; x.fillText(ad, px + 256, py + 33);
  });
  const t = dokuYap(c, false); t.anisotropy = 8;
  return t;
}
function cimDokusu() {
  const [c, x] = tuval(256, 256);
  x.fillStyle = "#4d6b2e"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { const g = 80 + Math.random() * 70 | 0; x.fillStyle = `rgba(${g * .55 | 0},${g},${g * .35 | 0},.5)`; x.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 2 + Math.random() * 4); }
  for (let i = 0; i < 30; i++) { x.fillStyle = "rgba(110,90,50,.12)"; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, 6 + Math.random() * 20, 0, 7); x.fill(); }
  return dokuYap(c);
}
function cizgiDokusu() { // yol çizgisi + yaya geçidi için beyaz, kenarları yıpranmış
  const [c, x] = tuval(64, 64);
  x.fillStyle = "#f1efe8"; x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(80,80,80,${Math.random() * .35})`; x.fillRect(Math.random() * 64, Math.random() * 64, 2, 2); }
  return dokuYap(c);
}

// UV'leri metreye göre ölçekleyen kutu
function kutuGeo(w, h, d, x, y, z, olc = 12, uvOff = [0, 0]) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const yuz = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k;
    uv.setXY(i, uv.getX(i) * yuz[f][0] / olc + uvOff[0], uv.getY(i) * yuz[f][1] / olc + uvOff[1]);
  }
  g.translate(x, y, z);
  return g;
}
const renkli = (g, renk) => {
  const c = new THREE.Color(renk), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  return g;
};

export class Dunya {
  constructor(sahne) {
    this.sahne = sahne;
    this.kutular = []; this.cemberler = [];
    this.izg = new Map(); this.HC = 16;
    this.rnd = rastgele(20261209);
    this.bloklar = [];
    this.parkYerleri = [];
    this.ozel = {};
  }
  // ---------- çarpışma ----------
  _ekle(o) {
    const H = this.HC, x0 = Math.floor(o.x0 / H), x1 = Math.floor(o.x1 / H), z0 = Math.floor(o.z0 / H), z1 = Math.floor(o.z1 / H);
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i * 4096 + j; (this.izg.get(k) || this.izg.set(k, []).get(k)).push(o); }
  }
  kutu(x0, z0, x1, z1, h, y0 = 0, tip = "beton") { const o = { k: 1, x0, z0, x1, z1, y0, h, tip }; this.kutular.push(o); this._ekle(o); return o; }
  cember(x, z, r, h, tip = "metal") { const o = { k: 0, x, z, r, h, y0: 0, x0: x - r, x1: x + r, z0: z - r, z1: z + r, tip }; this.cemberler.push(o); this._ekle(o); return o; }
  yakin(x, z, r, cb) {
    const H = this.HC, x0 = Math.floor((x - r) / H), x1 = Math.floor((x + r) / H), z0 = Math.floor((z - r) / H), z1 = Math.floor((z + r) / H);
    const gor = this._gor || (this._gor = new Set()); gor.clear();
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) {
      const l = this.izg.get(i * 4096 + j); if (!l) continue;
      for (const o of l) if (!gor.has(o)) { gor.add(o); cb(o); }
    }
  }
  // daire (x,z,r) çarpışmayı çöz; y: ayak yüksekliği (yüksekliği aşan engel atlanır). Dönüş: normal toplamı veya null
  coz(p, r, y = 0, boy = 1.7) {
    let nx = 0, nz = 0, var_ = false;
    this.yakin(p.x, p.z, r + 1, (o) => {
      if (y > o.y0 + o.h - .05 || y + boy < o.y0) return;
      if (o.k) {
        const cx = Math.max(o.x0, Math.min(p.x, o.x1)), cz = Math.max(o.z0, Math.min(p.z, o.z1));
        let dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
        if (d2 > r * r) return;
        if (d2 < 1e-8) { // içeride: en yakın kenara it
          const l = p.x - o.x0, rr = o.x1 - p.x, u = p.z - o.z0, a = o.z1 - p.z, m = Math.min(l, rr, u, a);
          if (m === l) { dx = -1; dz = 0; p.x = o.x0 - r; } else if (m === rr) { dx = 1; dz = 0; p.x = o.x1 + r; } else if (m === u) { dx = 0; dz = -1; p.z = o.z0 - r; } else { dx = 0; dz = 1; p.z = o.z1 + r; }
          nx += dx; nz += dz; var_ = true; return;
        }
        const d = Math.sqrt(d2), k = (r - d) / d;
        p.x += dx * k; p.z += dz * k; nx += dx / d; nz += dz / d; var_ = true;
      } else {
        const dx = p.x - o.x, dz = p.z - o.z, d2 = dx * dx + dz * dz, rr = r + o.r;
        if (d2 > rr * rr || d2 < 1e-8) return;
        const d = Math.sqrt(d2), k = (rr - d) / d;
        p.x += dx * k; p.z += dz * k; nx += dx / d; nz += dz / d; var_ = true;
      }
    });
    if (Math.abs(p.x) > SINIR) { nx += -Math.sign(p.x); p.x = Math.sign(p.x) * SINIR; var_ = true; }
    if (Math.abs(p.z) > SINIR) { nz += -Math.sign(p.z); p.z = Math.sign(p.z) * SINIR; var_ = true; }
    if (!var_) return null;
    const l = Math.hypot(nx, nz) || 1;
    return { x: nx / l, z: nz / l };
  }
  // ışın: o (Vector3), d (birim), en çok t → {t, n:{x,y,z}, tip} | null. Zemin y=0 dahil.
  isin(o, d, tMax = 200) {
    let en = tMax, n = null, tip = null;
    if (d.y < -1e-6) { const t = (this.yer(o.x + d.x * (-o.y / d.y), o.z + d.z * (-o.y / d.y)) - o.y) / d.y; if (t > 0 && t < en) { en = t; n = { x: 0, y: 1, z: 0 }; tip = "zemin"; } }
    // ızgara üzerinde ışın boyunca hücreler (kaba DDA: adım 8 m)
    const gor = this._gor2 || (this._gor2 = new Set()); gor.clear();
    const H = this.HC, adim = H * .5, top = Math.min(tMax, 400);
    for (let s = 0; s <= top + adim && s <= en + adim; s += adim) {
      const px = o.x + d.x * s, pz = o.z + d.z * s;
      const ci = Math.floor(px / H), cj = Math.floor(pz / H);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const l = this.izg.get((ci + a) * 4096 + cj + b); if (!l) continue;
        for (const ob of l) {
          if (gor.has(ob)) continue; gor.add(ob);
          const r = ob.k ? isinKutu(o, d, ob) : isinSilindir(o, d, ob);
          if (r && r.t < en) { en = r.t; n = r.n; tip = ob.tip; }
        }
      }
    }
    return n ? { t: en, n, tip } : null;
  }
  gorus(a, b) {
    const d = b.clone().sub(a), L = d.length(); d.multiplyScalar(1 / L);
    const r = this.isin(a, d, L);
    return !r;
  }
  yer(x, z) {
    // kaldırım/blok yüksekliği
    const u = x + YARI, v = z + YARI;
    if (u < 0 || v < 0 || u > BOYUT || v > BOYUT) return Math.abs(x) < YARI + 8 && Math.abs(z) < YARI + 8 ? 0 : KAL;
    const fu = u % P, fv = v % P;
    return fu > YOL / 2 && fu < P - YOL / 2 && fv > YOL / 2 && fv < P - YOL / 2 ? KAL : 0;
  }
  yolda(x, z, pay = 0) { const u = ((x + YARI) % P + P) % P, v = ((z + YARI) % P + P) % P; return u < YOL / 2 + pay || u > P - YOL / 2 - pay || v < YOL / 2 + pay || v > P - YOL / 2 - pay; }

  // ---------- kurulum ----------
  async kur(ilerle = () => {}) {
    const S = this.sahne, rnd = this.rnd, yk = new THREE.TextureLoader();
    const siva = await yukleResim("doku/clay_plaster_d.webp");
    ilerle(.05);
    // malzemeler
    const asfaltD = dosyaDoku(yk, "asphalt_02_d"), asfaltN = dosyaDoku(yk, "asphalt_02_n", false), asfaltR = dosyaDoku(yk, "asphalt_02_r", false);
    const kaldD = dosyaDoku(yk, "concrete_tiles_02_d"), kaldN = dosyaDoku(yk, "concrete_tiles_02_n", false);
    const meyD = dosyaDoku(yk, "cobblestone_floor_08_d"), meyN = dosyaDoku(yk, "cobblestone_floor_08_n", false);
    const duvarD = dosyaDoku(yk, "concrete_wall_008_d");
    const tasD = dosyaDoku(yk, "stone_tiles_02_d");
    const cim = cimDokusu();
    for (const t of [asfaltD, asfaltN, asfaltR]) t.repeat.set(BOYUT / 9, BOYUT / 9);
    const M = {
      asfalt: new THREE.MeshStandardMaterial({ map: asfaltD, normalMap: asfaltN, roughnessMap: asfaltR, roughness: 1, color: "#9a9a9a" }),
      kald: new THREE.MeshStandardMaterial({ map: kaldD, normalMap: kaldN, roughness: .92, color: "#d8d2c8" }),
      meydan: new THREE.MeshStandardMaterial({ map: meyD, normalMap: meyN, roughness: .9, color: "#cfc4b4" }),
      cim: new THREE.MeshStandardMaterial({ map: cim, roughness: 1, color: "#b8c9a0" }),
      beton: new THREE.MeshStandardMaterial({ map: duvarD, roughness: .9, color: "#b9b4aa" }),
      tas: new THREE.MeshStandardMaterial({ map: tasD, roughness: .85, color: "#e2dccf" }),
      cati: new THREE.MeshStandardMaterial({ color: "#5d5a55", roughness: .95 }),
      boya: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, metalness: .05 }),
      cizgi: new THREE.MeshStandardMaterial({ map: cizgiDokusu(), roughness: .8, color: "#f3f1ea", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      sari: new THREE.MeshStandardMaterial({ color: "#e8b923", roughness: .8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      dukkan: new THREE.MeshStandardMaterial({ map: dukkanDokusu(rnd), roughness: .5, metalness: .1 }),
      tabela: new THREE.MeshStandardMaterial({ map: tabelaAtlasi(), roughness: .6, emissive: "#ffffff", emissiveIntensity: .12 }),
    };
    M.tabela.emissiveMap = M.tabela.map;
    this.M = M;
    const tonlar = ["#efe3cc", "#e2b48f", "#cfd8dc", "#e9d28c", "#d9a38f", "#c7c1b5", "#f1ead8", "#b9c9b0"];
    const cepheler = tonlar.map((t, i) => new THREE.MeshStandardMaterial({ map: cepheDokusu(siva, t, rnd, i % 3), roughness: .82, metalness: .02 }));
    ilerle(.15);
    const kova = new Map(); // malzeme → geometriler
    const ekle = (m, g) => (kova.get(m) || kova.set(m, []).get(m)).push(g);

    // zemin: asfalt (tüm şehir) + dış çim
    {
      const g = new THREE.PlaneGeometry(BOYUT + YOL, BOYUT + YOL).rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, M.asfalt); m.receiveShadow = true; S.add(m);
      const dis = new THREE.PlaneGeometry(SINIR * 2 + 600, SINIR * 2 + 600).rotateX(-Math.PI / 2).translate(0, -.02, 0);
      const uv = dis.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 140, uv.getY(i) * 140);
      const d = new THREE.Mesh(dis, M.cim); d.receiveShadow = true; S.add(d);
    }
    // yol çizgileri (kesikli orta çizgi), yaya geçitleri, durma çizgileri
    {
      const cz = [], sr = [];
      const serit = (x, z, w, l, rot) => { const g = new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2); if (rot) g.rotateY(Math.PI / 2); g.translate(x, .012, z); return g; };
      for (let i = 0; i <= N; i++) {
        const c = yolX(i);
        for (let j = 0; j < N; j++) {
          const a = yolX(j) + YOL / 2 + 2, b = yolX(j + 1) - YOL / 2 - 2;
          for (let s = a; s < b - 2; s += 6) { cz.push(serit(c - .09, s + 1.5, .12, 3)); cz.push(serit(c + .09, s + 1.5, .12, 3)); }
          for (let s = a; s < b - 2; s += 6) { cz.push(serit(s + 1.5, c - .09, .12, 3, 1)); cz.push(serit(s + 1.5, c + .09, .12, 3, 1)); }
          // kenar çizgileri
          for (const k of [-1, 1]) { sr.push(serit(c + k * 4.95, (a + b) / 2, .14, b - a)); sr.push(serit((a + b) / 2, c + k * 4.95, .14, b - a, 1)); }
        }
      }
      for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
        const x = yolX(i), z = yolX(j);
        for (const k of [-1, 1]) {
          // yaya geçidi: kavşağın dört kolu
          for (let s = -6.6; s <= 6.6; s += 1.1) {
            cz.push(serit(x + s, z + k * (YOL / 2 + 1.6), .55, 2.6));
            cz.push(serit(x + k * (YOL / 2 + 1.6), z + s, .55, 2.6, 1));
          }
          // durma çizgisi
          cz.push(serit(x + k * SERIT * .5 + k * .1, z - k * (YOL / 2 + 3.3), 4.8, .35, 1).rotateY(0));
          cz.push(serit(x + k * (YOL / 2 + 3.3), z + k * SERIT * .5 + k * .1, .35, 4.8, 0));
        }
      }
      const m1 = new THREE.Mesh(mergeGeometries(cz), M.cizgi); m1.receiveShadow = true; S.add(m1);
      const m2 = new THREE.Mesh(mergeGeometries(sr), M.cizgi); m2.receiveShadow = true; S.add(m2);
    }
    ilerle(.25);

    // bloklar
    const tabelaUV = (i) => { const col = i % 2, row = Math.floor(i / 2); return [col * .5, 1 - (row + 1) / 16, col * .5 + .5, 1 - row / 16]; };
    const tabelalar = [];
    const tabelaEkle = (x, y, z, w, h, ny) => {
      const g = new THREE.PlaneGeometry(w, h);
      const [u0, v0, u1, v1] = tabelaUV(Math.floor(rnd() * TABELALAR.length));
      const uv = g.attributes.uv; uv.setXY(0, u0, v1); uv.setXY(1, u1, v1); uv.setXY(2, u0, v0); uv.setXY(3, u1, v0);
      g.rotateY(ny); g.translate(x, y, z); tabelalar.push(g);
    };
    const binaYap = (x0, z0, x1, z1, h, cep, sokakYon) => {
      // zemin kat (dükkan) + üst katlar + çatı + çatı eşyaları
      const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, zk = 4.5;
      ekle(M.dukkan, kutuGeo(w, zk, d, cx, KAL + zk / 2, cz, 12, [0, 0]).scale(1, 1, 1));
      // dükkan dokusu 12 m × 4.5 m: dikey uv'yi 0..1 yap
      const gd = kova.get(M.dukkan).at(-1), uv = gd.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 12 / zk);
      const ust = h - zk;
      ekle(cep, kutuGeo(w, ust, d, cx, KAL + zk + ust / 2, cz, 12, [rnd() < .5 ? 0 : .5, 0]));
      // kat silmesi ve çatı parapeti
      ekle(M.boya, renkli(new THREE.BoxGeometry(w + .3, .35, d + .3).translate(cx, KAL + zk, cz), "#8a847a"));
      ekle(M.boya, renkli(new THREE.BoxGeometry(w + .2, .6, d + .2).translate(cx, KAL + h + .3, cz), "#9b958a"));
      ekle(M.cati, new THREE.BoxGeometry(w - .2, .1, d - .2).translate(cx, KAL + h + .05, cz));
      // çatı eşyaları
      const n = rnd.tam(1, 4);
      for (let i = 0; i < n; i++) {
        const ex = rnd.ar(x0 + 2, x1 - 2), ez = rnd.ar(z0 + 2, z1 - 2);
        if (rnd() < .5) ekle(M.boya, renkli(new THREE.BoxGeometry(rnd.ar(1, 2.2), rnd.ar(.8, 1.4), rnd.ar(1, 2)).translate(ex, KAL + h + .6, ez), "#b5b5b0"));
        else { ekle(M.boya, renkli(new THREE.CylinderGeometry(.7, .7, 1.6, 10).translate(ex, KAL + h + 1.1, ez), "#e6e6e0")); ekle(M.boya, renkli(new THREE.BoxGeometry(1.6, .3, 1.6).translate(ex, KAL + h + .15, ez), "#6a6a66")); }
      }
      if (rnd() < .4) { const ex = rnd.ar(x0 + 1, x1 - 1), ez = rnd.ar(z0 + 1, z1 - 1); ekle(M.boya, renkli(new THREE.CylinderGeometry(.03, .03, 3, 4).translate(ex, KAL + h + 1.5, ez), "#333")); } // anten
      // sokağa bakan yüzlerde balkon + tente + tabela
      for (const [yx, yz] of sokakYon) {
        const uzun = yx ? d : w, n2 = Math.floor(uzun / 3);
        // tabela: zemin kat üstü (dükkan dokusunda tabela bandı y≈3.6–4.3)
        for (let s = 0; s < Math.floor(uzun / 6); s++) {
          const o = -uzun / 2 + 3 + s * 6;
          const tx = yx ? (yx > 0 ? x1 + .06 : x0 - .06) : cx + o, tz = yz ? (yz > 0 ? z1 + .06 : z0 - .06) : cz + o;
          tabelaEkle(tx, KAL + 3.95, tz, 5.2, .72, yx ? (yx > 0 ? Math.PI / 2 : -Math.PI / 2) : (yz > 0 ? 0 : Math.PI));
          if (rnd() < .55) { // tente
            const tw = 4.6, renk = rnd.sec(["#a8322a", "#2a6a3a", "#2a4a8a", "#c08a2a", "#6a2a6a"]);
            const g = new THREE.BoxGeometry(yx ? 1.4 : tw, .08, yx ? tw : 1.4);
            g.rotateX(yz ? yz * -.32 : 0); g.rotateZ(yx ? yx * .32 : 0);
            g.translate(tx + yx * .7, KAL + 3.2, tz + yz * .7); ekle(M.boya, renkli(g, renk));
          }
        }
        if (h > 9) for (let k = 1; k < Math.floor(ust / 3); k++) for (let s = 0; s < n2; s++) {
          if (rnd() > .28) continue;
          const o = -uzun / 2 + 1.5 + s * 3, by = KAL + zk + k * 3 - .1;
          const bx = yx ? (yx > 0 ? x1 + .55 : x0 - .55) : cx + o, bz = yz ? (yz > 0 ? z1 + .55 : z0 - .55) : cz + o;
          ekle(M.boya, renkli(new THREE.BoxGeometry(yx ? 1.1 : 2.6, .14, yx ? 2.6 : 1.1).translate(bx, by, bz), "#cfc9bd"));
          const rx = yx ? (yx > 0 ? x1 + 1.08 : x0 - 1.08) : bx, rz = yz ? (yz > 0 ? z1 + 1.08 : z0 - 1.08) : bz;
          ekle(M.boya, renkli(new THREE.BoxGeometry(yx ? .05 : 2.6, .95, yx ? 2.6 : .05).translate(rx, by + .5, rz), "#2c2c2c"));
        }
      }
      this.kutu(x0, z0, x1, z1, KAL + h + .6, 0, "beton");
    };

    const agaclar = [], lambalar = [], banklar = [], copler = [];
    const ozelBlok = { "1,1": "hastane", "5,5": "karakol", "3,3": "cami", "4,1": "park", "1,5": "park", "6,3": "otopark", "2,4": "otopark", "5,2": "meydan" };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const bx0 = yolX(i) + YOL / 2, bx1 = yolX(i + 1) - YOL / 2, bz0 = yolX(j) + YOL / 2, bz1 = yolX(j + 1) - YOL / 2;
      let tip = ozelBlok[`${i},${j}`] || (rnd() < .1 ? "park" : "bina");
      const blok = { i, j, x0: bx0, x1: bx1, z0: bz0, z1: bz1, tip };
      this.bloklar.push(blok);
      // blok plakası: kaldırım bandı (3.6 m) + iç
      const k = 3.6, ix0 = bx0 + k, ix1 = bx1 - k, iz0 = bz0 + k, iz1 = bz1 - k;
      const plaka = (x0, z0, x1, z1, m) => { const g = kutuGeo(x1 - x0, KAL, z1 - z0, (x0 + x1) / 2, KAL / 2, (z0 + z1) / 2, 4); ekle(m, g); };
      plaka(bx0, bz0, bx1, iz0, M.kald); plaka(bx0, iz1, bx1, bz1, M.kald); plaka(bx0, iz0, ix0, iz1, M.kald); plaka(ix1, iz0, bx1, iz1, M.kald);
      // bordür
      ekle(M.boya, renkli(new THREE.BoxGeometry(bx1 - bx0 + .3, KAL + .02, .3).translate((bx0 + bx1) / 2, KAL / 2, bz0), "#a9a49a"));
      ekle(M.boya, renkli(new THREE.BoxGeometry(bx1 - bx0 + .3, KAL + .02, .3).translate((bx0 + bx1) / 2, KAL / 2, bz1), "#a9a49a"));
      ekle(M.boya, renkli(new THREE.BoxGeometry(.3, KAL + .02, bz1 - bz0).translate(bx0, KAL / 2, (bz0 + bz1) / 2), "#a9a49a"));
      ekle(M.boya, renkli(new THREE.BoxGeometry(.3, KAL + .02, bz1 - bz0).translate(bx1, KAL / 2, (bz0 + bz1) / 2), "#a9a49a"));
      // kaldırım lambaları ve ağaçlar
      for (const [x, z, yx, yz] of [[null, bz0 + 1, 0, -1], [null, bz1 - 1, 0, 1], [bx0 + 1, null, -1, 0], [bx1 - 1, null, 1, 0]]) {
        for (let s = 6; s < BLOK - 5; s += 13) {
          const px = x ?? bx0 + s, pz = z ?? bz0 + s;
          lambalar.push([px, pz, Math.atan2(yx, yz)]); this.cember(px, pz, .14, 6.5, "metal");
          if (tip !== "park" && rnd() < .6) { const ax = x ?? bx0 + s + 6.5, az = z ?? bz0 + s + 6.5; if ((x ?? 1e9) === 1e9 ? ax < bx1 - 4 : az < bz1 - 4) { agaclar.push([ax + yx * .3, az + yz * .3, rnd.ar(.8, 1.15), rnd()]); this.cember(ax + yx * .3, az + yz * .3, .22, 4, "agac"); } }
        }
      }
      if (tip === "bina") {
        // parsellere böl
        const bol = rnd() < .5 ? 2 : rnd() < .6 ? 3 : 1;
        const parseller = [];
        if (bol === 1) parseller.push([ix0, iz0, ix1, iz1]);
        else if (bol === 2) { const m = rnd.ar(.4, .6), yatay = rnd() < .5; if (yatay) { const mx = ix0 + (ix1 - ix0) * m; parseller.push([ix0, iz0, mx - .5, iz1], [mx + .5, iz0, ix1, iz1]); } else { const mz = iz0 + (iz1 - iz0) * m; parseller.push([ix0, iz0, ix1, mz - .5], [ix0, mz + .5, ix1, iz1]); } }
        else { const mx = (ix0 + ix1) / 2, mz = (iz0 + iz1) / 2; parseller.push([ix0, iz0, mx - .4, mz - .4], [mx + .4, iz0, ix1, mz - .4], [ix0, mz + .4, ix1, iz1]); }
        for (const [x0, z0, x1, z1] of parseller) {
          const merkez = Math.hypot((x0 + x1) / 2, (z0 + z1) / 2) / YARI;
          const h = Math.round(rnd.ar(3, 7 + (1 - merkez) * 6)) * 3 + 4.5 - 3;
          const yon = [];
          if (Math.abs(x0 - ix0) < .1) yon.push([-1, 0]); if (Math.abs(x1 - ix1) < .1) yon.push([1, 0]);
          if (Math.abs(z0 - iz0) < .1) yon.push([0, -1]); if (Math.abs(z1 - iz1) < .1) yon.push([0, 1]);
          binaYap(x0, z0, x1, z1, Math.max(7.5, h), rnd.sec(cepheler), yon);
        }
        // binalar arasında çöp konteyneri
        if (rnd() < .5) { const cx = rnd.ar(ix0 + 2, ix1 - 2); copler.push([cx, bz0 + 2.2, 0]); this.kutu(cx - .9, bz0 + 1.6, cx + .9, bz0 + 2.8, 1.3, 0, "metal"); }
      } else if (tip === "park" || tip === "meydan") {
        plaka(ix0, iz0, ix1, iz1, tip === "park" ? M.cim : M.meydan);
        const n = tip === "park" ? 26 : 8;
        for (let a = 0; a < n; a++) {
          const x = rnd.ar(ix0 + 2, ix1 - 2), z = rnd.ar(iz0 + 2, iz1 - 2);
          if (Math.hypot(x - (ix0 + ix1) / 2, z - (iz0 + iz1) / 2) < 6) continue;
          agaclar.push([x, z, rnd.ar(.9, 1.5), rnd()]); this.cember(x, z, .3, 5, "agac");
        }
        // havuz/çeşme
        const fx = (ix0 + ix1) / 2, fz = (iz0 + iz1) / 2;
        const havuz = new THREE.CylinderGeometry(4, 4.2, .6, 28).translate(fx, KAL + .3, fz); ekle(M.tas, havuz);
        const su = new THREE.Mesh(new THREE.CircleGeometry(3.7, 28).rotateX(-Math.PI / 2).translate(fx, KAL + .5, fz), new THREE.MeshStandardMaterial({ color: "#3d6d80", roughness: .05, metalness: .3, envMapIntensity: 1.4 }));
        S.add(su);
        ekle(M.tas, new THREE.CylinderGeometry(.35, .5, 2, 10).translate(fx, KAL + 1.3, fz));
        ekle(M.tas, new THREE.CylinderGeometry(1.2, .2, .4, 16).translate(fx, KAL + 2.3, fz));
        this.cember(fx, fz, 4.2, .9, "tas");
        for (let a = 0; a < 6; a++) { const an = a / 6 * Math.PI * 2; banklar.push([fx + Math.cos(an) * 8, fz + Math.sin(an) * 8, -an + Math.PI / 2]); }
      } else if (tip === "otopark") {
        plaka(ix0, iz0, ix1, iz1, M.asfalt);
        for (let r = 0; r < 2; r++) for (let s = 0; s < 6; s++) {
          const x = ix0 + 4 + s * 5.6, z = r ? iz1 - 5 : iz0 + 5;
          ekle(M.cizgi, new THREE.PlaneGeometry(.15, 5).rotateX(-Math.PI / 2).translate(x - 2.8, KAL + .015, z));
          if (rnd() < .7) this.parkYerleri.push({ x, z, yon: r ? Math.PI : 0 });
        }
      } else if (tip === "hastane" || tip === "karakol") {
        plaka(ix0, iz0, ix1, iz1, M.meydan);
        const x0 = ix0 + 4, x1 = ix1 - 4, z0 = iz0 + 8, z1 = iz1 - 2;
        const renk = tip === "hastane" ? "#f2f2ee" : "#d9e0ea";
        const mat = new THREE.MeshStandardMaterial({ map: cepheDokusu(siva, renk, rnd, 2), roughness: .7 });
        binaYap(x0, z0, x1, z1, tip === "hastane" ? 22.5 : 13.5, mat, []);
        // büyük tabela
        const [c, x] = tuval(1024, 160);
        x.fillStyle = tip === "hastane" ? "#c62828" : "#1f4fa8"; x.fillRect(0, 0, 1024, 160);
        x.fillStyle = "#fff"; x.font = "800 110px BarlowC, Arial Narrow, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
        x.fillText(tip === "hastane" ? "✚ HASTANE" : "EMNİYET MÜDÜRLÜĞÜ", 512, 86);
        const tab = new THREE.Mesh(new THREE.PlaneGeometry(18, 2.8), new THREE.MeshStandardMaterial({ map: dokuYap(c, false), emissive: "#ffffff", emissiveIntensity: .35, emissiveMap: null }));
        tab.material.emissiveMap = tab.material.map;
        tab.position.set((x0 + x1) / 2, KAL + 7, z0 - .08); tab.rotation.y = Math.PI; S.add(tab);
        this.ozel[tip] = { x: (x0 + x1) / 2, z: z0 - 4, yon: Math.PI };
        if (tip === "karakol") for (let s = 0; s < 3; s++) this.parkYerleri.push({ x: ix0 + 6 + s * 6, z: iz0 + 3.5, yon: Math.PI / 2, polis: 1 });
      } else if (tip === "cami") {
        plaka(ix0, iz0, ix1, iz1, M.meydan);
        const cx = (ix0 + ix1) / 2, cz = (iz0 + iz1) / 2, tm = new THREE.MeshStandardMaterial({ color: "#e9e3d6", roughness: .7, map: tasD });
        const kurs = new THREE.MeshStandardMaterial({ color: "#6f7f8c", roughness: .45, metalness: .5 });
        const cami = new THREE.Group();
        cami.add(new THREE.Mesh(kutuGeo(20, 9, 20, cx, KAL + 4.5, cz, 6), tm));
        cami.add(new THREE.Mesh(new THREE.CylinderGeometry(7.5, 8.5, 2.5, 24).translate(cx, KAL + 10.2, cz), tm));
        cami.add(new THREE.Mesh(new THREE.SphereGeometry(7.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).translate(cx, KAL + 11.4, cz), kurs));
        for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          cami.add(new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(cx + dx * 7, KAL + 9, cz + dz * 7), kurs));
        }
        cami.add(new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 3, 6).translate(cx, KAL + 20.5, cz), new THREE.MeshStandardMaterial({ color: "#d8b24a", metalness: 1, roughness: .3 })));
        for (const dx of [-1, 1]) {
          const mx = cx + dx * 13, mz = cz - 9;
          cami.add(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 30, 12).translate(mx, KAL + 15, mz), tm));
          cami.add(new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.2, .9, 12).translate(mx, KAL + 22, mz), tm));
          cami.add(new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, .25, 12).translate(mx, KAL + 22.55, mz), kurs));
          cami.add(new THREE.Mesh(new THREE.ConeGeometry(1.15, 6, 12).translate(mx, KAL + 33, mz), kurs));
          this.cember(mx, mz, 1.3, 36, "tas");
        }
        cami.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
        S.add(cami);
        this.kutu(cx - 10, cz - 10, cx + 10, cz + 10, 18, 0, "tas");
        for (let a = 0; a < 10; a++) { const x = rnd.ar(ix0 + 2, ix1 - 2), z = rnd() < .5 ? iz0 + 3 : iz1 - 3; agaclar.push([x, z, 1.1, rnd()]); this.cember(x, z, .3, 5, "agac"); }
      }
    }
    // şehir sınırı: beton bariyer + arka planda tepeler
    {
      const b = SINIR + .5;
      for (const [x0, z0, x1, z1] of [[-b - 1, -b - 1, b + 1, -b], [-b - 1, b, b + 1, b + 1], [-b - 1, -b, -b, b], [b, -b, b + 1, b]]) {
        ekle(M.beton, kutuGeo(x1 - x0, 1.2, z1 - z0, (x0 + x1) / 2, .6, (z0 + z1) / 2, 3));
        this.kutu(x0, z0, x1, z1, 3, 0, "beton");
      }
      for (let a = 0; a < 70; a++) {
        const an = a / 70 * Math.PI * 2, r = SINIR + rnd.ar(30, 120);
        agaclar.push([Math.cos(an) * r, Math.sin(an) * r, rnd.ar(1.2, 2.2), rnd()]);
      }
      for (let a = 0; a < 300; a++) {
        const x = rnd.ar(-SINIR, SINIR), z = rnd.ar(-SINIR, SINIR);
        if (Math.abs(x) < YARI + 10 && Math.abs(z) < YARI + 10) continue;
        agaclar.push([x, z, rnd.ar(.9, 1.6), rnd()]); this.cember(x, z, .3, 5, "agac");
      }
      const tepe = new THREE.MeshStandardMaterial({ color: "#6f7d5a", roughness: 1, flatShading: true });
      for (let a = 0; a < 26; a++) {
        const an = a / 26 * Math.PI * 2 + rnd() * .1, r = SINIR + rnd.ar(220, 320);
        const g = new THREE.ConeGeometry(rnd.ar(60, 120), rnd.ar(35, 80), 7, 1).translate(Math.cos(an) * r, 0, Math.sin(an) * r);
        const m = new THREE.Mesh(g, tepe); S.add(m);
      }
    }
    ilerle(.5);
    // tabelalar
    if (tabelalar.length) { const m = new THREE.Mesh(mergeGeometries(tabelalar), M.tabela); S.add(m); }
    // birleştir
    for (const [m, gl] of kova) {
      const ok = gl.filter((g) => g.attributes.position.count > 0);
      const nonidx = ok.map((g) => (g.index ? g.toNonIndexed() : g));
      for (const g of nonidx) { if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color"].includes(k)) g.deleteAttribute(k); }
      const renkVar = m.vertexColors;
      const temiz = nonidx.map((g) => { if (!renkVar && g.attributes.color) g.deleteAttribute("color"); return g; });
      const mg = mergeGeometries(temiz);
      if (!mg) { console.warn("birleşmedi", m); continue; }
      const mesh = new THREE.Mesh(mg, m); mesh.castShadow = m !== M.kald && m !== M.cizgi; mesh.receiveShadow = true; S.add(mesh);
    }
    ilerle(.65);
    // örnekli eşyalar: ağaç, lamba, bank, çöp
    this._agaclar(agaclar); this._lambalar(lambalar); this._banklar(banklar); this._copler(copler);
    ilerle(.75);
    this._grafikler();
  }

  _agaclar(l) {
    const S = this.sahne, n = l.length;
    const govde = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .2, 3.2, 7).translate(0, 1.6, 0), new THREE.MeshStandardMaterial({ color: "#5a4632", roughness: 1 }), n);
    const yap = new THREE.IcosahedronGeometry(1.6, 1); { const p = yap.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getX(i) * 3.1) * Math.cos(p.getZ(i) * 2.7)) * .12; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .85, p.getZ(i) * k); } yap.computeVertexNormals(); }
    const yaprak = new THREE.InstancedMesh(yap, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: .9, flatShading: true }), n * 2);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    const yesil = ["#4f7a35", "#5d8a3a", "#3f6a2e", "#6f8f3f", "#557f45"];
    l.forEach(([x, z, k, r], i) => {
      const y = this.yer(x, z);
      govde.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromEuler(new THREE.Euler(0, r * 6, 0)), s.set(k, k, k)));
      for (let a = 0; a < 2; a++) {
        const ox = (a ? .6 : -.4) * k, oz = (a ? -.3 : .5) * k, oy = (a ? 3.6 : 4.3) * k;
        yaprak.setMatrixAt(i * 2 + a, m.compose(p.set(x + ox, y + oy, z + oz), q.setFromEuler(new THREE.Euler(r, r * 9 + a, 0)), s.set(k * (a ? 1 : 1.15), k, k * (a ? 1 : 1.1))));
        yaprak.setColorAt(i * 2 + a, c.set(yesil[(i + a) % yesil.length]).multiplyScalar(.85 + r * .3));
      }
    });
    govde.castShadow = yaprak.castShadow = true; govde.receiveShadow = yaprak.receiveShadow = true;
    S.add(govde, yaprak);
  }
  _lambalar(l) {
    const S = this.sahne, n = l.length, mat = new THREE.MeshStandardMaterial({ color: "#2e3237", roughness: .5, metalness: .6 });
    const direk = new THREE.CylinderGeometry(.07, .11, 6.4, 8).translate(0, 3.2, 0);
    const kol = new THREE.BoxGeometry(.08, .08, 1.6).translate(0, 6.3, .75);
    const bas = new THREE.BoxGeometry(.32, .14, .6).translate(0, 6.22, 1.45);
    const g = mergeGeometries([direk, kol, bas]);
    const im = new THREE.InstancedMesh(g, mat, n);
    const cam = new THREE.InstancedMesh(new THREE.PlaneGeometry(.26, .5).rotateX(Math.PI / 2).translate(0, 6.14, 1.45), new THREE.MeshStandardMaterial({ color: "#fff6dc", emissive: "#ffe7b0", emissiveIntensity: .6 }), n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    l.forEach(([x, z, a], i) => { m.compose(p.set(x, KAL, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), s); im.setMatrixAt(i, m); cam.setMatrixAt(i, m); });
    im.castShadow = true; S.add(im, cam);
  }
  _banklar(l) {
    if (!l.length) return;
    const g = mergeGeometries([new THREE.BoxGeometry(1.8, .08, .45).translate(0, .45, 0), new THREE.BoxGeometry(1.8, .4, .06).translate(0, .75, -.2), new THREE.BoxGeometry(.08, .45, .4).translate(-.8, .22, 0), new THREE.BoxGeometry(.08, .45, .4).translate(.8, .22, 0)]);
    const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: .8 }), l.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    l.forEach(([x, z, a], i) => { im.setMatrixAt(i, m.compose(p.set(x, KAL, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), s)); this.cember(x, z, .5, .8, "tahta"); });
    im.castShadow = true; this.sahne.add(im);
  }
  _copler(l) {
    if (!l.length) return;
    const g = new THREE.BoxGeometry(1.8, 1.3, 1.2).translate(0, .65, 0);
    const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: "#2f6b3a", roughness: .6, metalness: .3 }), l.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    l.forEach(([x, z], i) => im.setMatrixAt(i, m.compose(p.set(x, KAL, z), q, s)));
    im.castShadow = true; this.sahne.add(im);
  }

  // ---------- trafik ve yaya grafikleri ----------
  _grafikler() {
    // kavşaklar
    this.kavsak = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) this.kavsak.push({ i, j, x: yolX(i), z: yolX(j) });
    this.kv = (i, j) => (i < 0 || j < 0 || i > N || j > N ? null : this.kavsak[i * (N + 1) + j]);
    // yaya düğümleri: her bloğun 4 köşesi (kaldırım içinde 1.7 m)
    this.yaya = [];
    const ic = 1.7;
    const bd = (i, j) => this.bloklar[i * N + j];
    const kose = new Map();
    for (const b of this.bloklar) {
      const k = [[b.x0 + ic, b.z0 + ic], [b.x1 - ic, b.z0 + ic], [b.x1 - ic, b.z1 - ic], [b.x0 + ic, b.z1 - ic]].map(([x, z]) => { const n = { x, z, kom: [], id: this.yaya.length }; this.yaya.push(n); return n; });
      for (let a = 0; a < 4; a++) { k[a].kom.push(k[(a + 1) % 4]); k[(a + 1) % 4].kom.push(k[a]); }
      kose.set(b, k);
    }
    for (const b of this.bloklar) {
      const k = kose.get(b);
      const sag = b.i < N - 1 ? kose.get(bd(b.i + 1, b.j)) : null, alt = b.j < N - 1 ? kose.get(bd(b.i, b.j + 1)) : null;
      if (sag) { k[1].kom.push(sag[0]); sag[0].kom.push(k[1]); k[2].kom.push(sag[3]); sag[3].kom.push(k[2]); }
      if (alt) { k[3].kom.push(alt[0]); alt[0].kom.push(k[3]); k[2].kom.push(alt[1]); alt[1].kom.push(k[2]); }
    }
  }
  // en yakın yaya düğümü
  yayaYakin(x, z) { let en = null, d = 1e9; for (const n of this.yaya) { const e = (n.x - x) ** 2 + (n.z - z) ** 2; if (e < d) { d = e; en = n; } } return en; }
}

function isinKutu(o, d, b) {
  let tmin = 0, tmax = 1e9, nAx = -1, nS = 0;
  const lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y0 + b.h, b.z1], oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
  for (let a = 0; a < 3; a++) {
    if (Math.abs(dd[a]) < 1e-9) { if (oo[a] < lo[a] || oo[a] > hi[a]) return null; continue; }
    let t1 = (lo[a] - oo[a]) / dd[a], t2 = (hi[a] - oo[a]) / dd[a], s = -1;
    if (t1 > t2) { const x = t1; t1 = t2; t2 = x; s = 1; }
    if (t1 > tmin) { tmin = t1; nAx = a; nS = s; }
    if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return null;
  }
  if (nAx < 0) return null; // içeriden
  const n = { x: 0, y: 0, z: 0 }; n["xyz"[nAx]] = nS;
  return { t: tmin, n };
}
function isinSilindir(o, d, c) {
  const ox = o.x - c.x, oz = o.z - c.z, a = d.x * d.x + d.z * d.z;
  if (a < 1e-9) return null;
  const b = ox * d.x + oz * d.z, cc = ox * ox + oz * oz - c.r * c.r, D = b * b - a * cc;
  if (D < 0) return null;
  const t = (-b - Math.sqrt(D)) / a;
  if (t < 0) return null;
  const y = o.y + d.y * t;
  if (y < 0 || y > c.h) return null;
  const nx = ox + d.x * t, nz = oz + d.z * t, l = Math.hypot(nx, nz) || 1;
  return { t, n: { x: nx / l, y: 0, z: nz / l } };
}

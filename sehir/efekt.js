// Serbest Şehir — efektler: parçacık havuzları (duman/ateş-kıvılcım/kan), mermi izi, namlu alevi, iz çıkartmaları
// (mermi deliği, kan gölü, lastik izi), kovanlar, patlama.
import * as THREE from "three";

const VS = `
attribute vec3 ofs; attribute vec4 rnk; attribute vec2 boy; // boy: boyut, dönüş
varying vec4 vR;
varying vec2 vU;
void main(){
  vR = rnk; vU = uv;
  vec4 mv = modelViewMatrix * vec4(ofs, 1.0);
  float c = cos(boy.y), s = sin(boy.y);
  vec2 p = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * boy.x;
  mv.xy += p;
  gl_Position = projectionMatrix * mv;
  #include <fog_vertex>
}`;
const FS = `
uniform sampler2D map; varying vec4 vR; varying vec2 vU;
#include <fog_pars_fragment>
void main(){
  vec4 t = texture2D(map, vU);
  gl_FragColor = vec4(vR.rgb * t.rgb, vR.a * t.a);
  if (gl_FragColor.a < .004) discard;
  #include <fog_fragment>
}`;
const VSF = VS.replace("#include <fog_vertex>", "#include <fog_vertex>").replace("varying vec4 vR;", "#include <fog_pars_vertex>\nvarying vec4 vR;").replace("gl_Position = projectionMatrix * mv;", "gl_Position = projectionMatrix * mv; vec4 mvPosition = mv;");

function yumusakDoku(tip) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  if (tip === "duman") {
    for (let i = 0; i < 14; i++) {
      const px = 64 + (Math.random() - .5) * 50, py = 64 + (Math.random() - .5) * 50, r = 22 + Math.random() * 26;
      const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    }
    const g = x.createRadialGradient(64, 64, 30, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)");
    x.globalCompositeOperation = "destination-out"; x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  } else if (tip === "yildiz") {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.18, "rgba(255,240,200,.8)"); g.addColorStop(1, "rgba(255,200,120,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) { x.save(); x.translate(64, 64); x.rotate(i * Math.PI / 3 + .2); const l = x.createLinearGradient(0, 0, 62, 0); l.addColorStop(0, "rgba(255,230,170,.9)"); l.addColorStop(1, "rgba(255,180,90,0)"); x.fillStyle = l; x.beginPath(); x.moveTo(0, -5); x.lineTo(62, 0); x.lineTo(0, 5); x.fill(); x.restore(); }
  } else {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.35, "rgba(255,255,255,.6)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

class Havuz {
  constructor(sahne, n, doku, katki) {
    this.n = n; this.p = [];
    const g = new THREE.InstancedBufferGeometry();
    const q = new THREE.PlaneGeometry(1, 1);
    g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
    this.ofs = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); this.ofs.setUsage(THREE.DynamicDrawUsage);
    this.rnk = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.rnk.setUsage(THREE.DynamicDrawUsage);
    this.boy = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); this.boy.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("ofs", this.ofs); g.setAttribute("rnk", this.rnk); g.setAttribute("boy", this.boy);
    g.instanceCount = 0;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      vertexShader: VSF, fragmentShader: FS, uniforms: { map: { value: doku }, ...THREE.UniformsLib.fog }, fog: true,
      transparent: true, depthWrite: false, blending: katki ? THREE.AdditiveBlending : THREE.NormalBlending,
    }));
    this.m.frustumCulled = false; this.m.renderOrder = katki ? 3 : 2;
    sahne.add(this.m);
  }
  ekle(o) {
    if (this.p.length >= this.n) this.p.shift();
    this.p.push({ x: o.x, y: o.y, z: o.z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, t: 0, o: o.o || 1, s0: o.s0 ?? .3, s1: o.s1 ?? 1, r: o.r ?? 1, g: o.g ?? 1, b: o.b ?? 1, a: o.a ?? 1, yc: o.yc ?? 0, sur: o.sur ?? 0, don: o.don ?? (Math.random() - .5) * 2, ac: Math.random() * 6.28, fade: o.fade ?? 1, kisa: o.kisa ?? 0 });
  }
  guncelle(dt) {
    const p = this.p; let j = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i]; q.t += dt;
      if (q.t >= q.o) continue;
      q.vy -= q.yc * dt; const s = Math.max(0, 1 - q.sur * dt); q.vx *= s; q.vy *= s; q.vz *= s;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.ac += q.don * dt;
      if (q.y < 0.02 && q.yc > 0) { q.y = .02; q.vy *= -.25; q.vx *= .6; q.vz *= .6; }
      p[j++] = q;
    }
    p.length = j;
    const O = this.ofs.array, R = this.rnk.array, B = this.boy.array;
    for (let i = 0; i < j; i++) {
      const q = p[i], k = q.t / q.o;
      O[i * 3] = q.x; O[i * 3 + 1] = q.y; O[i * 3 + 2] = q.z;
      const al = q.kisa ? (1 - k) * (1 - k) : Math.min(1, k * 8) * (1 - k);
      R[i * 4] = q.r; R[i * 4 + 1] = q.g; R[i * 4 + 2] = q.b; R[i * 4 + 3] = q.a * (q.fade ? al : 1);
      B[i * 2] = q.s0 + (q.s1 - q.s0) * Math.sqrt(k); B[i * 2 + 1] = q.ac;
    }
    this.m.geometry.instanceCount = j;
    this.ofs.needsUpdate = this.rnk.needsUpdate = this.boy.needsUpdate = true;
  }
}

// Düz yüzeye yapışan iz (mermi deliği, kan, lastik izi) — örnekli, halka tampon
class Izler {
  constructor(sahne, n, mat, boy = .12) {
    this.n = n; this.i = 0;
    this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, n);
    this.m.count = 0; this.m.frustumCulled = false; this.m.receiveShadow = true; this.m.renderOrder = 1;
    this.mt = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.s = new THREE.Vector3(); this.v = new THREE.Vector3(); this.z = new THREE.Vector3(0, 0, 1);
    sahne.add(this.m);
  }
  ekle(p, n, sx, sy = sx, don = Math.random() * 6.28) {
    this.q.setFromUnitVectors(this.z, this.v.set(n.x, n.y, n.z));
    const qd = new THREE.Quaternion().setFromAxisAngle(this.z, don);
    this.q.multiply(qd);
    this.mt.compose(this.v.set(p.x + n.x * .012, p.y + n.y * .012, p.z + n.z * .012), this.q, this.s.set(sx, sy, 1));
    this.m.setMatrixAt(this.i, this.mt);
    this.i = (this.i + 1) % this.n; this.m.count = Math.min(this.n, this.m.count + 1);
    this.m.instanceMatrix.needsUpdate = true;
  }
}

export class Efekt {
  constructor(sahne, dunya) {
    this.sahne = sahne; this.dunya = dunya;
    const dDuman = yumusakDoku("duman"), dYum = yumusakDoku("yum"), dYil = yumusakDoku("yildiz");
    this.duman = new Havuz(sahne, 1400, dDuman, false);
    this.kan = new Havuz(sahne, 500, dYum, false);
    this.ates = new Havuz(sahne, 1400, dYum, true);
    this.yildiz = new Havuz(sahne, 64, dYil, true);
    // izler
    const delik = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, "rgba(10,8,6,1)"); g.addColorStop(.3, "rgba(30,26,22,.9)"); g.addColorStop(.55, "rgba(60,55,50,.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const kanD = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "rgba(90,4,4,.95)"; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(64 + (Math.random() - .5) * 60, 64 + (Math.random() - .5) * 60, 8 + Math.random() * 22, 0, 7); x.fill(); } const g = x.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)"); x.globalCompositeOperation = "destination-out"; x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    this.delik = new Izler(sahne, 220, new THREE.MeshStandardMaterial({ map: delik, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 }));
    this.kanIz = new Izler(sahne, 120, new THREE.MeshStandardMaterial({ map: kanD, transparent: true, depthWrite: false, roughness: .25, metalness: .1, polygonOffset: true, polygonOffsetFactor: -3 }));
    this.lastik = new Izler(sahne, 900, new THREE.MeshBasicMaterial({ color: "#111", transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    // mermi izleri
    this.izler = [];
    for (let i = 0; i < 40; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0, .5), new THREE.MeshBasicMaterial({ color: "#ffe2a0", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      m.visible = false; sahne.add(m); this.izler.push({ m, t: 1 });
    }
    this.izI = 0;
    // namlu ışığı (tek, yeniden kullanılır)
    this.isik = new THREE.PointLight("#ffbb66", 0, 9, 2); sahne.add(this.isik); this.isikT = 0;
    this.patIsik = new THREE.PointLight("#ff8a3a", 0, 40, 1.6); sahne.add(this.patIsik); this.patT = 0;
    // kovanlar
    this.kovanlar = [];
    const kg = new THREE.CylinderGeometry(.006, .006, .024, 6).rotateZ(Math.PI / 2);
    this.kovanM = new THREE.InstancedMesh(kg, new THREE.MeshStandardMaterial({ color: "#c9a14a", metalness: 1, roughness: .3 }), 80);
    this.kovanM.count = 0; this.kovanM.frustumCulled = false; sahne.add(this.kovanM);
    this.tmp = new THREE.Matrix4(); this.tq = new THREE.Quaternion(); this.te = new THREE.Euler();
  }
  izCiz(a, b, renk = "#ffe2a0") {
    const z = this.izler[this.izI]; this.izI = (this.izI + 1) % this.izler.length;
    const d = b.clone().sub(a), L = d.length();
    // iz: namludan biraz ileride başlar, uzunluğu sınırlı, hızla kaybolur
    const bas = Math.min(L * .15, 1.5), uz = Math.min(L - bas, 18 + Math.random() * 8);
    z.m.position.copy(a).addScaledVector(d, bas / L);
    z.m.lookAt(b); z.m.scale.set(.018, .018, Math.max(.1, uz));
    z.m.material.color.set(renk); z.m.material.opacity = .95; z.m.visible = true; z.t = 0; z.v = d.multiplyScalar(1 / L); z.L = L - bas;
  }
  namlu(p, d, guc = 1) {
    for (let i = 0; i < 3; i++) this.ates.ekle({ x: p.x + d.x * .05 * i, y: p.y + d.y * .05 * i, z: p.z + d.z * .05 * i, vx: d.x * 2, vy: d.y * 2, vz: d.z * 2, o: .05, s0: .22 * guc, s1: .12 * guc, r: 1, g: .75, b: .4, a: 1, kisa: 1 });
    this.yildiz.ekle({ x: p.x, y: p.y, z: p.z, o: .045, s0: .45 * guc, s1: .3 * guc, r: 1, g: .85, b: .6, a: 1, kisa: 1 });
    for (let i = 0; i < 2; i++) this.duman.ekle({ x: p.x, y: p.y, z: p.z, vx: d.x * 1.2 + (Math.random() - .5) * .3, vy: .3 + d.y, vz: d.z * 1.2 + (Math.random() - .5) * .3, o: .9, s0: .08, s1: .5 * guc, r: .8, g: .8, b: .8, a: .18, sur: 2.5 });
    this.isik.position.copy(p); this.isik.intensity = 26 * guc; this.isikT = .05;
  }
  kovan(p, v) {
    if (this.kovanlar.length >= 80) this.kovanlar.shift();
    this.kovanlar.push({ p: p.clone(), v: v.clone(), r: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6), w: new THREE.Vector3(20 * Math.random(), 30 * Math.random(), 10), t: 0, yer: this.dunya.yer(p.x, p.z) });
  }
  isabet(p, n, tip) {
    const metal = tip === "metal" || tip === "arac";
    if (tip !== "insan" && tip !== "agac") this.delik.ekle(p, n, metal ? .07 : .1);
    const k = metal ? [1, .8, .45] : tip === "agac" ? [.45, .35, .25] : tip === "zemin" ? [.55, .5, .44] : [.7, .67, .62];
    for (let i = 0; i < (metal ? 9 : 5); i++) {
      const s = 2 + Math.random() * 4;
      if (metal) this.ates.ekle({ x: p.x, y: p.y, z: p.z, vx: (n.x + (Math.random() - .5)) * s, vy: (n.y + Math.random() * .8) * s, vz: (n.z + (Math.random() - .5)) * s, o: .18 + Math.random() * .2, s0: .035, s1: .01, r: 1, g: .8, b: .45, a: 1, yc: 9.8, kisa: 1 });
      else this.duman.ekle({ x: p.x, y: p.y, z: p.z, vx: (n.x + (Math.random() - .5) * .8) * s * .5, vy: (n.y + Math.random() * .6) * s * .5, vz: (n.z + (Math.random() - .5) * .8) * s * .5, o: .5 + Math.random() * .4, s0: .05, s1: .35, r: k[0], g: k[1], b: k[2], a: .5, sur: 3, yc: 1 });
    }
    if (!metal) for (let i = 0; i < 4; i++) this.kan.ekle({ x: p.x, y: p.y, z: p.z, vx: (n.x + (Math.random() - .5)) * 3, vy: (n.y + Math.random()) * 3, vz: (n.z + (Math.random() - .5)) * 3, o: .5, s0: .025, s1: .02, r: k[0] * .6, g: k[1] * .6, b: k[2] * .6, a: 1, yc: 9.8, kisa: 1 });
  }
  kanPus(p, d, guc = 1) {
    for (let i = 0; i < 10 * guc; i++) {
      const s = 1 + Math.random() * 3.5;
      this.kan.ekle({ x: p.x, y: p.y, z: p.z, vx: d.x * s + (Math.random() - .5) * 1.6, vy: d.y * s + Math.random() * 1.6, vz: d.z * s + (Math.random() - .5) * 1.6, o: .45 + Math.random() * .35, s0: .03 + Math.random() * .03, s1: .02, r: .45, g: .02, b: .02, a: 1, yc: 9.8, kisa: 1 });
    }
    for (let i = 0; i < 3 * guc; i++) this.kan.ekle({ x: p.x, y: p.y, z: p.z, vx: d.x * 1.2, vy: d.y * 1.2 + .2, vz: d.z * 1.2, o: .35, s0: .08, s1: .45, r: .55, g: .04, b: .04, a: .55, sur: 5 });
    // arkadaki yüzeye/zemine kan lekesi
    const r = this.dunya.isin(p, d, 3.5);
    if (r) this.kanIz.ekle(p.clone().addScaledVector(d, r.t), r.n, .5 + Math.random() * .5);
    else if (Math.random() < .6) this.kanIz.ekle(new THREE.Vector3(p.x + d.x * 1.2, this.dunya.yer(p.x + d.x * 1.2, p.z + d.z * 1.2) + .01, p.z + d.z * 1.2), { x: 0, y: 1, z: 0 }, .35 + Math.random() * .4);
  }
  kanGolu(p) { this.kanIz.ekle(new THREE.Vector3(p.x, this.dunya.yer(p.x, p.z) + .012, p.z), { x: 0, y: 1, z: 0 }, 1.3 + Math.random() * .6); }
  lastikIzi(p, yon, en = .22) {
    const n = { x: 0, y: 1, z: 0 };
    this.lastik.ekle(new THREE.Vector3(p.x, this.dunya.yer(p.x, p.z) + .006, p.z), n, en, .55, -yon);
  }
  lastikDumani(p, guc = 1) {
    this.duman.ekle({ x: p.x + (Math.random() - .5) * .3, y: p.y + .15, z: p.z + (Math.random() - .5) * .3, vx: (Math.random() - .5) * .8, vy: .6 + Math.random() * .5, vz: (Math.random() - .5) * .8, o: 1.4 + Math.random(), s0: .4, s1: 2.4 * guc, r: .85, g: .85, b: .86, a: .22 * guc, sur: 1.5 });
  }
  arabaDumani(p, siyah = 0) {
    this.duman.ekle({ x: p.x + (Math.random() - .5) * .4, y: p.y, z: p.z + (Math.random() - .5) * .4, vx: (Math.random() - .5) * .5, vy: 1.2 + Math.random(), vz: (Math.random() - .5) * .5, o: 1.8 + Math.random(), s0: .4, s1: 2.2, r: siyah ? .15 : .55, g: siyah ? .14 : .55, b: siyah ? .14 : .56, a: siyah ? .5 : .3, sur: 1 });
  }
  alev(p, k = 1) {
    this.ates.ekle({ x: p.x + (Math.random() - .5) * .5 * k, y: p.y, z: p.z + (Math.random() - .5) * .5 * k, vx: (Math.random() - .5) * .4, vy: 1.6 + Math.random() * 1.4, vz: (Math.random() - .5) * .4, o: .45 + Math.random() * .35, s0: .45 * k, s1: .1, r: 1, g: .5 + Math.random() * .25, b: .15, a: .9 });
  }
  kivilcim(p, n, adet = 10, hiz = 5) {
    for (let i = 0; i < adet; i++) { const s = hiz * (.4 + Math.random()); this.ates.ekle({ x: p.x, y: p.y, z: p.z, vx: (n.x + (Math.random() - .5) * 1.4) * s, vy: (n.y + Math.random() * .8) * s, vz: (n.z + (Math.random() - .5) * 1.4) * s, o: .25 + Math.random() * .35, s0: .05, s1: .015, r: 1, g: .78, b: .4, a: 1, yc: 9.8, kisa: 1 }); }
  }
  patlama(p, guc = 1) {
    for (let i = 0; i < 60 * guc; i++) {
      const a = Math.random() * 6.28, e = Math.random() * 1.4, s = (2 + Math.random() * 7) * guc;
      this.ates.ekle({ x: p.x, y: p.y + .5, z: p.z, vx: Math.cos(a) * Math.cos(e) * s, vy: Math.sin(e) * s + 1, vz: Math.sin(a) * Math.cos(e) * s, o: .5 + Math.random() * .6, s0: (1 + Math.random() * 1.5) * guc, s1: .3, r: 1, g: .45 + Math.random() * .3, b: .12, a: 1, sur: 3 });
    }
    for (let i = 0; i < 40 * guc; i++) {
      const a = Math.random() * 6.28, s = (1 + Math.random() * 4) * guc;
      this.duman.ekle({ x: p.x, y: p.y + .5 + Math.random(), z: p.z, vx: Math.cos(a) * s, vy: 2 + Math.random() * 3, vz: Math.sin(a) * s, o: 3 + Math.random() * 3, s0: 1, s1: (5 + Math.random() * 4) * guc, r: .12, g: .11, b: .1, a: .55, sur: 1.2 });
    }
    this.kivilcim(p.clone().setY(p.y + .5), { x: 0, y: 1, z: 0 }, 50 * guc, 12);
    this.yildiz.ekle({ x: p.x, y: p.y + 1, z: p.z, o: .25, s0: 9 * guc, s1: 14 * guc, r: 1, g: .8, b: .5, a: 1, kisa: 1 });
    this.patIsik.position.set(p.x, p.y + 2, p.z); this.patIsik.intensity = 900 * guc; this.patT = .6;
    this.delik.ekle(new THREE.Vector3(p.x, this.dunya.yer(p.x, p.z) + .01, p.z), { x: 0, y: 1, z: 0 }, 5 * guc);
  }
  guncelle(dt) {
    this.duman.guncelle(dt); this.kan.guncelle(dt); this.ates.guncelle(dt); this.yildiz.guncelle(dt);
    for (const z of this.izler) if (z.m.visible) {
      z.t += dt; z.m.position.addScaledVector(z.v, Math.min(z.L * .9, 420 * dt)); // izi ileri kaydır (mermi hızı hissi)
      z.m.material.opacity = Math.max(0, .95 - z.t * 14); if (z.m.material.opacity <= 0) z.m.visible = false;
    }
    if (this.isikT > 0) { this.isikT -= dt; if (this.isikT <= 0) this.isik.intensity = 0; }
    if (this.patT > 0) { this.patT -= dt; this.patIsik.intensity *= Math.max(0, 1 - dt * 5); if (this.patT <= 0) this.patIsik.intensity = 0; }
    let i = 0;
    for (const k of this.kovanlar) {
      k.t += dt;
      if (k.p.y > k.yer + .006 || k.v.lengthSq() > .01) {
        k.v.y -= 9.8 * dt; k.p.addScaledVector(k.v, dt); k.r.addScaledVector(k.w, dt);
        if (k.p.y < k.yer + .006) { k.p.y = k.yer + .006; k.v.y *= -.35; k.v.x *= .5; k.v.z *= .5; k.w.multiplyScalar(.5); if (Math.abs(k.v.y) < .3) { k.v.set(0, 0, 0); k.r.x = 0; k.r.z = Math.PI / 2 * (k.r.z > 0 ? 1 : -1) * 0; } }
      }
      this.kovanM.setMatrixAt(i++, this.tmp.compose(k.p, this.tq.setFromEuler(this.te.set(k.r.x, k.r.y, k.r.z)), new THREE.Vector3(1, 1, 1)));
    }
    this.kovanM.count = i; this.kovanM.instanceMatrix.needsUpdate = true;
  }
}

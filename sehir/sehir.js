// PUSU — Serbest Şehir (açık dünya modu). Ana dosya: görüntü, kamera, kontroller, atış, aranma/polis,
// kalabalık ve trafik yöneticileri, HUD ve mini harita.
import * as THREE from "three";
import { Dunya, YARI, BOYUT, N, YOL, P as PER, yolX, SINIR } from "./dunya.js";
import { Efekt } from "./efekt.js";
import { Ses } from "./ses.js";
import { Varliklar, Insan, Yaya, PolisPiyade, SILAHLAR } from "./insan.js";
import { Arac, Surucu, PolisSurucu, araclarCarpis, seritSec } from "./arac.js";

const $ = (s) => document.querySelector(s);
const SIVIL = ["abi", "dayi", "popcu", "usta", "kaptan", "demir", "lodos", "tilki", "golge", "gece", "mudur", "samsung"];
const POLIS_M = ["guvenlik", "zabita"];
const OYUNCU_M = "kaya";
const ISI = [0, 10, 50, 120, 220, 360];
const _v = () => new THREE.Vector3();

class Oyun {
  constructor() {
    this.zaman = 0; this.yavas = 1; this.aranma = 0; this.isi = 0; this.para = 500; this.paraG = 500;
    this.araclar = []; this.yayalar = []; this.polisler = []; this.paralar = [];
    this.tus = {}; this.fare = { sol: false, sag: false }; this.hass = +(localStorage.getItem("sehir_hass") || 1);
    this.kamYaw = 0; this.kamPitch = -.12; this.kamD = 3.4; this.trav = 0; this.travT = 0; this.tepK = { p: 0, y: 0 }; this.fov = 68;
    this.ses = new Ses(); this.kilit = false; this.durdu = false; this.basladi = false;
    this.silahlar = { yumruk: { m: 0, y: 0 }, hizli: { m: 17, y: 85 }, akm: { m: 30, y: 120 }, pompa: { m: 7, y: 28 } };
    this.silah = "hizli"; this.atesT = 0; this.sarjorT = 0; this.sapma = 0; this.bildirimler = [];
  }
  async kur() {
    const c = $("#c");
    const R = this.r = new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.setSize(innerWidth, innerHeight);
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace;
    const S = this.sahne = new THREE.Scene();
    this.kam = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, .08, 1400);
    addEventListener("resize", () => { R.setSize(innerWidth, innerHeight); this.kam.aspect = innerWidth / innerHeight; this.kam.updateProjectionMatrix(); });
    this._gok();
    const ilerle = (k, y) => { $("#yukle .bar i").style.width = (k * 100).toFixed(0) + "%"; if (y) $("#yukle p").textContent = y; };
    ilerle(.02, "Şehir kuruluyor");
    this.dunya = new Dunya(S);
    await this.dunya.kur((k) => ilerle(k * .45));
    this.efekt = new Efekt(S, this.dunya);
    ilerle(.47, "Karakterler ve araçlar");
    this.varlik = new Varliklar();
    const sesler = ["hizli0", "hizli1", "hizli2", "hizliK", "hizliU", "akm0", "akm1", "akm2", "akmK", "akmU", "pompa0", "pompa1", "pompa2", "pompaK", "pompaU", "kur", "vur0", "vur1", "vur2", "vurK0", "vurK1", "kafa", "les", "et", "bicakvur", "cam", "sekme", "patla", "bos", "adim0", "adim1", "adim2", "zipla", "kovan", "tasvur0", "tasvur1", "tugla", "yikil", "salla"];
    await Promise.all([this.varlik.yukle([...SIVIL, ...POLIS_M, OYUNCU_M], ["hizli", "akm", "pompa"], (k) => ilerle(.47 + k * .45)), this.ses.yukle(sesler)]);
    ilerle(.95, "Son dokunuşlar");
    this._haritaHazirla();
    this._olaylar();
    // oyuncu
    this.oyuncu = new Insan(this, OYUNCU_M, { can: 100 }); this.oyuncu.zirh = 50; this.oyuncu.oyuncu = true;
    this.oyuncu.inis = (vy) => { if (vy < -9) { this.ses.cal("adim" + (Math.random() * 3 | 0), null, .8, .8); this.sarsinti(Math.min(.4, -vy / 40)); } };
    this.dogur("hastane", true);
    this.oyuncu.silahAl(this.silah);
    // park etmiş araçlar
    for (const p of this.dunya.parkYerleri) { const a = new Arac(this, p.polis ? "polis" : ["sedan", "hatch", "sedan", "spor", "taksi"][Math.random() * 5 | 0]); a.yerlestir(p.x, p.z, p.yon + (Math.random() - .5) * .1); a.park = true; this.araclar.push(a); }
    // ilk kalabalık
    for (let i = 0; i < 26; i++) this._yayaDogur(8, 110, false);
    for (let i = 0; i < 14; i++) this._trafikDogur(25, 170, false);
    // gölge haritası ısınsın
    this.kamGuncelle(0); R.compile(S, this.kam);
    ilerle(1, "Hazır");
    setTimeout(() => { $("#yukle").hidden = true; $("#giris").hidden = false; }, 250);
    this.son = performance.now();
    R.setAnimationLoop(() => this.kare());
  }
  _gok() {
    const S = this.sahne;
    const ufuk = new THREE.Color("#f2d6b3"), tepe = new THREE.Color("#5f8fc7");
    S.fog = new THREE.Fog("#d9cdbb", 90, 520);
    const gok = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: tepe }, b: { value: ufuk }, gun: { value: new THREE.Vector3(-.55, .32, -.77).normalize() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: "uniform vec3 a,b,gun; varying vec3 vP; void main(){ float h = max(vP.y, 0.); vec3 c = mix(b, a, pow(h, .55)); float g = max(dot(vP, gun), 0.); c += vec3(1., .78, .5) * (pow(g, 220.) * 3. + pow(g, 8.) * .35); c = mix(c, vec3(.78,.74,.68), clamp(-vP.y*3.,0.,1.)); gl_FragColor = vec4(c, 1.); }",
    }));
    gok.renderOrder = -10; S.add(gok); this.gok = gok;
    const hemi = new THREE.HemisphereLight("#cfe0ff", "#8a7558", 1.1); S.add(hemi);
    const gun = this.gun = new THREE.DirectionalLight("#ffe2b8", 3.1);
    gun.position.set(-55, 32, -77).normalize().multiplyScalar(120);
    gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048);
    const sc = gun.shadow.camera; sc.left = sc.bottom = -70; sc.right = sc.top = 70; sc.near = 10; sc.far = 320; gun.shadow.bias = -.0004; gun.shadow.normalBias = .04;
    S.add(gun, gun.target);
    // siren ışık havuzu (sabit sayıda ışık → shader yeniden derlenmez)
    this.sirenIsik = [new THREE.PointLight("#ff2030", 0, 16, 2), new THREE.PointLight("#2060ff", 0, 16, 2), new THREE.PointLight("#ff2030", 0, 16, 2), new THREE.PointLight("#2060ff", 0, 16, 2)];
    for (const l of this.sirenIsik) S.add(l);
    // çevre haritası: gökyüzü + zemin
    const pm = new THREE.PMREMGenerator(this.r), es = new THREE.Scene();
    es.add(gok.clone()); const yer = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2).translate(0, -2, 0), new THREE.MeshBasicMaterial({ color: "#6d6355" })); es.add(yer);
    S.environment = pm.fromScene(es, .04).texture; S.environmentIntensity = .55;
  }
  // ---------- olaylar ----------
  _olaylar() {
    const c = $("#c");
    addEventListener("keydown", (e) => {
      if (e.repeat) return; this.tus[e.code] = true;
      if (!this.basladi || this.durdu) return;
      if (e.code === "KeyE" || e.code === "KeyF") this.binIn();
      if (e.code === "KeyR") this.sarjorDegis();
      if (e.code === "Space" && !this.oyuncuArac && this.oyuncu.yerde && this.oyuncu.canli) { this.oyuncu.vy = 6.4; this.oyuncu.yerde = false; this.ses.cal("zipla", null, .4); }
      if (e.code === "KeyH" && this.oyuncuArac) this.ses.korna(this.oyuncuArac.p);
      if (e.code === "KeyC") this.kamMod = ((this.kamMod || 0) + 1) % 3;
      const no = { Digit1: "yumruk", Digit2: "hizli", Digit3: "akm", Digit4: "pompa" }[e.code];
      if (no) this.silahSec(no);
    });
    addEventListener("keyup", (e) => { this.tus[e.code] = false; });
    addEventListener("blur", () => { this.tus = {}; this.fare.sol = this.fare.sag = false; });
    c.addEventListener("mousedown", (e) => {
      if (!this.basladi || this.durdu) return;
      if (!this.kilit) { c.requestPointerLock?.(); return; }
      if (e.button === 0) { this.fare.sol = true; this.fare.tik = true; } if (e.button === 2) this.fare.sag = true;
    });
    addEventListener("mouseup", (e) => { if (e.button === 0) this.fare.sol = false; if (e.button === 2) this.fare.sag = false; });
    addEventListener("contextmenu", (e) => e.preventDefault());
    addEventListener("wheel", (e) => { if (!this.basladi || this.durdu || this.oyuncuArac) return; const l = ["yumruk", "hizli", "akm", "pompa"]; this.silahSec(l[(l.indexOf(this.silah) + (e.deltaY > 0 ? 1 : 3)) % 4]); });
    addEventListener("mousemove", (e) => {
      if (!this.kilit) return;
      const k = .0022 * this.hass * (this.fare.sag && !this.oyuncuArac ? .6 : 1);
      this.kamYaw -= e.movementX * k; this.kamPitch = Math.max(-1.25, Math.min(1.1, this.kamPitch - e.movementY * k));
      this.fareT = this.zaman;
    });
    document.addEventListener("pointerlockchange", () => {
      this.kilit = document.pointerLockElement === c;
      if (!this.kilit && this.basladi && !this.olumT) this.duraklat(true);
    });
    $("#basla").onclick = async () => { $("#giris").hidden = true; $("#hud").hidden = false; this.ses.baslat(); await this.ses.hazirla(); this.basladi = true; c.requestPointerLock?.(); this.bildir("SERBEST ŞEHİR", "Kuralları sen koy"); };
    $("#devam").onclick = () => this.duraklat(false);
    $("#yeniden").onclick = () => { this.duraklat(false); this.oyuncu.can = 0; this.olum(); };
    $("#hass").value = this.hass; $("#hass").oninput = (e) => { this.hass = +e.target.value; localStorage.setItem("sehir_hass", this.hass); };
    $("#sesA").oninput = (e) => this.ses.sesSeviye(+e.target.value);
    $("#golge").onchange = (e) => { this.gun.castShadow = e.target.checked; };
  }
  duraklat(d) {
    this.durdu = d; $("#dur").hidden = !d;
    if (!d) $("#c").requestPointerLock?.(); else { this.tus = {}; this.fare.sol = false; }
    if (this.ses.c) d ? this.ses.c.suspend() : this.ses.c.resume();
  }
  // ---------- yardımcılar (sınıfların kullandığı arayüz) ----------
  insanlar() { return [this.oyuncu, ...this.yayalar, ...this.polisler]; }
  oyuncuArabada() { return !!this.oyuncuArac; }
  oyuncuHedef() { return this.oyuncu.canli ? (this.oyuncuArac ? this.oyuncuArac.p : this.oyuncu.p) : null; }
  odak() { return this.oyuncuArac ? this.oyuncuArac.p : this.oyuncu.p; }
  gorunurMu(p) {
    const v = p.clone().project(this.kam);
    return v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
  }
  sarsinti(x) { this.trav = Math.min(1, this.trav + x); }
  bildir(b, a = "", renk = "") {
    const d = document.createElement("div"); d.innerHTML = `${b}${a ? `<small>${a}</small>` : ""}`; if (renk) d.style.color = renk;
    const k = $("#bildirim"); k.innerHTML = ""; k.append(d);
  }
  ipucu(h) { const e = $("#ipucu"); if (this._ip === h) return; this._ip = h; e.innerHTML = h || ""; e.classList.toggle("on", !!h); }
  // ---------- doğma / ölüm ----------
  dogur(yer, ilk) {
    const o = this.dunya.ozel[yer] || { x: 0, z: 0, yon: 0 }, P = this.oyuncu;
    if (!P.canli) { // yeniden kur
      P.kaldir(); const yeni = new Insan(this, OYUNCU_M, { can: 100 }); yeni.oyuncu = true; yeni.inis = P.inis; this.oyuncu = yeni;
    }
    this.oyuncu.p.set(o.x, this.dunya.yer(o.x, o.z), o.z); this.oyuncu.yon = o.yon; this.oyuncu.v.set(0, 0, 0); this.oyuncu.can = 100; this.oyuncu.zirh = ilk ? 50 : 0;
    this.kamYaw = o.yon; this.kamPitch = -.15; this.oyuncu.g.visible = true;
    this.oyuncu.silahAd = null; this.oyuncu.silahAl(this.silah);
  }
  olum() {
    if (this.olumT) return;
    const P = this.oyuncu;
    if (this.oyuncuArac) this._in(true);
    if (P.canli) P.ol(new THREE.Vector3(0, 0, 0), 1);
    this.olumT = 4.5; this.yavas = .3;
    const pr = $("#perde"); pr.className = "on"; pr.querySelector("h1").textContent = "ÖLDÜN"; pr.querySelector("p").textContent = `Hastane masrafı: ₺${Math.round(this.para * .1)}`;
    this.ses.bogukluk(1);
  }
  enseleme(dt) {
    if (this.olumT || this.aranma > 2) return;
    const sp = Math.hypot(this.oyuncu.v.x, this.oyuncu.v.z);
    this.enseT = sp < 1.2 ? (this.enseT || 0) + dt : 0;
    if (this.enseT > 1.6) {
      this.enseT = 0; this.olumT = 4; this.enselendi = true; this.yavas = .5;
      const pr = $("#perde"); pr.className = "on mavi"; pr.querySelector("h1").textContent = "ENSELENDİN"; pr.querySelector("p").textContent = `Kefalet: ₺${Math.round(this.para * .15)} · Silahlara el konuldu`;
    }
  }
  _olumBitti() {
    $("#perde").className = ""; this.ses.bogukluk(0); this.yavas = 1;
    if (this.enselendi) { this.para = Math.round(this.para * .85); for (const k in this.silahlar) if (k !== "yumruk") this.silahlar[k].y = Math.min(this.silahlar[k].y, k === "hizli" ? 51 : 0), this.silahlar[k].m = k === "hizli" ? 17 : 0; this.silah = "hizli"; }
    else this.para = Math.round(this.para * .9);
    const yer = this.enselendi ? "karakol" : "hastane"; this.enselendi = false;
    this.aranma = 0; this.isi = 0;
    for (const p of this.polisler) p.kaldir(); this.polisler = [];
    for (const a of this.araclar.filter((a) => a.tip === "polis" && !a.park && !a.patladi)) { a.kaldir(); }
    this.araclar = this.araclar.filter((a) => !a.silindi);
    this.dogur(yer); this.olumT = 0;
  }
  // ---------- aranma ----------
  aranmaEkle(isi, sebep) {
    const once = this.aranma;
    this.isi += isi;
    let s = 0; for (let i = 1; i <= 5; i++) if (this.isi >= ISI[i]) s = i;
    if (isi === 0 && this.aranma === 0) s = 1;
    this.aranma = Math.max(this.aranma, s);
    if (this.aranma > 0) { this.isi = Math.max(this.isi, ISI[this.aranma]); this.gorulduT = 0; this.sonGoru = this.odak().clone(); }
    if (this.aranma > once) { this.bildir(this.aranma === 1 ? "ARANIYORSUN" : `${this.aranma} YILDIZ`, sebep || "", "#ffd24a"); this.yildizSalla = .6; }
  }
  tanikVarMi(p, r = 28) {
    for (const y of this.yayalar) if (y.canli && y.p.distanceToSquared(p) < r * r) return true;
    for (const k of this.polisler) if (k.canli && k.p.distanceToSquared(p) < 70 * 70) return true;
    return this.araclar.some((a) => a.tip === "polis" && a.surucu && !a.park && a.p.distanceToSquared(p) < 60 * 60);
  }
  _aranmaGuncelle(dt) {
    if (this.aranma <= 0) return;
    // polis görüyor mu
    this.gorT = (this.gorT || 0) - dt;
    if (this.gorT <= 0) {
      this.gorT = .3;
      const h = this.oyuncuHedef(); if (!h) return;
      const hp = h.clone().setY(h.y + 1.2);
      let gor = false;
      for (const k of this.polisler) if (k.canli && k.p.distanceTo(h) < 65 && this.dunya.gorus(k.p.clone().setY(k.p.y + 1.6), hp)) { gor = true; break; }
      if (!gor) for (const a of this.araclar) if (a.tip === "polis" && a.surucu && !a.park && !a.patladi && a.p.distanceTo(h) < 75 && this.dunya.gorus(a.p.clone().setY(1.4), hp)) { gor = true; break; }
      this.goruluyor = gor;
      if (gor) { this.gorulduT = 0; this.sonGoru = h.clone(); }
    }
    this.gorulduT = (this.gorulduT || 0) + dt;
    const sure = 7 + this.aranma * 3.5;
    $("#yildiz").classList.toggle("yanip", this.gorulduT > 2);
    if (this.gorulduT > sure) { this.aranma = 0; this.isi = 0; this.bildir("KAYBETTİN", "Polis izini kaybetti", "#7ee08a"); for (const k of this.polisler) k.donus = 1; }
  }
  // polis birimleri
  _polisYonet(dt) {
    const istenen = [0, 1, 2, 3, 4, 5][this.aranma];
    const aktif = this.araclar.filter((a) => a.tip === "polis" && a.ai instanceof PolisSurucu && !a.patladi && a.can > 0);
    this.polisT = (this.polisT || 0) - dt;
    if (aktif.length < istenen && this.polisT <= 0) {
      this.polisT = 2.5;
      const s = seritSec(this, 60, 130, true);
      if (s) { const a = new Arac(this, "polis"); a.surucu = "npc"; a.ai = new PolisSurucu(a, this); const sr = new Surucu(a, this); sr.baslat(s.i, s.j, s.di, s.s); a.ai = new PolisSurucu(a, this); this.araclar.push(a); a.sirenSes = this.ses.siren(); }
    }
    // fazlası/uzaktakiler
    for (const a of this.araclar) if (a.tip === "polis" && a.ai instanceof PolisSurucu && this.aranma === 0) { a.sirenAcik = false; if (!a.ai.donus) { a.ai.donus = 1; const sr = new Surucu(a, this); sr.rota = []; a.ai = new Surucu(a, this); a.ai.dur = true; a.donusT = 6; } }
    for (const a of this.araclar) if (a.donusT > 0) { a.donusT -= dt; if (a.donusT <= 0 && !this.gorunurMu(a.p)) { a.kaldir(); } }
    // yaya polisler: aranma yoksa uzaklaşınca sil
    for (const k of this.polisler) if ((this.aranma === 0 && !this.gorunurMu(k.p)) || k.p.distanceTo(this.odak()) > 150) { if (k.canli || k.yokT > 20) k.kaldir(); }
    this.polisler = this.polisler.filter((k) => !k.silindi);
    this.araclar = this.araclar.filter((a) => !a.silindi);
    for (const a of this.araclar) if (a.sirenSes) a.sirenSes.ayar(a.p, a.sirenAcik, dt);
    // en yakın iki sirenli araca ışık
    const m = this.odak(), ph = (this.zaman * 6) % 2;
    const sir = this.araclar.filter((a) => a.sirenAcik && !a.silindi).sort((a, b) => a.p.distanceToSquared(m) - b.p.distanceToSquared(m));
    for (let i = 0; i < 2; i++) {
      const a = sir[i], R = this.sirenIsik[i * 2], B = this.sirenIsik[i * 2 + 1];
      if (!a) { R.intensity = B.intensity = 0; continue; }
      const r = a.sag(), y = a.y + a.T.H + .5;
      R.position.set(a.p.x - r.x * .4, y, a.p.z - r.z * .4); B.position.set(a.p.x + r.x * .4, y, a.p.z + r.z * .4);
      R.intensity = ph < 1 ? 30 : 0; B.intensity = ph >= 1 ? 30 : 0;
    }
  }
  polisIndir(a) {
    const r = a.sag(), f = a.ileri();
    for (const s of [-1, 1]) {
      if (this.polisler.filter((k) => k.canli).length > 10) break;
      const x = a.p.x + r.x * s * 1.6 + f.x * .3, z = a.p.z + r.z * s * 1.6 + f.z * .3;
      const k = new PolisPiyade(this, POLIS_M[Math.random() * POLIS_M.length | 0], x, z); k.yon = a.h; this.polisler.push(k);
    }
  }
  npcAtes(k, hedef, d) {
    const m = k.namlu(_v()), dir = hedef.clone().sub(m).normalize();
    const hareket = this.oyuncuArac ? this.oyuncuArac.hiz() : Math.hypot(this.oyuncu.v.x, this.oyuncu.v.z);
    const sans = Math.max(.08, .62 - d / 80 - hareket * .035) * (this.oyuncuArac ? .8 : 1);
    const vurdu = Math.random() < sans;
    const sap = vurdu ? .01 : .05 + Math.random() * .06;
    dir.x += (Math.random() - .5) * sap * 2; dir.y += (Math.random() - .5) * sap; dir.z += (Math.random() - .5) * sap * 2; dir.normalize();
    this.efekt.namlu(m, dir, .7);
    this.ses.cal("hizli" + (Math.random() * 3 | 0), m, .9, 1.02, 10);
    const r = this.atisCoz(m, dir, 80, k);
    const son = r ? r.p : m.clone().addScaledVector(dir, 80);
    this.efekt.izCiz(m, son, "#ffd9a0");
    if (r) this.isabetUygula(r, dir, 9, k);
    // mermi oyuncunun yanından geçerse vızıltı
    const op = this.oyuncu.p.clone().setY(this.oyuncu.p.y + 1.4), rel = op.clone().sub(m), t = rel.dot(dir), yak = rel.addScaledVector(dir, -t).length();
    if (!vurdu && t > 0 && yak < 2.5) this.ses.cal("sekme", op.clone().addScaledVector(dir, 2), .25, 1.4);
  }
  // ---------- kalabalık / trafik ----------
  _yayaDogur(enaz, encok, gorunmesin = true) {
    const m = this.odak();
    for (let d = 0; d < 25; d++) {
      const n = this.dunya.yaya[Math.random() * this.dunya.yaya.length | 0], u = Math.hypot(n.x - m.x, n.z - m.z);
      if (u < enaz || u > encok) continue;
      if (gorunmesin && this.gorunurMu(new THREE.Vector3(n.x, 1, n.z)) && u < 90) continue;
      const y = new Yaya(this, SIVIL[Math.random() * SIVIL.length | 0], n); this.yayalar.push(y); return y;
    }
  }
  _trafikDogur(enaz, encok, gorunmesin = true) {
    const s = seritSec(this, enaz, encok, gorunmesin); if (!s) return;
    const tip = ["sedan", "sedan", "hatch", "taksi", "taksi", "sedan", "dolmus", "hatch", "spor"][Math.random() * 9 | 0];
    const a = new Arac(this, tip); a.surucu = "npc"; a.surucuModel = SIVIL[Math.random() * SIVIL.length | 0];
    a.ai = new Surucu(a, this); a.ai.baslat(s.i, s.j, s.di, s.s); this.araclar.push(a);
  }
  kalabalik_panik(p, r, siddet = 1) { for (const y of this.yayalar) if (y.canli && y.p.distanceToSquared(p) < r * r) y.kork(p, siddet); for (const a of this.araclar) if (a.ai instanceof Surucu && a.p.distanceToSquared(p) < r * r * .6) a.ai.korku = Math.max(a.ai.korku, 6 * siddet); }
  get kalabalik() { return { panik: (p, r, s) => this.kalabalik_panik(p, r, s) }; }
  _yonet(dt) {
    this.yonT = (this.yonT || 0) - dt; if (this.yonT > 0) return; this.yonT = .5;
    const m = this.odak();
    // yayalar
    for (const y of this.yayalar) {
      const d = y.p.distanceTo(m);
      if ((d > 140 && !this.gorunurMu(y.p)) || (!y.canli && (y.yokT > 45 || d > 110))) y.kaldir();
    }
    this.yayalar = this.yayalar.filter((y) => !y.silindi);
    const canliY = this.yayalar.filter((y) => y.canli).length;
    if (canliY < 30) this._yayaDogur(45, 115);
    // trafik
    for (const a of this.araclar) {
      if (a === this.oyuncuArac || a.park) continue;
      const d = a.p.distanceTo(m);
      if (d > 210 && !this.gorunurMu(a.p)) a.kaldir();
      else if (!a.surucu && d > 150 && !this.gorunurMu(a.p)) a.kaldir();
      else if (a.patladi && d > 90) a.kaldir();
    }
    this.araclar = this.araclar.filter((a) => !a.silindi);
    const trafik = this.araclar.filter((a) => a.ai instanceof Surucu && a.surucu).length;
    if (trafik < 17) this._trafikDogur(80, 175);
    // para paketleri
    this.paralar = this.paralar.filter((p) => { if (p.t > 60) { this.sahne.remove(p.m); return false; } return true; });
  }
  // ---------- binme / inme ----------
  binIn() {
    if (this.oyuncuArac) return this._in();
    if (!this.oyuncu.canli) return;
    let en = null, ed = 3.6;
    for (const a of this.araclar) { if (a.patladi) continue; const d = a.p.distanceTo(this.oyuncu.p); if (d < ed) { ed = d; en = a; } }
    if (!en) return;
    const a = en;
    if (a.surucu === "npc") {
      // gasp: sürücüyü indir
      if (a.ai) a.ai.dur = true;
      const k = a.kapi(); const yaya = new Yaya(this, a.tip === "polis" ? POLIS_M[0] : a.surucuModel || SIVIL[0], this.dunya.yayaYakin(k.x, k.z));
      yaya.p.set(k.x, this.dunya.yer(k.x, k.z), k.z); yaya.kork(a.p, 2); yaya.korkuT = 14; this.yayalar.push(yaya);
      window.PUSU_VUR?.vur(yaya, "govde", -a.sag().x, -a.sag().z, 1.2);
      this.ses.cal("et", a.p, .6);
      if (this.tanikVarMi(a.p, 22)) this.aranmaEkle(a.tip === "polis" ? 60 : 14, "araç gaspı");
      this.kalabalik_panik(a.p, 14, .8);
    } else if (a.tip === "polis" && a.park) this.aranmaEkle(55, "polis aracı çaldın");
    a.surucu = "oyuncu"; a.ai = null; a.park = false; a.elFreni = false;
    this.oyuncuArac = a; this.oyuncu.g.visible = false; if (this.oyuncu.silahG) this.oyuncu.silahG.visible = false;
    this.oyuncu.v.set(0, 0, 0);
    a.motorSes = this.ses.motor();
    this.kamYaw = a.h; this.kamPitch = -.18;
    this.ses.cal("salla", a.p, .5, .8);
  }
  _in(zorla) {
    const a = this.oyuncuArac; if (!a) return;
    if (!zorla && a.hiz() > 9) return this.ipucu("Araç çok hızlı");
    const k = a.kapi(); const p = this.oyuncu.p;
    p.set(k.x, this.dunya.yer(k.x, k.z), k.z);
    if (this.dunya.coz(p, .4, p.y, 1.7)) { const r = a.sag(); p.set(a.p.x + r.x * (a.T.W / 2 + .6), p.y, a.p.z + r.z * (a.T.W / 2 + .6)); }
    this.oyuncu.v.copy(a.v).multiplyScalar(.5); this.oyuncu.yon = a.h; this.oyuncu.g.visible = true;
    a.surucu = null; a.gaz = 0; a.fren = 0; a.dir = 0; a.elFreni = true;
    a.motorSes?.kapat(); a.motorSes = null;
    this.oyuncuArac = null; this.kamYaw = a.h;
    this.oyuncu.silahAd = null; this.oyuncu.silahAl(this.silah);
  }
  // ---------- silah ----------
  silahSec(ad) {
    if (this.oyuncuArac || this.silah === ad || this.sarjorT > 0) return;
    this.silah = ad; this.oyuncu.silahAl(ad); this.atesT = Math.max(this.atesT, this.zaman + .35);
    this.ses.cal("salla", null, .35, 1.2);
  }
  sarjorDegis() {
    const S = SILAHLAR[this.silah], w = this.silahlar[this.silah];
    if (!S.sarjor || this.sarjorT > 0 || w.m >= S.sarjor || w.y <= 0 || this.oyuncuArac) return;
    this.sarjorT = { tabanca: 1.5, tufek: 2.3, pompali: 2.6 }[S.tur];
    this.ses.cal(S.ses + "K", null, .7); setTimeout(() => this.ses.cal(S.ses + "U", null, .7), this.sarjorT * 600);
  }
  // nişan noktası: kameradan ileri
  nisanNoktasi() {
    const o = this.kam.position.clone(), d = new THREE.Vector3(0, 0, -1).applyQuaternion(this.kam.quaternion);
    const r = this.atisCoz(o, d, 220, this.oyuncu, true);
    return r ? r.p : o.addScaledVector(d, 220);
  }
  // ışın: dünya + insanlar + araçlar → en yakın
  atisCoz(o, d, tMax, haric, kamera = false) {
    let en = null;
    const w = this.dunya.isin(o, d, tMax);
    if (w) en = { t: w.t, p: o.clone().addScaledVector(d, w.t), n: w.n, tip: w.tip };
    const lim = en ? en.t : tMax;
    for (const k of this.insanlar()) {
      if (k === haric || (k === this.oyuncu && this.oyuncuArac) || k.silindi) continue;
      if (kamera && k === this.oyuncu) continue;
      if (k.p.distanceToSquared(o) > (lim + 2) * (lim + 2)) continue;
      const h = k.isin(o, d, en ? en.t : tMax);
      if (h && (!en || h.t < en.t)) en = { t: h.t, p: h.p, n: { x: -d.x, y: -d.y, z: -d.z }, tip: "insan", kim: k, bol: h.bol };
    }
    for (const a of this.araclar) {
      if (a.silindi || (haric && a === this.oyuncuArac && haric === this.oyuncu)) continue;
      if (a.p.distanceToSquared(o) > (tMax + 4) ** 2) continue;
      const h = a.isin(o, d, en ? en.t : tMax);
      if (h && (!en || h.t < en.t)) en = { t: h.t, p: h.p, n: h.n, tip: "arac", arac: a };
    }
    return en;
  }
  isabetUygula(r, d, hasar, kim, guc = 1) {
    const oyuncudan = kim === this.oyuncu;
    if (r.tip === "insan") {
      const k = r.kim, oncedenCanli = k.canli;
      if (k === this.oyuncu) { this.oyuncuHasar(hasar, r.bol, d); this.efekt.kanPus(r.p, d, .6); return; }
      const oldu = k.vurul(r.bol, r.p, d, hasar, guc);
      this.efekt.kanPus(r.p, d, r.bol === "bas" ? 1.6 : 1);
      if (oyuncudan && oncedenCanli) {
        this.isabetIsareti(oldu ? "ol" : r.bol === "bas" ? "bas" : "");
        if (r.bol === "bas") this.ses.cal("vurK" + (Math.random() * 2 | 0), null, .7); else this.ses.cal("vur" + (Math.random() * 3 | 0), null, .55);
        if (oldu) {
          this.ses.cal("les", null, .55);
          this.efekt.kanGolu(k.p);
          this.paraBirak(k.p, k.polis ? 60 + Math.random() * 120 : 10 + Math.random() * 80);
          if (k.polis) this.aranmaEkle(70, "polis öldürdün"); else if (this.tanikVarMi(k.p)) this.aranmaEkle(38, "cinayet");
        } else if (k.polis) this.aranmaEkle(30, "polise ateş"); else if (this.tanikVarMi(k.p)) this.aranmaEkle(12, "saldırı");
        this.kalabalik_panik(k.p, 30, 1.5);
      }
    } else if (r.tip === "arac") {
      const a = r.arac;
      a.hasar(hasar * .22, oyuncudan ? "oyuncu" : null);
      this.efekt.isabet(r.p, r.n, "arac"); this.ses.cal("tasvur" + (Math.random() * 2 | 0), r.p, .5, 1.4);
      if (Math.random() < .25) this.ses.cal("cam", r.p, .25, 1.3);
      if (a === this.oyuncuArac && !oyuncudan && Math.random() < .35) this.oyuncuHasar(hasar * .4, "govde", d);
      if (oyuncudan) { a.titre = .15; if (a.tip === "polis" && !a.park) this.aranmaEkle(18, "polis aracına ateş"); if (a.ai instanceof Surucu) a.ai.korku = 12; }
    } else {
      this.efekt.isabet(r.p, r.n, r.tip);
      if (Math.random() < .3) this.ses.cal(r.tip === "metal" ? "sekme" : "tugla", r.p, .35, 1.2);
    }
  }
  oyuncuHasar(h, bol, d) {
    if (this.olumT) return;
    const P = this.oyuncu; let k = h * (bol === "bas" ? 1.8 : bol === "kol" || bol === "bacak" ? .7 : 1);
    if (this.oyuncuArac) k *= .55;
    if (P.zirh > 0) { const z = Math.min(P.zirh, k * .6); P.zirh -= z; k -= z; }
    P.can -= k; this.hasarT = 1; this.sarsinti(.25);
    this.ses.cal("et", null, .55, .9);
    if (!this.oyuncuArac) window.PUSU_VUR?.vur(P, bol || "govde", d.x, d.z, .7);
    if (P.can <= 0) this.olum();
  }
  isabetIsareti(tip) {
    const e = $("#isab"); e.className = tip; e.getAnimations().forEach((a) => a.cancel());
    const n = tip === "ol" ? 1.5 : tip === "bas" ? 1.25 : 1, s = (Math.random() - .5) * 14;
    e.animate([{ opacity: 1, transform: `scale(${n * 1.7}) rotate(${s}deg)` }, { opacity: 1, transform: `scale(${n}) rotate(${s * .3}deg)`, offset: .22 }, { opacity: 0, transform: `scale(${n * .9})` }], { duration: tip === "ol" ? 520 : 300, easing: "ease-out" });
  }
  paraBirak(p, miktar) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.32, .12, .18), new THREE.MeshStandardMaterial({ color: "#4caf50", emissive: "#2a7a2a", emissiveIntensity: .6, roughness: .5 }));
    m.position.set(p.x + (Math.random() - .5), this.dunya.yer(p.x, p.z) + .35, p.z + (Math.random() - .5)); m.castShadow = true; this.sahne.add(m);
    this.paralar.push({ m, miktar: Math.round(miktar), t: 0 });
  }
  ates(dt) {
    const P = this.oyuncu, S = SILAHLAR[this.silah], w = this.silahlar[this.silah];
    if (!P.canli || this.oyuncuArac) return;
    if (this.sarjorT > 0) { this.sarjorT -= dt; if (this.sarjorT <= 0) { const al = Math.min(S.sarjor - w.m, w.y); w.m += al; w.y -= al; this.ses.cal("kur", null, .4); } return; }
    if (!this.fare.sol && !this.fare.tik) return;
    if (this.zaman < this.atesT) { if (!S.oto && this.fare.tik) this.tikBekle = true; return; }
    if (!S.oto && !this.fare.tik && !this.tikBekle) return;
    this.fare.tik = false; this.tikBekle = false;
    if (S.tur === "yumruk") { this.atesT = this.zaman + .42; return this.yumruk(); }
    if (w.m <= 0) { this.atesT = this.zaman + .3; this.ses.cal("bos", null, .5); if (w.y > 0) this.sarjorDegis(); return; }
    w.m--; this.atesT = this.zaman + 60 / S.rpm;
    this.atesSon = this.zaman;
    const nisan = this.nisanNoktasi();
    const m = P.namlu(_v());
    const hiz = Math.hypot(P.v.x, P.v.z);
    const sap = S.sap * (this.fare.sag ? .45 : 1) * (1 + Math.min(1.5, hiz / 4) + (P.yerde ? 0 : 2.5)) + this.sapma;
    const n = S.saçma || 1;
    for (let i = 0; i < n; i++) {
      const d = nisan.clone().sub(m).normalize();
      const a = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * sap;
      const up = new THREE.Vector3(0, 1, 0), sg = new THREE.Vector3().crossVectors(d, up).normalize(), ust = new THREE.Vector3().crossVectors(sg, d);
      d.addScaledVector(sg, Math.cos(a) * rr).addScaledVector(ust, Math.sin(a) * rr).normalize();
      const r = this.atisCoz(m, d, S.mesafe * 1.6, P);
      const son = r ? r.p : m.clone().addScaledVector(d, S.mesafe * 1.6);
      if (i < 3) this.efekt.izCiz(m, son);
      if (r) { const dus = r.t > S.mesafe ? Math.max(.3, 1 - (r.t - S.mesafe) / S.mesafe) : 1; this.isabetUygula(r, d, S.hasar * dus, P, S.tur === "pompali" ? .5 : S.tur === "tufek" ? 1.15 : .9); }
    }
    this.sapma = Math.min(S.sap * 3, this.sapma + S.sap * (S.oto ? .35 : .6));
    const d0 = nisan.clone().sub(m).normalize();
    this.efekt.namlu(m, d0, S.tur === "pompali" ? 1.4 : S.tur === "tufek" ? 1.1 : .85);
    this.ses.cal(S.ses + (Math.random() * 3 | 0), null, .9);
    if (S.tur === "pompali") setTimeout(() => this.ses.cal("kur", null, .45, .9), 380);
    // kovan
    const kv = P.P?.kovan ? P.P.kovan.getWorldPosition(_v()) : m.clone();
    const sag = new THREE.Vector3(-d0.z, 0, d0.x).normalize();
    this.efekt.kovan(kv, sag.multiplyScalar(2 + Math.random()).add(new THREE.Vector3(0, 2.2, 0)).add(P.v));
    // tepme: kamera + silah yayı + travma
    const tp = S.tepme;
    this.tepK.p += (.022 + Math.random() * .012) * tp; this.tepK.y += (Math.random() - .5) * .02 * tp;
    P.tep = P.tep || { x: 0, v: 0 }; P.tep.v += 14 * tp;
    this.sarsinti(.08 * tp);
    // gürültü: panik + aranma
    this.kalabalik_panik(m, 42, 1);
    if (this.aranma === 0 && this.tanikVarMi(m, 30)) this.aranmaEkle(9, "silah sesi");
    else if (this.aranma > 0) this.isi += .3;
    if (w.m === 0 && w.y > 0) setTimeout(() => this.sarjorDegis(), 250);
  }
  yumruk() {
    const P = this.oyuncu; P.yumrukT = .32; P.nisanYon.set(Math.sin(this.kamYaw), 0, Math.cos(this.kamYaw));
    P.yon = this.kamYaw;
    setTimeout(() => {
      const f = new THREE.Vector3(Math.sin(P.yon), 0, Math.cos(P.yon));
      for (const k of this.insanlar()) {
        if (k === P || !k.canli) continue;
        const r = k.p.clone().sub(P.p); const d = r.length(); if (d > 1.5 || r.normalize().dot(f) < .5) continue;
        const nokta = k.f.K.Head.getWorldPosition(_v()).lerp(k.f.K.spine_03.getWorldPosition(_v()), Math.random());
        const oldu = k.vurul(Math.random() < .4 ? "bas" : "govde", nokta, f, 16, 1.6);
        this.ses.cal("et", k.p, .9); this.ses.cal("bicakvur", k.p, .4, .8); this.sarsinti(.12); this.isabetIsareti(oldu ? "ol" : "");
        if (k.polis) this.aranmaEkle(25, "polise saldırı"); else { this.kalabalik_panik(k.p, 12, .8); if (this.tanikVarMi(k.p, 15)) this.aranmaEkle(oldu ? 30 : 6, "kavga"); }
        if (k instanceof Yaya && k.canli) k.kork(P.p, 2);
        break;
      }
    }, 120);
  }
  // ---------- araç olayları ----------
  ezildi(k, a, v, hz) {
    if (k === this.oyuncu) { this.oyuncuHasar(hz * 4, "govde", v.clone().normalize()); if (this.oyuncu.canli) { this.oyuncu.v.copy(v).multiplyScalar(.5); } return; }
    k.ol(v.clone().normalize(), Math.min(3, hz / 8), v);
    this.efekt.kanPus(k.p.clone().setY(k.p.y + 1), v.clone().normalize(), 1.2);
    if (a === this.oyuncuArac) {
      this.paraBirak(k.p, 10 + Math.random() * 40);
      if (k.polis) this.aranmaEkle(70, "polisi ezdin"); else if (this.tanikVarMi(k.p)) this.aranmaEkle(32, "yayaya çarptın");
      this.sarsinti(.15);
    }
    this.kalabalik_panik(k.p, 20, 1.2);
  }
  aracCarpti(a, b, g) {
    if ((a === this.oyuncuArac || b === this.oyuncuArac) && g > 5) {
      const d = a === this.oyuncuArac ? b : a;
      if (d.tip === "polis" && !d.park) this.aranmaEkle(16, "polise çarptın");
    }
  }
  patlama(p, guc, kaynak) {
    this.efekt.patlama(p, guc); this.ses.cal("patla", p, 1.4, .8, 30); this.ses.gurle(p, guc);
    const d0 = p.distanceTo(this.kam.position); this.sarsinti(Math.max(0, 1.1 - d0 / 40));
    for (const k of this.insanlar()) {
      const d = k.p.distanceTo(p); if (d > 8) continue;
      const dir = k.p.clone().sub(p).setY(0).normalize(); dir.y = .6;
      if (k === this.oyuncu) { if (!this.oyuncuArac) this.oyuncuHasar(Math.max(0, 110 - d * 14), "govde", dir); continue; }
      if (d < 5) k.ol(dir, 3, dir.clone().multiplyScalar(12 - d)); else k.vurul("govde", k.p.clone().setY(k.p.y + 1), dir, 60, 2);
    }
    for (const a of this.araclar) { if (a === kaynak) continue; const d = a.p.distanceTo(p); if (d < 9) { a.hasar((9 - d) * 14); const dir = a.p.clone().sub(p).normalize(); a.v.addScaledVector(dir, (9 - d) * 1.2); a.vy += (9 - d) * .5; } }
    if (this.oyuncuArac && this.oyuncuArac.p.distanceTo(p) < 7 && this.oyuncuArac !== kaynak) this.oyuncuHasar(30, "govde", new THREE.Vector3());
    if (kaynak === this.oyuncuArac) this.oyuncuHasar(120, "govde", new THREE.Vector3());
    this.kalabalik_panik(p, 60, 2);
    if (this.tanikVarMi(p, 40) && (kaynak?.sonVuran === "oyuncu" || kaynak?.can <= 0)) this.aranmaEkle(25, "patlama");
  }
  // ---------- kamera ----------
  kamGuncelle(dt) {
    const K = this.kam, P = this.oyuncu, A = this.oyuncuArac;
    let piv, uz, hedefFov;
    if (A) {
      const hz = A.hiz();
      if (this.zaman - (this.fareT || -9) > 1.4 && hz > 2) {
        const vy = Math.atan2(A.v.x, A.v.z), ileri = A.v.dot(A.ileri()) > -1;
        const hedef = ileri ? vy : A.h;
        this.kamYaw += Math.atan2(Math.sin(hedef - this.kamYaw), Math.cos(hedef - this.kamYaw)) * Math.min(1, dt * 2.4);
        this.kamPitch += (-.16 - this.kamPitch) * Math.min(1, dt * 1.5);
      }
      const mod = this.kamMod || 0;
      piv = A.p.clone().setY(A.p.y + A.T.H * .9 + .3);
      uz = [6.4, 9.5, 4.6][mod] * (A.tip === "dolmus" ? 1.25 : 1) + hz * .05;
      hedefFov = 66 + Math.min(16, hz * .35);
    } else {
      const nisan = this.fare.sag && P.canli && this.silah !== "yumruk";
      this.nisanK = (this.nisanK || 0) + ((nisan ? 1 : 0) - (this.nisanK || 0)) * Math.min(1, dt * 12);
      const sg = new THREE.Vector3(-Math.cos(this.kamYaw), 0, Math.sin(this.kamYaw));
      const tabanP = P.canli ? P.p : (P.bez ? P.bez.P.pelvis.p : P.p);
      piv = tabanP.clone().setY((P.canli ? P.p.y : tabanP.y - .6) + 1.58 - P.cokme * .5).addScaledVector(sg, .62 - this.nisanK * .1);
      uz = 3.3 - this.nisanK * 1.6 + (P.canli ? 0 : 2.5);
      const kos = this.tus.ShiftLeft && Math.hypot(P.v.x, P.v.z) > 4;
      hedefFov = 68 - this.nisanK * 18 + (kos ? 6 : 0);
    }
    // tepme geri dönüşü
    this.tepK.p *= Math.exp(-dt * 9); this.tepK.y *= Math.exp(-dt * 9);
    const pitch = this.kamPitch + this.tepK.p, yaw = this.kamYaw + this.tepK.y;
    const d = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    // kamera çarpışması
    const geri = d.clone().negate(), h = this.dunya.isin(piv, geri, uz + .3);
    const u = h ? Math.max(.4, h.t - .3) : uz;
    this.kamU = this.kamU === undefined ? u : (u < this.kamU ? u : this.kamU + (u - this.kamU) * Math.min(1, dt * 5));
    K.position.copy(piv).addScaledVector(geri, this.kamU);
    if (K.position.y < .3) K.position.y = .3;
    K.lookAt(piv.clone().add(d));
    // sarsıntı (travma²)
    this.trav = Math.max(0, this.trav - dt * 1.4); this.travT += dt;
    const s = this.trav * this.trav, g = (k) => Math.sin(this.travT * 37 + k) * .5 + Math.sin(this.travT * 59 + k * 2) * .3 + Math.sin(this.travT * 83 + k * 3) * .2;
    K.rotateX(s * .05 * g(1)); K.rotateY(s * .05 * g(5)); K.rotateZ(s * .07 * g(9));
    this.fov += (hedefFov - this.fov) * Math.min(1, dt * 8);
    if (Math.abs(K.fov - this.fov) > .01) { K.fov = this.fov; K.updateProjectionMatrix(); }
    // gölge kamerası oyuncuyu izler
    const m = this.odak();
    this.gun.target.position.set(Math.round(m.x / 4) * 4, 0, Math.round(m.z / 4) * 4);
    this.gun.position.copy(this.gun.target.position).add(new THREE.Vector3(-55, 32, -77).normalize().multiplyScalar(140));
    this.gok.position.copy(K.position);
    this.ses.dinle(K.position.x, K.position.y, K.position.z, yaw);
  }
  // ---------- oyuncu kontrolü ----------
  oyuncuGuncelle(dt) {
    const P = this.oyuncu, T = this.tus;
    if (this.oyuncuArac) {
      const A = this.oyuncuArac;
      const ileri = T.KeyW || T.ArrowUp, geri = T.KeyS || T.ArrowDown;
      A.gaz = ileri ? 1 : 0; A.fren = geri ? 1 : 0;
      // geri giderken W fren yapar
      const vf = A.v.dot(A.ileri());
      A.dir = (T.KeyA || T.ArrowLeft ? 1 : 0) - (T.KeyD || T.ArrowRight ? 1 : 0);
      A.elFreni = !!T.Space;
      P.p.copy(A.p);
      if (A.motorSes) { const rpm = Math.min(1, Math.abs(vf) / A.T.vmax); const vites = rpm * 4.5 % 1; A.motorSes.ayar(.25 + vites * .75 * (A.gaz ? 1 : .7) + rpm * .3, A.gaz, A.kaymaSes || 0, A.p, 1); }
      if (A.yaniyor > 0) this.ipucu(`<kbd>E</kbd> Araç yanıyor, in!`); else this.ipucu("");
      return;
    }
    if (!P.canli) return;
    // hareket
    const f = new THREE.Vector3(Math.sin(this.kamYaw), 0, Math.cos(this.kamYaw)), r = new THREE.Vector3(-f.z, 0, f.x);
    const ix = (T.KeyD ? 1 : 0) - (T.KeyA ? 1 : 0), iz = (T.KeyW ? 1 : 0) - (T.KeyS ? 1 : 0);
    const nisan = this.fare.sag && this.silah !== "yumruk", kos = T.ShiftLeft && !nisan;
    const hiz = nisan ? 2.1 : kos ? 6.6 : 4.3;
    const hv = f.clone().multiplyScalar(iz).addScaledVector(r, ix);
    if (hv.lengthSq() > 0) hv.normalize().multiplyScalar(hiz);
    P.hareket(dt, hv, P.yerde ? 11 : 2.5);
    // yönelme: nişan/ateşte kameraya, değilse harekete
    const atesYeni = this.zaman - (this.atesSon || -9) < .9;
    P.nisan += ((nisan || atesYeni ? 1 : 0) - P.nisan) * Math.min(1, dt * 14);
    if (nisan || atesYeni || P.yumrukT > 0) P.donTo(this.kamYaw, dt, 18);
    else if (hv.lengthSq() > .1) P.donTo(Math.atan2(hv.x, hv.z), dt, 10);
    P.nisanYon.copy(this.nisanNoktasi()).sub(P.f.K.upperarm_r.getWorldPosition(_v())).normalize();
    // adım sesi
    const sp = Math.hypot(P.v.x, P.v.z);
    if (P.yerde && sp > 1) { this.adimF = (this.adimF || 0) + dt * sp / (sp > 5 ? 2.1 : 1.5); if (this.adimF > .5) { this.adimF -= .5; this.ses.cal("adim" + (Math.random() * 3 | 0), null, sp > 5 ? .32 : .18, 1); } }
    // yakındaki araç ipucu
    let ip = "";
    for (const a of this.araclar) if (!a.patladi && a.p.distanceTo(P.p) < 3.6) { ip = a.surucu === "npc" ? `<kbd>E</kbd> Aracı gasp et` : `<kbd>E</kbd> Araca bin`; break; }
    this.ipucu(ip);
    // para topla
    for (const p of this.paralar) if (!p.alindi && p.m.position.distanceTo(P.p.clone().setY(p.m.position.y)) < 1.1) { p.alindi = true; this.para += p.miktar; this.ses.para(); this.sahne.remove(p.m); p.t = 999; }
  }
  // ---------- ana döngü ----------
  kare() {
    const simdi = performance.now(); let dt = Math.min(.05, (simdi - this.son) / 1000); this.son = simdi;
    if (!this.basladi || this.durdu) { if (!this.basladi) { this.kamYaw += dt * .05; this.kamGuncelle(dt); this.r.render(this.sahne, this.kam); } return; }
    dt *= this.yavas; this.zaman += dt;
    if (this.olumT > 0) { this.olumT -= dt / Math.max(this.yavas, .3); this.yavas += (1 - this.yavas) * Math.min(1, dt * .4); if (this.olumT <= 0) this._olumBitti(); }
    this.oyuncuGuncelle(dt);
    this.ates(dt);
    this.sapma *= Math.exp(-dt * 4);
    // araçlar
    for (const a of this.araclar) {
      const d = a.p.distanceTo(this.odak());
      if (a.park && a.hiz() < .05 && !a.yaniyor && a.can > 0 && d > 6) { if (!a._ilk) { a._ilk = 1; a._gorsel(0); } continue; }
      a.guncelle(dt);
    }
    araclarCarpis(this, dt);
    // insanlar
    const kp = this.kam.position;
    for (const y of this.yayalar) { const d = y.p.distanceTo(kp); if (d < 150) { y.dusun(dt); y.guncelle(dt, d); } }
    for (const k of this.polisler) { const d = k.p.distanceTo(kp); k.dusun(dt); k.guncelle(dt, d); }
    if (!this.oyuncuArac) this.oyuncu.guncelle(dt, 0); else this.oyuncu.g.visible = false;
    if (this.oyuncuArac && this.oyuncu.silahG) this.oyuncu.silahG.visible = false;
    this._aranmaGuncelle(dt); this._polisYonet(dt); this._yonet(dt);
    for (const p of this.paralar) { p.t += dt; p.m.rotation.y += dt * 2.5; p.m.position.y += Math.sin(this.zaman * 3 + p.miktar) * .002; }
    // oyuncu canlanma (yavaş)
    if (this.oyuncu.canli && this.oyuncu.can < 60 && this.zaman - (this.hasarZ || 0) > 6) this.oyuncu.can = Math.min(60, this.oyuncu.can + dt * 2);
    if (this.hasarT > 0) { this.hasarT -= dt; this.hasarZ = this.zaman; }
    this.efekt.guncelle(dt);
    this.kamGuncelle(dt);
    this.hudGuncelle(dt);
    this.r.render(this.sahne, this.kam);
  }
  // ---------- HUD ----------
  hudGuncelle(dt) {
    const P = this.oyuncu;
    // yıldızlar
    const y = $("#yildiz");
    if (this._ar !== this.aranma) { this._ar = this.aranma; y.innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < this.aranma ? "on" : ""}"></i>`).join(""); }
    if (this.yildizSalla > 0) { this.yildizSalla -= dt; y.style.transform = `scale(${1 + this.yildizSalla * .5})`; } else y.style.transform = "";
    // para (sayarak)
    this.paraG += (this.para - this.paraG) * Math.min(1, dt * 6); if (Math.abs(this.para - this.paraG) < 1) this.paraG = this.para;
    $("#para").textContent = "₺" + Math.round(this.paraG).toLocaleString("tr-TR");
    $("#canC").style.width = Math.max(0, P.can) + "%"; $("#zirhC").style.width = Math.max(0, P.zirh || 0) + "%";
    const S = SILAHLAR[this.silah], w = this.silahlar[this.silah];
    $("#silAd").textContent = this.oyuncuArac ? "" : S.ad + (this.sarjorT > 0 ? " · şarjör" : "");
    $("#mer").textContent = this.oyuncuArac || !S.sarjor ? "" : w.m; $("#yed").textContent = this.oyuncuArac || !S.sarjor ? "" : w.y;
    // nişangah
    const n = $("#nis");
    n.classList.toggle("gizli", !!this.oyuncuArac || !P.canli);
    const sp = Math.hypot(P.v.x, P.v.z), ac = this.silah === "yumruk" ? 6 : 6 + (S.sap || 0) * 600 * (this.fare.sag ? .45 : 1) * (1 + Math.min(1.5, sp / 4) + (P.yerde ? 0 : 2.5)) + this.sapma * 700;
    n.style.setProperty("--s", ac.toFixed(1) + "px");
    // hız
    const hzE = $("#hiz");
    if (this.oyuncuArac) { hzE.hidden = false; const kmh = Math.round(this.oyuncuArac.hiz() * 3.6); hzE.querySelector("em").textContent = kmh; hzE.querySelector("i").style.width = Math.min(100, kmh / 2) + "%"; } else hzE.hidden = true;
    $("#hasar").style.opacity = Math.max(0, Math.min(.9, (this.hasarT || 0) * .8 + (P.can < 30 ? (30 - P.can) / 50 * (.7 + .3 * Math.sin(this.zaman * 6)) : 0)));
    this.haritaCiz();
  }
  _haritaHazirla() {
    const c = document.createElement("canvas"), O = 2, W = (SINIR * 2) * O; c.width = c.height = W; const x = c.getContext("2d");
    const m = (v) => (v + SINIR) * O;
    x.fillStyle = "#4a5a3a"; x.fillRect(0, 0, W, W);
    x.fillStyle = "#565a60"; x.fillRect(m(-YARI - YOL / 2), m(-YARI - YOL / 2), (BOYUT + YOL) * O, (BOYUT + YOL) * O);
    for (const b of this.dunya.bloklar) {
      x.fillStyle = b.tip === "park" ? "#5d7a45" : b.tip === "otopark" ? "#6a6d72" : b.tip === "hastane" ? "#c9cfd6" : b.tip === "karakol" ? "#9fb2cc" : b.tip === "cami" ? "#bdb5a3" : "#a8a49a";
      x.fillRect(m(b.x0), m(b.z0), (b.x1 - b.x0) * O, (b.z1 - b.z0) * O);
    }
    x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 1; x.setLineDash([6, 6]);
    for (let i = 0; i <= N; i++) { x.beginPath(); x.moveTo(m(yolX(i)), m(-YARI)); x.lineTo(m(yolX(i)), m(YARI)); x.stroke(); x.beginPath(); x.moveTo(m(-YARI), m(yolX(i))); x.lineTo(m(YARI), m(yolX(i))); x.stroke(); }
    this.harita = c; this.haritaO = O;
  }
  haritaCiz() {
    const k = $("#harita"), x = k.getContext("2d"), W = k.width, O = this.haritaO, olc = 1.5;
    const m = this.odak(), yaw = this.kamYaw;
    x.save(); x.fillStyle = "#1d2229"; x.fillRect(0, 0, W, W);
    x.beginPath(); x.roundRect?.(0, 0, W, W, 22); x.clip();
    { // dünya → ekran: kameranın baktığı yön yukarı
      const c = Math.cos(yaw), s = Math.sin(yaw), M00 = -c * olc, M01 = s * olc, M10 = -s * olc, M11 = -c * olc, cx = W / 2, cy = W / 2 + 40;
      const ox = -SINIR - m.x, oz = -SINIR - m.z;
      x.setTransform(M00 / O, M10 / O, M01 / O, M11 / O, cx + M00 * ox + M01 * oz, cy + M10 * ox + M11 * oz);
      x.drawImage(this.harita, 0, 0);
      x.setTransform(1, 0, 0, 1, 0, 0);
    }
    x.restore();
    const ekr = (wx, wz) => {
      // dünya → harita: kamera yönü yukarı
      const dx = wx - m.x, dz = wz - m.z, f = [Math.sin(yaw), Math.cos(yaw)], r = [-Math.cos(yaw), Math.sin(yaw)];
      const ileri = dx * f[0] + dz * f[1], sag = dx * r[0] + dz * r[1];
      return [W / 2 + sag * olc, W / 2 + 40 - ileri * olc];
    };
    // arama alanı
    if (this.aranma > 0 && this.sonGoru && this.gorulduT > 2) { const [px, py] = ekr(this.sonGoru.x, this.sonGoru.z); x.fillStyle = `rgba(${Math.sin(this.zaman * 6) > 0 ? "255,40,40" : "40,90,255"},.18)`; x.beginPath(); x.arc(px, py, (30 + this.aranma * 10) * olc, 0, 7); x.fill(); }
    // özel yerler
    for (const [ad, h, r] of [["hastane", "H", "#e53935"], ["karakol", "P", "#1e63d6"]]) { const o = this.dunya.ozel[ad]; if (!o) continue; let [px, py] = ekr(o.x, o.z); px = Math.max(14, Math.min(W - 14, px)); py = Math.max(14, Math.min(W - 14, py)); x.fillStyle = r; x.beginPath(); x.arc(px, py, 11, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = "800 15px BarlowC"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(h, px, py + 1); }
    // polis
    const yan = Math.sin(this.zaman * 10) > 0;
    for (const a of this.araclar) if (a.tip === "polis" && !a.park && !a.patladi) { const [px, py] = ekr(a.p.x, a.p.z); if (px < -10 || py < -10 || px > W + 10 || py > W + 10) continue; x.fillStyle = yan ? "#ff3030" : "#3a6bff"; x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill(); }
    for (const p of this.polisler) if (p.canli) { const [px, py] = ekr(p.p.x, p.p.z); x.fillStyle = yan ? "#ff7070" : "#7090ff"; x.fillRect(px - 3, py - 3, 6, 6); }
    for (const p of this.paralar) if (!p.alindi) { const [px, py] = ekr(p.m.position.x, p.m.position.z); x.fillStyle = "#6ee07a"; x.fillRect(px - 2.5, py - 2.5, 5, 5); }
    // oyuncu oku
    const yonO = this.oyuncuArac ? this.oyuncuArac.h : this.oyuncu.yon;
    x.save(); x.translate(W / 2, W / 2 + 40); x.rotate(-(yonO - yaw));
    x.fillStyle = "#fff"; x.strokeStyle = "#000"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -11); x.lineTo(8, 9); x.lineTo(0, 4); x.lineTo(-8, 9); x.closePath(); x.fill(); x.stroke(); x.restore();
    // kenar
    x.strokeStyle = this.aranma > 0 ? (yan ? "#ff3030" : "#3a6bff") : "rgba(255,255,255,.12)"; x.lineWidth = this.aranma > 0 ? 6 : 3; x.beginPath(); x.roundRect?.(2, 2, W - 4, W - 4, 20); x.stroke();
  }
}

const oyun = new Oyun();
window.SEHIR = oyun;
oyun.kur().catch((e) => { console.error(e); $("#yukle p").textContent = "Açılamadı: " + e.message; });

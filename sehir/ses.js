// Serbest Şehir — ses: oyunun mp3'leri (silah, isabet, adım, cam, patlama) + WebAudio sentezi
// (motor, lastik sürtmesi, siren, korna, çarpışma, şehir uğultusu). Konumlu: uzaklık zayıflaması + stereo.
export class Ses {
  constructor() {
    this.c = null; this.tam = {}; this.yuk = {}; this.dinleyici = { x: 0, y: 0, z: 0, yaw: 0 };
    this.anaSes = .8;
  }
  baslat() {
    if (this.c) { if (this.c.state === "suspended") this.c.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; this.c = new C();
    this.ana = this.c.createGain(); this.ana.gain.value = this.anaSes;
    this.komp = this.c.createDynamicsCompressor(); this.komp.threshold.value = -14; this.komp.ratio.value = 4;
    this.ana.connect(this.komp); this.komp.connect(this.c.destination);
    const n = this.c.sampleRate * 2, b = this.c.createBuffer(1, n, this.c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.gurultu = b;
    this._ugultu();
  }
  sesSeviye(v) { this.anaSes = v; if (this.ana) this.ana.gain.value = v; }
  async yukle(adlar) {
    await Promise.all(adlar.map(async (a) => {
      try { const r = await fetch(`ses/${a}.mp3`); this.yuk[a] = await r.arrayBuffer(); } catch {}
    }));
  }
  async _coz(a) {
    if (this.tam[a] || !this.yuk[a] || !this.c) return this.tam[a];
    const ab = this.yuk[a]; this.yuk[a] = null;
    try { this.tam[a] = await this.c.decodeAudioData(ab); } catch {}
    return this.tam[a];
  }
  async hazirla() { if (!this.c) return; await Promise.all(Object.keys(this.yuk).map((a) => this._coz(a))); }
  // konum → [kazanç, pan]
  _konum(p, ref = 6) {
    if (!p) return [1, 0];
    const L = this.dinleyici, dx = p.x - L.x, dz = p.z - L.z, dy = (p.y ?? L.y) - L.y, d = Math.hypot(dx, dy, dz);
    const k = ref / Math.max(ref, d);
    const sag = dx * Math.cos(L.yaw) - dz * Math.sin(L.yaw); // dinleyicinin sağı: (cos, -sin)
    return [k, Math.max(-1, Math.min(1, -sag / Math.max(4, d) * 1.1))];
  }
  cal(ad, p, ses = 1, hiz = 1, ref = 6, cikis = null) {
    const b = this.tam[ad]; if (!b || !this.c) { if (this.yuk[ad]) this._coz(ad); return; }
    const [k, pan] = this._konum(p, ref); if (k * ses < .01) return;
    const s = this.c.createBufferSource(), g = this.c.createGain(), pn = this.c.createStereoPanner();
    s.buffer = b; s.playbackRate.value = hiz * (.96 + Math.random() * .08); g.gain.value = ses * k; pn.pan.value = pan;
    // uzaktaki ses boğuklaşır
    if (p && k < .5) { const f = this.c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900 + 9000 * k * 2; s.connect(f); f.connect(g); } else s.connect(g);
    g.connect(pn); pn.connect(cikis || this.ana); s.start();
    return s;
  }
  // ---------- sentez ----------
  _ugultu() {
    const c = this.c, s = c.createBufferSource(); s.buffer = this.gurultu; s.loop = true;
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 380;
    const g = c.createGain(); g.gain.value = .05;
    s.connect(f); f.connect(g); g.connect(this.ana); s.start();
    this.ugultuG = g;
  }
  carpisma(p, guc) {
    if (!this.c) return; const c = this.c, z = c.currentTime, [k, pan] = this._konum(p, 10);
    const v = Math.min(1, guc) * k; if (v < .02) return;
    const pn = c.createStereoPanner(); pn.pan.value = pan; pn.connect(this.ana);
    const s = c.createBufferSource(); s.buffer = this.gurultu; const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1400 + guc * 1800;
    const g = c.createGain(); g.gain.setValueAtTime(v * 1.1, z); g.gain.exponentialRampToValueAtTime(.001, z + .35 + guc * .3);
    s.connect(f); f.connect(g); g.connect(pn); s.start(z, Math.random()); s.stop(z + 1);
    const o = c.createOscillator(), og = c.createGain(); o.frequency.setValueAtTime(90, z); o.frequency.exponentialRampToValueAtTime(35, z + .25);
    og.gain.setValueAtTime(v * .9, z); og.gain.exponentialRampToValueAtTime(.001, z + .3); o.connect(og); og.connect(pn); o.start(z); o.stop(z + .35);
    if (guc > .5) this.cal("cam", p, .5 * guc, .9);
  }
  gurle(p, guc = 1) { // patlama gürlemesi
    if (!this.c) return; const c = this.c, z = c.currentTime, [k] = this._konum(p, 30);
    const s = c.createBufferSource(); s.buffer = this.gurultu; const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(600, z); f.frequency.exponentialRampToValueAtTime(80, z + 2);
    const g = c.createGain(); g.gain.setValueAtTime(1.4 * k * guc, z); g.gain.exponentialRampToValueAtTime(.001, z + 2.6);
    s.connect(f); f.connect(g); g.connect(this.ana); s.start(z); s.stop(z + 2.7);
    const o = c.createOscillator(), og = c.createGain(); o.frequency.setValueAtTime(60, z); o.frequency.exponentialRampToValueAtTime(22, z + 1);
    og.gain.setValueAtTime(1.2 * k * guc, z); og.gain.exponentialRampToValueAtTime(.001, z + 1.2); o.connect(og); og.connect(this.ana); o.start(z); o.stop(z + 1.3);
  }
  // sürekli sesler (motor, siren, lastik): nesne döner, .ayar(...) ile güncellenir
  motor() {
    const c = this.c; if (!c) return null;
    const o1 = c.createOscillator(), o2 = c.createOscillator(), o3 = c.createOscillator(); o1.type = "sawtooth"; o2.type = "square"; o3.type = "sine";
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 3;
    const g = c.createGain(); g.gain.value = 0; const g2 = c.createGain(); g2.gain.value = .35; const g3 = c.createGain(); g3.gain.value = .8;
    const pn = c.createStereoPanner();
    o1.connect(f); o2.connect(g2); g2.connect(f); o3.connect(g3); g3.connect(g); f.connect(g); g.connect(pn); pn.connect(this.ana);
    o1.start(); o2.start(); o3.start();
    // lastik sürtmesi
    const ls = c.createBufferSource(); ls.buffer = this.gurultu; ls.loop = true; const lf = c.createBiquadFilter(); lf.type = "bandpass"; lf.frequency.value = 1500; lf.Q.value = 6;
    const lg = c.createGain(); lg.gain.value = 0; ls.connect(lf); lf.connect(lg); lg.connect(pn); ls.start();
    const o = {
      ayar: (rpm, yuk, kayma, p, ses = 1) => {
        const z = c.currentTime, [k, pan] = this._konum(p, 8);
        const hz = 28 + rpm * 120;
        o1.frequency.setTargetAtTime(hz, z, .05); o2.frequency.setTargetAtTime(hz * .5, z, .05); o3.frequency.setTargetAtTime(hz * .25, z, .05);
        f.frequency.setTargetAtTime(300 + rpm * 1400 + yuk * 900, z, .05);
        g.gain.setTargetAtTime((.05 + yuk * .07 + rpm * .05) * k * ses, z, .05);
        lg.gain.setTargetAtTime(Math.min(.35, kayma * .06) * k * ses, z, .04); lf.frequency.setTargetAtTime(1100 + Math.min(kayma, 12) * 60, z, .1);
        pn.pan.setTargetAtTime(pan, z, .05);
      },
      kapat: () => { try { g.gain.value = 0; lg.gain.value = 0; o1.stop(); o2.stop(); o3.stop(); ls.stop(); } catch {} },
    };
    return o;
  }
  siren() {
    const c = this.c; if (!c) return null;
    const o = c.createOscillator(); o.type = "square"; const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2200;
    const g = c.createGain(); g.gain.value = 0; const pn = c.createStereoPanner();
    o.connect(f); f.connect(g); g.connect(pn); pn.connect(this.ana); o.start();
    let t0 = Math.random() * 4;
    return {
      ayar: (p, acik, dt) => {
        t0 += dt; const z = c.currentTime, [k, pan] = this._konum(p, 14);
        // iki tonlu "yelp" + "wail" karışımı
        const fr = (t0 % 4) < 2 ? 650 + 450 * Math.abs(Math.sin(t0 * Math.PI * .5)) : (Math.floor(t0 * 2.6) % 2 ? 980 : 760);
        o.frequency.setTargetAtTime(fr, z, .02); g.gain.setTargetAtTime(acik ? .09 * k : 0, z, .05); pn.pan.setTargetAtTime(pan, z, .05);
      },
      kapat: () => { try { o.stop(); } catch {} },
    };
  }
  korna(p) {
    if (!this.c) return; const c = this.c, z = c.currentTime, [k, pan] = this._konum(p, 12);
    const pn = c.createStereoPanner(); pn.pan.value = pan; pn.connect(this.ana);
    for (const hz of [415, 523]) { const o = c.createOscillator(); o.type = "square"; const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1800; const g = c.createGain(); g.gain.setValueAtTime(0, z); g.gain.linearRampToValueAtTime(.06 * k, z + .02); g.gain.setValueAtTime(.06 * k, z + .32); g.gain.linearRampToValueAtTime(0, z + .4); o.frequency.value = hz; o.connect(f); f.connect(g); g.connect(pn); o.start(z); o.stop(z + .42); }
  }
  para() {
    if (!this.c) return; const c = this.c, z = c.currentTime;
    [1320, 1760].forEach((hz, i) => { const o = c.createOscillator(); o.type = "triangle"; const g = c.createGain(); g.gain.setValueAtTime(0, z + i * .07); g.gain.linearRampToValueAtTime(.12, z + i * .07 + .01); g.gain.exponentialRampToValueAtTime(.001, z + i * .07 + .25); o.frequency.value = hz; o.connect(g); g.connect(this.ana); o.start(z + i * .07); o.stop(z + i * .07 + .3); });
  }
  dinle(x, y, z, yaw) { const L = this.dinleyici; L.x = x; L.y = y; L.z = z; L.yaw = yaw; }
  bogukluk(k) { // ölüm/yavaş çekim: ana sese alçak geçiren
    if (!this.c) return;
    if (!this.lp) { this.lp = this.c.createBiquadFilter(); this.lp.type = "lowpass"; this.lp.frequency.value = 22000; this.ana.disconnect(); this.ana.connect(this.lp); this.lp.connect(this.komp); }
    this.lp.frequency.setTargetAtTime(22000 * (1 - k) + 500 * k, this.c.currentTime, .2);
  }
}

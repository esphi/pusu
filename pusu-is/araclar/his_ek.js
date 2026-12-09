/* PUSU — Silah ve bomba hissiyatı (2026-12-09). his_yama.py bunu oyun.js'in başına koyar.
   PUSU_HIS.kam(dt)  → kameraya eklenen travma sarsıntısı {p,a,r} (yalnız görüntü; atış yönünü etkilemez)
   PUSU_HIS.ates(tur, guc)  → atışta travma + alçak frekans "gövde" darbesi + kısa çatlama (WebAudio sentez)
   PUSU_HIS.patla(uzaklik, tur) → bomba: travma, gecikmeli gürleme (ses hızı), yakındaysa kulak çınlaması + boğuk duyma */
var PUSU_HIS = (() => {
  let tr = 0, t = 0;
  const H = { ses: null };
  const ctx = () => { const r = H.ses; return r && r.c && r.gr ? r : null; };
  let gur = null;
  const gurultu = (c) => {
    if (gur && gur.sampleRate === c.sampleRate) return gur;
    const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (gur = b);
  };
  // pürüzsüz gürültü (sinüs toplamı) → titreme değil, sarsıntı
  const g = (k) => Math.sin(t * 31 + k) * .5 + Math.sin(t * 47.3 + k * 2.1) * .3 + Math.sin(t * 73.7 + k * 3.7) * .2;
  Object.defineProperty(H, "tr", { get: () => tr });
  H.ekle = (x) => { tr = Math.min(1, tr + x); };
  H.kam = (dt) => {
    t += dt; tr = Math.max(0, tr - dt * 1.5);
    const s = tr * tr;
    return { p: s * .045 * g(1.3), a: s * .038 * g(7.9), r: s * .06 * g(4.4) };
  };
  // atış darbesi: tür → [travma, bas gücü, bas Hz, çatlama gücü]
  const TUR = { tabanca: [.13, .5, 95, .22], smg: [.09, .38, 105, .16], tufek: [.17, .62, 82, .24], keskin: [.42, 1, 62, .34], pompali: [.36, .95, 68, .3] };
  H.ates = (tur, guc = 1) => {
    const o = TUR[tur] || TUR.tufek;
    if (tr < .45) tr = Math.min(.45, tr + o[0] * guc);
    const r = ctx(); if (!r) return;
    const c = r.c, z = c.currentTime, cik = r.gr.silah || r.gr.ef;
    try {
      // gövde: hızla düşen sinüs (göğse vuran his)
      const os = c.createOscillator(), og = c.createGain();
      os.type = "sine"; os.frequency.setValueAtTime(o[2] * 1.9, z); os.frequency.exponentialRampToValueAtTime(o[2] * .55, z + .11);
      og.gain.setValueAtTime(0, z); og.gain.linearRampToValueAtTime(o[1] * .55 * guc, z + .004); og.gain.exponentialRampToValueAtTime(.001, z + .16 + o[1] * .1);
      os.connect(og); og.connect(cik); os.start(z); os.stop(z + .32);
      // çatlama: bant geçiren kısa gürültü
      const ns = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
      ns.buffer = gurultu(c); bp.type = "bandpass"; bp.frequency.value = 2400 + Math.random() * 900; bp.Q.value = .8;
      ng.gain.setValueAtTime(o[3] * guc, z); ng.gain.exponentialRampToValueAtTime(.001, z + .05);
      ns.connect(bp); bp.connect(ng); ng.connect(cik); ns.start(z, Math.random() * 1.5); ns.stop(z + .07);
    } catch {}
  };
  // kulak çınlaması + boğuk duyma (ana ses → alçak geçiren → kompresör)
  let lp = null, cin = null;
  H.sagir = (k, sure = 2.6) => {
    const r = ctx(); if (!r || !r.ana || !r.komp || k <= 0) return;
    const c = r.c, z = c.currentTime;
    try {
      if (!lp) { lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 22000; lp.Q.value = .5; r.ana.disconnect(); r.ana.connect(lp); lp.connect(r.komp); }
      const f = lp.frequency; f.cancelScheduledValues(z); f.setValueAtTime(Math.max(380, 2600 * (1 - k)), z);
      f.setTargetAtTime(22000, z + sure * .35, sure * .35);
      if (cin) try { cin.stop(); } catch {}
      const os = c.createOscillator(), og = c.createGain();
      os.type = "sine"; os.frequency.value = 3600 + Math.random() * 600;
      og.gain.setValueAtTime(0, z); og.gain.linearRampToValueAtTime(.06 * k, z + .05); og.gain.setTargetAtTime(0, z + sure * .3, sure * .3);
      os.connect(og); og.connect(r.komp); os.start(z); os.stop(z + sure * 2.2); cin = os;
    } catch {}
  };
  // patlama gürlemesi: ses hızıyla gecikir, uzaklıkla kısılır ve boğuklaşır
  H.gurle = (d, guc = 1) => {
    const r = ctx(); if (!r) return;
    const c = r.c, z = c.currentTime + Math.min(.25, d / 343), k = guc / (1 + d / 14), cik = r.gr.ef;
    try {
      const ns = c.createBufferSource(), lpf = c.createBiquadFilter(), ng = c.createGain();
      ns.buffer = gurultu(c); lpf.type = "lowpass"; lpf.frequency.setValueAtTime(900 / (1 + d / 25), z); lpf.frequency.exponentialRampToValueAtTime(70, z + 1.6);
      ng.gain.setValueAtTime(0, z); ng.gain.linearRampToValueAtTime(1.1 * k, z + .012); ng.gain.exponentialRampToValueAtTime(.001, z + 1.9);
      ns.connect(lpf); lpf.connect(ng); ng.connect(cik); ns.start(z, Math.random()); ns.stop(z + 2);
      const os = c.createOscillator(), og = c.createGain();
      os.type = "sine"; os.frequency.setValueAtTime(72, z); os.frequency.exponentialRampToValueAtTime(28, z + .7);
      og.gain.setValueAtTime(0, z); og.gain.linearRampToValueAtTime(.9 * k, z + .01); og.gain.exponentialRampToValueAtTime(.001, z + .9);
      os.connect(og); og.connect(cik); os.start(z); os.stop(z + 1);
    } catch {}
  };
  H.patla = (d, tur) => {
    if (tur === "el") {
      H.ekle(Math.max(0, 1.05 - d / 16));
      H.gurle(d, 1);
      if (d < 7) H.sagir(1 - d / 7, 2.2 + (1 - d / 7) * 1.6);
    } else if (tur === "flas") {
      H.ekle(Math.max(0, .35 - d / 30));
    } else {
      H.ekle(Math.max(0, .6 - d / 14)); H.gurle(d, .6);
    }
  };
  window.PUSU_HIS = H;
  return H;
})();

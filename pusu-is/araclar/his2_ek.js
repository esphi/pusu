/* PUSU — Hissiyat 2 (2026-12-09): malzemeye göre isabet, sisi delen mermi. his2_yama.py oyun.js'e (PUSU_HIS'ten sonra) koyar.
   PUSU_HIS.carp(ft, pos, normal) → malzemeye göre ek parçacık + sentez ses (metal çınlama, tahta tok, cam şıngırtı, kum puf, taş çatlama)
   PUSU_HIS.mermi(a, b)          → a→b mermisi bir sis küresinden geçiyorsa o sise tünel açar (shader dA/dB dizileri)
   PUSU_HIS.sisGuncelle()        → her karede tünelleri kapatır (kam() içinden çağrılır) */
(() => {
  const H = window.PUSU_HIS;
  if (!H) return;
  const MAT = [[/cam/, "cam"], [/metal|celik|oluk|ray|yesilm|maviM|sac|demir|varil|konteyner|boru|levha|hangar/, "metal"],
    [/tahta|kalas|ahsap|kapi|sandik/, "tahta"], [/kum|toprak|cakil/, "kum"]];
  const sinif = (m) => { m = m || ""; for (const [r, ad] of MAT) if (r.test(m)) return ad; return "tas"; };
  let gur = null;
  const gurultu = (c) => {
    if (gur && gur.sampleRate === c.sampleRate) return gur;
    const n = c.sampleRate, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (gur = b);
  };
  // konumlu çıkış (rt.cal ile aynı uzaklık modeli)
  const cikis = (r, p, ref = 3) => {
    const c = r.c, pn = c.createPanner();
    pn.panningModel = "equalpower"; pn.distanceModel = "inverse"; pn.refDistance = ref; pn.rolloffFactor = 1.15;
    if (pn.positionX) { pn.positionX.value = p.x; pn.positionY.value = p.y; pn.positionZ.value = p.z; } else pn.setPosition(p.x, p.y, p.z);
    pn.connect(r.gr.ef); return pn;
  };
  const ton = (c, hedef, z, f0, f1, g, sure, tip = "sine") => {
    const o = c.createOscillator(), gg = c.createGain();
    o.type = tip; o.frequency.setValueAtTime(f0, z); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, z + sure);
    gg.gain.setValueAtTime(g, z); gg.gain.exponentialRampToValueAtTime(.0008, z + sure);
    o.connect(gg); gg.connect(hedef); o.start(z); o.stop(z + sure + .02);
  };
  const vuz = (c, hedef, z, tip, f, q, g, sure) => {
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), gg = c.createGain();
    s.buffer = gurultu(c); fl.type = tip; fl.frequency.value = f; fl.Q.value = q;
    gg.gain.setValueAtTime(g, z); gg.gain.exponentialRampToValueAtTime(.0008, z + sure);
    s.connect(fl); fl.connect(gg); gg.connect(hedef); s.start(z, Math.random() * .8); s.stop(z + sure + .02);
  };
  const ra = (a, b) => a + Math.random() * (b - a), pm = (a) => (Math.random() - .5) * 2 * a;
  const parca = (ft, p, n, ad) => {
    const KT = ft.KT; if (!KT?.damla) return;
    const P = { // [adet, renk, boy, hız]
      tahta: [9, [.62, .47, .3], .05, 5.5], cam: [12, [.86, .93, .97], .03, 6.5], tas: [6, [.55, .53, .5], .022, 6], kum: [3, [.6, .5, .38], .02, 3], metal: [0]
    }[ad];
    for (let i = 0; i < P[0]; i++) {
      const v = ra(P[3] * .5, P[3]), sk = ra(.7, 1.3);
      KT.damla.ekle({ x: p.x, y: p.y, z: p.z, vx: n.x * v + pm(2.2), vy: n.y * v + pm(1.8) + 1, vz: n.z * v + pm(2.2), sr: 3, yc: 9.5,
        s0: P[2] * sk, s1: P[2] * .35 * sk, o: ra(.45, .8), r: P[1][0], g: P[1][1], b: P[1][2], a: .95, boy: P[2] * (ad === "tahta" ? 2.2 : 1.1) });
    }
    if (ad === "kum" && KT.toz) for (let i = 0; i < 2; i++)
      KT.toz.ekle({ x: p.x + n.x * .04, y: p.y + n.y * .04, z: p.z + n.z * .04, vx: n.x * ra(1.5, 3) + pm(.4), vy: n.y * ra(1.5, 3) + ra(.6, 1.4), vz: n.z * ra(1.5, 3) + pm(.4),
        sr: 5, yc: .3, s0: .2, s1: ra(1, 1.5), us: 3, o: ra(.9, 1.4), r: .62, g: .52, b: .4, a: .5, d: Math.random() * 6.28, dh: pm(.6), k0: 12, k1: 24, son: .9 });
  };
  H.carp = (ft, p, n) => {
    let m = ""; try { m = ft.malzeme(p); } catch {}
    const ad = sinif(m);
    try { parca(ft, p, n, ad); } catch {}
    const r = H.ses; if (!r?.c || !r.gr) return;
    const k = ft.sh?.k?.position; if (k && Math.hypot(p.x - k.x, p.y - k.y, p.z - k.z) > 32) return;
    const c = r.c, z = c.currentTime;
    try {
      const o = cikis(r, p);
      if (ad === "metal") { ton(c, o, z, ra(2400, 3600), ra(2300, 3400), .11, ra(.25, .4)); ton(c, o, z, ra(4800, 6200), ra(4700, 6000), .05, .18); vuz(c, o, z, "highpass", 3000, .7, .12, .03); }
      else if (ad === "tahta") { vuz(c, o, z, "bandpass", ra(450, 650), 1.4, .55, .09); ton(c, o, z, 230, 120, .32, .08); }
      else if (ad === "cam") { vuz(c, o, z, "highpass", 4500, .7, .3, .06); for (let i = 0; i < 4; i++) ton(c, o, z + i * ra(.02, .05), ra(3000, 7000), ra(3000, 7000), .045, ra(.08, .2)); }
      else if (ad === "kum") { vuz(c, o, z, "lowpass", 700, .7, .5, .13); }
      else { vuz(c, o, z, "highpass", 1600, .8, .32, .045); vuz(c, o, z, "bandpass", 900, 1, .22, .07); }
    } catch {}
  };
  // ── sisi delen mermi ──
  const N = 8;
  H.sisler = null;
  H.sisMat = (m, T) => { const u = m.uniforms, V = (T || window.PUSU?.THREE)?.Vector4; if (!V || u.dA) return; u.dA = { value: Array.from({ length: N }, () => new V()) }; u.dB = { value: Array.from({ length: N }, () => new V()) }; m.userData.dT = new Array(N).fill(-9); m.userData.dI = 0; };
  H.mermi = (a, b) => {
    const L = H.sisler; if (!L?.length || !a || !b) return;
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, len = Math.hypot(dx, dy, dz); if (len < .1) return;
    const ux = dx / len, uy = dy / len, uz = dz / len, now = performance.now() / 1e3;
    for (const s of L) {
      const mt = s.m?.material; if (!mt?.uniforms?.dA) continue;
      const c = s.m.position, R = Math.max(.2, (s.r || 0) * .98);
      const ox = a.x - c.x, oy = a.y - c.y, oz = a.z - c.z, bb = ox * ux + oy * uy + oz * uz, cc = ox * ox + oy * oy + oz * oz - R * R, D = bb * bb - cc;
      if (D <= 0) continue;
      const q = Math.sqrt(D); let t0 = Math.max(0, -bb - q), t1 = Math.min(len, -bb + q);
      if (t1 <= t0) continue;
      const i = mt.userData.dI = (mt.userData.dI + 1) % N;
      mt.uniforms.dA.value[i].set(a.x + ux * t0, a.y + uy * t0, a.z + uz * t0, 1);
      mt.uniforms.dB.value[i].set(ux, uy, uz, t1 - t0);
      mt.userData.dT[i] = now;
    }
  };
  H.sisGuncelle = () => {
    const L = H.sisler; if (!L?.length) return;
    const now = performance.now() / 1e3;
    for (const s of L) {
      const mt = s.m?.material; if (!mt?.uniforms?.dA) continue;
      for (let i = 0; i < N; i++) {
        const y = now - mt.userData.dT[i], v = mt.uniforms.dA.value[i];
        v.w = y < .3 ? 1 : y > 2 ? 0 : 1 - (y - .3) / 1.7;
      }
    }
  };
  const kam = H.kam;
  H.kam = (dt) => { try { H.sisGuncelle(); } catch {} return kam(dt); };
})();

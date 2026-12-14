"""Kasa / yükseltici / birleştirme şansları zorlaştırıldı (2026-12-11, Ömer: "40 dk'da 2-3 sarı skin, 2 bıçak çıktı;
bıçak ve çok nadir skin gerçekten çok zor, çok şanslı bir şey olsun; yükselticide şanslar çok zor olsun").
- Her kasa oran tablosu (oran:{...}) ve varsayılan tablo: efsane x0.3, destan x0.1, ozel (bıçak/eldiven) x0.12.
  Ağırlıklı seçim olduğu için kalan pay alt nadirliklere orantılı geçer. Kasa sayfasındaki yüzdeler aynı tablodan hesaplanır.
  Örnek: destan 8 → ~%0.8, Usta Kasası bıçak 18 → ~%2.2, Kâğıt'ın bıçak 0.8 → ~%0.1.
- Yükseltici (g3): değer oranı x0.55, tavan %50; hedef bıçak/destan/özel ise ayrıca x0.45.
  (eski: x0.93, tavan %88 → 2 kat değerli hedef %46 idi; yeni %27.5, bıçak hedefi %12.4)
- Birleştir: 5 yerine 10 aynı nadirlikte öğe.
Yamala zincirinin SONUNDA çalışmalı (efsun/kagit/mod yamaları kendi oran tablolarını ekliyor). İşaret /*PUSU_SANS*/.
Kullanım: python araclar/sans_yama.py
"""
import re
from yama_esle import degistir
from pathlib import Path
KOK = Path(__file__).resolve().parent.parent.parent
oy = KOK / "oyun.js"
s = oy.read_text(encoding="utf-8")
if "/*PUSU_SANS*/" in s:
    raise SystemExit("sans_yama: zaten uygulanmış, atlandı")
CARP = {"efsane": 0.3, "destan": 0.1, "ozel": 0.12}

def olcekle(m):
    ic = []
    for parca in m.group(2).split(","):
        k, v = parca.split(":")
        v = float(v) * CARP.get(k, 1)
        ic.append(f"{k}:{round(v, 3):g}")
    return m.group(1) + "{" + ",".join(ic) + "}"

oran_re = r'(\boran:|\b[\w$]+=(?=\{seckin:[\d.]+,usta:[\d.]+,efsane:[\d.]+,destan:[\d.]+,ozel:[\d.]+\}))\{((?:(?:sade|seckin|usta|efsane|destan|ozel):[\d.]+,?)+)\}'
s, n_oran = re.subn(oran_re, olcekle, s)
if n_oran < 5:
    raise SystemExit(f"sans_yama HATA: oran tablosu az bulundu ({n_oran})")

eski_g3 = "Math.max(0,Math.min(.88,a/ua(e)*.93))"
s = degistir(s, eski_g3, 'Math.max(0,Math.min(.5,a/ua(e)*.55*(e.t==="b"||e.n==="destan"||e.n==="ozel"?.45:1)))/*PUSU_SANS*/', {"a","ua","e"})

degis = [
    ("[0,1,2,3,4].map(W=>{let re=c.L.", "[0,1,2,3,4,5,6,7,8,9].map(W=>{let re=c.L."),
    ('Ce.length===5?"":"disabled"', 'Ce.length===10?"":"disabled"'),
    ("Ce.length<5?[...Ce,re]:Ce", "Ce.length<10?[...Ce,re]:Ce"),
    ("ni.find(V=>W[V]?.length>=5)", "ni.find(V=>W[V]?.length>=10)"),
    ("[...Ce,...W[re]||[]].slice(0,5)", "[...Ce,...W[re]||[]].slice(0,10)"),
    ("e.length!==5||new Set(e.map(", "e.length!==10||new Set(e.map("),
    ("Ayn\\u0131 nadirlikten 5 \\xF6\\u011Fe ver", "Ayn\\u0131 nadirlikten 10 \\xF6\\u011Fe ver"),
    ("Ayn\\u0131 nadirlikten 5 \\xF6\\u011Fen yok", "Ayn\\u0131 nadirlikten 10 \\xF6\\u011Fen yok"),
]
for a, b in degis:
    s = degistir(s, a, b, {"W","re","c","Ce","e","ni","V"})
oy.write_text(s, encoding="utf-8", newline="\n")
print(f"sans_yama: {n_oran} oran tablosu ölçeklendi, yükseltici ve birleştirme (10'lu) zorlaştırıldı")

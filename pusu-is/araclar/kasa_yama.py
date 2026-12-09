"""Kasa sayfası çökmesi (2026-12-09): esphi 62d153c derlemesinde Atölye Kasası kasa listesinde (YN) var ama kasa görünüm
tablosunda (Np = {kasa:[şekil, renk]}) yok → kasa sayfası `Np[ne][1]` okurken "reading '1'" ile çöküyor.
Tabloya atolye girişi eklenir; kaynakta eklenmişse atlanır. İşaret /*PUSU_KS*/.
Kullanım: python araclar/kasa_yama.py
"""
import re
from pathlib import Path
KOK = Path(__file__).resolve().parent.parent.parent
oy = KOK / "oyun.js"
s = oy.read_text(encoding="utf-8")
m = re.search(r'([\w$]+)=\{garaj:\["sandik","#[0-9a-f]{6}"\]', s)
if not m:
    raise SystemExit("kasa_yama HATA: kasa görünüm tablosu bulunamadı")
bas = m.start()
son = s.index("}", s.index("plak:", bas))
if "atolye:" in s[bas:son] or "/*PUSU_KS*/" in s:
    print("kasa_yama: atolye zaten tabloda, atlandı")
else:
    s = s[:son] + ',atolye:["sandik","#e0763a"]/*PUSU_KS*/' + s[son:]
    oy.write_text(s, encoding="utf-8", newline="\n")
    print("kasa_yama: Atölye Kasası görünüm tablosuna eklendi")

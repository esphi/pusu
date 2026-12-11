"""Otomatik silah veren modlarda satın alma menüsü açılmasın (2026-12-11, Ömer).
Sunucu bu modlarda alışverişi zaten reddediyor (mod_sunucu alisYok) ama istemcinin menü koşulu (jw) bilmiyordu:
tur başında menü kendiliğinden açılıyor, B ile de açılıyordu. jw'ye PUSU_MOD.alisYok() eklenir (mod_istemci.js).
mod_yama'dan SONRA çalışmalı. İşaret /*PUSU_ALIS*/. Kullanım: python araclar/alis_yama.py
"""
import re
from pathlib import Path
oy = Path(__file__).resolve().parent.parent.parent / "oyun.js"
s = oy.read_text(encoding="utf-8")
if "/*PUSU_ALIS*/" in s:
    raise SystemExit("alis_yama: zaten uygulanmış, atlandı")
if "alisYok()" not in s:
    raise SystemExit("alis_yama HATA: PUSU_MOD.alisYok yok (mod_yama yeni mod_istemci.js ile çalışmalı)")
m = re.search(r'([\w$]+)=\(\)=>A\.mod!=="bicak"&&A\.mod!=="yaris"&&', s)
if not m:
    raise SystemExit("alis_yama HATA: satın alma koşulu (jw) bulunamadı")
s = s[:m.end()] + "!PUSU_MOD.alisYok()/*PUSU_ALIS*/&&" + s[m.end():]
oy.write_text(s, encoding="utf-8", newline="\n")
print("alis_yama: satın alma menüsü otomatik silah veren modlarda kapalı")

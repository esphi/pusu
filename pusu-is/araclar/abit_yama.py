"""Kaplan / Gökbörü bitirişi çökmesi (2026-12-11): esphi Atölye bitirişlerini kaynağa taşıdı, PUSU_ABIT modülü artık
eklenmiyor; ama resim panosu önbelleği hâlâ `PUSU_ABIT.dok||={}` diyor → "PUSU_ABIT is not defined" (b_kaplan, b_gokboru).
Önbellek globalThis.__pusuDok'a taşınır. Kaynakta düzelmişse atlanır. İşaret /*PUSU_ABIT_DOK*/.
Kullanım: python araclar/abit_yama.py
"""
import re
from pathlib import Path
oy = Path(__file__).resolve().parent.parent.parent / "oyun.js"
s = oy.read_text(encoding="utf-8")
if "/*PUSU_ABIT_DOK*/" in s:
    raise SystemExit("abit_yama: zaten uygulanmış, atlandı")
tanimli = re.search(r"\b(?:var|let|const)\s+PUSU_ABIT\b|PUSU_ABIT\s*=(?!=)", s)
n = s.count("PUSU_ABIT.dok||={}")
if tanimli or not n:
    print("abit_yama: PUSU_ABIT tanımlı ya da başvuru yok, atlandı")
else:
    s = s.replace("PUSU_ABIT.dok||={}", "(globalThis.__pusuDok||={})/*PUSU_ABIT_DOK*/")
    oy.write_text(s, encoding="utf-8", newline="\n")
    print(f"abit_yama: {n} resim önbelleği başvurusu düzeltildi")

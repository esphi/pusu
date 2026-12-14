"""esphi'nin derlemesine bütün yamalarımızı sırayla uygular: bomba → karambit → yükleme tekrarı → Mahalle skinleri → silah süsleri → AWP akışı + bunny hop → yeni silahlar (13 silah, Savaş tüfeği).
Taban: --taban <commit> verilirse oyun.js/isci.js/index.html önce o commit'ten alınır (ör. esphi'nin son 'Pusu ...' commit'i).
Kullanım: python araclar/yamala.py [--taban 9cfac67]
"""
import subprocess, sys
from pathlib import Path
IS = Path(__file__).resolve().parent.parent
KOK = IS.parent
if "--taban" in sys.argv:
    t = sys.argv[sys.argv.index("--taban") + 1]
    subprocess.run(["git", "checkout", t, "--", "oyun.js", "isci.js", "index.html"], cwd=KOK, check=True)
for b in ["bomba_yama.py", "karambit_yama.py", "yukleme_yama.py", "skin_yama.py", "sus_yama.py", "awp_bhop_yama.py", "silah_yama.py", "harita_yama.py", "nesne_yama.py", "duzelt_yama.py", "atolye_yama.py", "bitiris_yama.py", "fare_yama.py", "giris_yama.py", "kasa_yama.py", "efsun_yama.py", "kagit_yama.py", "his_yama.py", "his2_yama.py", "mod_yama.py", "vur_yama.py", "sans_yama.py", "abit_yama.py", "alis_yama.py", "bot_yama.py", "birevs_yama.py"]:
    subprocess.run([sys.executable, str(IS / "araclar" / b)], check=True)
# önbellek: her tam yamada oyun.js/isci.js sürümü zaman damgası (taban sürümü aynı kalıyor, tarayıcı eskiyi getirmesin)
import re, time
_s = time.strftime("%Y%m%d%H%M")

def damgala(dosya, kaynak):
    p = KOK / dosya
    # Yeni taban sürümsüz geliyor. Hem ilk yüklemeyi hem Worker yedeğini güncelle.
    desen = rf'("{kaynak})(?:\?v=\d+)?(?=")'
    metin = re.sub(desen, lambda m: m[1] + "?v=" + _s, p.read_text(encoding="utf-8"))
    p.write_text(metin, encoding="utf-8", newline="\n")

damgala("index.html", r"(?:oyun|giris|akici|tema|isci)\.(?:js|css)")
damgala("oyun.js", r"isci\.js")
print("yamala: sürüm", _s)

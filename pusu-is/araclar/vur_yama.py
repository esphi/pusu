"""Bölgesel vuruş tepkisi (2026-12-09, Ömer: "adamın neresine vurursam orası sallansın"). İşaret /*PUSU_VUR*/.
Kod vur_ek.js (oyun.js başına, window.PUSU_VUR). Kancalar: karakter sınıfı (sarsil/guncelle/ol), silah konumu,
kol IK'sı, yerel isabet tahmini (isabet noktası + yön), ağdan gelen vuruşta kan noktası, menüye Serbest Şehir kartı.
Kullanım: python araclar/vur_yama.py   (yamala.py zincirinin sonunda)
"""
import re, sys
from pathlib import Path
AR = Path(__file__).resolve().parent
KOK = AR.parent.parent
IZ = "/*PUSU_VUR*/"
N = r"[\w$]+"
oy = KOK / "oyun.js"
s = oy.read_text(encoding="utf-8")
if IZ in s:
    raise SystemExit("vur_yama: zaten uygulanmış, atlandı")


def bir(s, desen, yeni, ad):
    m = list(re.finditer(desen, s))
    if len(m) != 1:
        sys.exit(f"vur_yama HATA: {ad}: {len(m)} eşleşme")
    return s[: m[0].start()] + m[0].expand(yeni) + s[m[0].end():]


# 1) sarsil → PUSU_VUR.vur (5. argüman: {p,d})
s = bir(s, rf"sarsil\(({N}),({N})=0,({N})=0,({N})=1\)\{{",
        r"sarsil(\1,\2=0,\3=0,\4=1,P){PUSU_VUR.vur(this,\1,\2,\3,\4,P);", "sarsil")

# 2) guncelle: kemik yayları kafa hesabından önce
m = re.search(rf"guncelle\(({N}),({N})\)\{{if\(this\.g\.position\.set\(\2\.x,\2\.y,\2\.z\)", s)
if not m:
    sys.exit("vur_yama HATA: karakter guncelle yok")
DT = m.group(1)
s = bir(s, rf";let ({N})=({N})\.Head,({N})=this\.bag\.Head\.q\.clone\(\)",
        rf";PUSU_VUR.govde(this,{DT});let \1=\2.Head,\3=this.bag.Head.q.clone()", "kafa öncesi")
s = bir(s, rf"if\(({N})\.quaternion\.copy\(({N})\.multiply\(({N})\)\),\1\.updateMatrixWorld\(!0\),!this\.sl\)return;",
        r"if(\1.quaternion.copy(\2.multiply(\3)),\1.updateMatrixWorld(!0),PUSU_VUR.bas(this),!this.sl)return;", "kafa sonrası")

# 3) silah konumu (sağ kol / gövde vuruşunda silah savrulur)
s = bir(s, rf"({N})=({N})\.clone\(\)\.add\(({N})\),({N})=this\.g\.matrixWorld\.clone\(\)\.invert\(\);this\.sag\.position\.copy\(\1\)\.applyMatrix4\(\4\),this\.sag\.quaternion\.setFromRotationMatrix\(\4\)\.multiply\(({N})\)",
        r"\1=PUSU_VUR.silah(this,\2.clone().add(\3),\5),\4=this.g.matrixWorld.clone().invert();this.sag.position.copy(\1).applyMatrix4(\4),this.sag.quaternion.setFromRotationMatrix(\4).multiply(\5)", "silah konumu")

# 4) kol IK hedefi (sol el)
s = bir(s, rf"function ({N})\(({N}),({N}),({N}),({N}),({N}),({N})\)\{{let ({N})=\2\[\"upperarm_\"\+\3\]",
        r'function \1(\2,\3,\4,\5,\6,\7){\4=PUSU_VUR.ik(\2,\3,\4);let \8=\2["upperarm_"+\3]', "kol IK")

# 5) ölüm: ragdoll itkisi
s = bir(s, rf"this\.bez=new ({N})\(this\.f\.K,this\.sahne\.dunya,([^)]*)\)\}}",
        r"this.bez=new \1(this.f.K,this.sahne.dunya,\2),PUSU_VUR.olum(this)}", "ölüm")

# 6) yerel isabet tahmini: nokta + yön
s = bir(s, rf"function ({N})\(({N}),({N}),({N}),({N})=1\)\{{(.{{0,420}}?)({N})\.f\?\.sarsil\(\4\.bol,\3\.x,\3\.z,([^;]+?)\);",
        r"function \1(\2,\3,\4,\5=1){\6\7.f?.sarsil(\4.bol,\3.x,\3.z,\8,{p:\2.clone().addScaledVector(\3,\4.t),d:\3});", "isabet tahmini")

# 7) ağdan gelen vuruş: kan, vurulan kemikten çıksın
s = bir(s, rf"({N})\.kan\((({N})\(({N})\.d\.x-\(({N})\.dx\|\|0\)/{N}\*\.16,[^;]*?\.16\)),",
        r"\1.kan(PUSU_VUR.kan(\4.f,\5.bol,\2),", "kan noktası")

# 8) ana menü: Serbest Şehir kartı
s = bir(s, r'(<button class="amKart" id="antr">\$\{(\w+)\.oyna\}<div><b>Antrenman</b><span>[^<]*</span></div></button></div>)',
        r'\1<button class="amKart amSehir" id="sehirB">${\2.simsek}<div><b>Serbest \\u015Eehir</b><span>A\\xE7\\u0131k d\\xFCnya: araba, polis, kaos</span></div><em>YEN\\u0130</em></button>', "menü kartı")
s = bir(s, rf'({N})\("#antr"\)\.onclick=({N});',
        r'\1("#antr").onclick=\2;\1("#sehirB")&&(\1("#sehirB").onclick=()=>{location.href="sehir.html"});', "menü kartı tık")

EK = (AR / "vur_ek.js").read_text(encoding="utf-8")
s = IZ + EK + "\n" + s
oy.write_text(s, encoding="utf-8", newline="\n")
(KOK / "sehir").mkdir(exist_ok=True)
(KOK / "sehir" / "vur_ek.js").write_text(EK, encoding="utf-8", newline="\n")  # Serbest Şehir aynı tepki kodunu kullanır

# menü kartı stili (index.html'e bir kez)
ix = KOK / "index.html"
h = ix.read_text(encoding="utf-8")
if "tema.css" not in h:  # menü teması (2026-12-11) en sonda yüklenmeli
    h = h.replace("</head>", '<link rel="stylesheet" href="tema.css?v=1"></head>', 1)
if "sehir/menu.css" not in h:
    h = h.replace("</head>", '<link rel="stylesheet" href="sehir/menu.css?v=1"></head>', 1)
    ix.write_text(h, encoding="utf-8", newline="\n")
print("vur_yama: bölgesel vuruş tepkisi + Serbest Şehir kartı uygulandı")

"""Kağıt koleksiyonu (2026-12-09): kâğıttan yapılmış 3 silah + kâğıt karambit + Kağıt Kasası + 3 bitiriş.
Modeller: model/akm_kagit, m4_kagit, hizli_kagit (skin_hazirla.mjs, kagit:1 → mat, metalsiz), model/b_karambit_kagit (karambit_hazirla.mjs).
Önizleme doku/kap2/<anahtar>.webp, bitirişler pusu-is/bitiris/kagit_bitiris.js (PUSU_KBIT / PUSU_KBIT_OC). İşaret /*PUSU_KAGIT*/.
efsun_yama.py'den SONRA çalışır (Efsun'un eklediği yerlere tutunur).
"""
import json, re, sys
from pathlib import Path

IS = Path(__file__).resolve().parent.parent
KOK = IS.parent
IZ = "/*PUSU_KAGIT*/"
KOL = "Kağıt"
# anahtar: (ad, silah, model, açıklama, ef)
SKIN = {
    "kg_akm": ("Bin Turna", "akm", "akm_kagit", "Washi kâğıdından origami", 83),
    "kg_m4": ("Dantel", "m4", "m4_kagit", "Oyma kâğıt, kirigami", 84),
    "kg_glock": ("Karalama", "hizli", "hizli_kagit", "Defter yaprağı, tükenmez kalem", 85),
}
BICAK = {"k_kagit": ("Kâğıt Turna", "b_karambit_kagit", "Beyaz origami, kırmızı turna", "Kağıt"),
         "k_fare": ("Çayır Faresi", "b_karambit_fare", "Fare başlı kızıl kabza, doğu işlemesi", "Karambit")}  # k_fare: masaüstü Meshy "Rat Dagger"
EF = {
    83: ("kgturna", "#f4efe4", "#c83a32", "#c83a32", '<path d="M4 34 30 30 22 8l14 22 24-4-22 10 4 18-10-14-12 12 4-16z"/>'),
    84: ("kgdantel", "#ffffff", "#bfe0ff", "#6a9ad8", '<path d="M32 6c4 8 4 14 0 20-4-6-4-12 0-20zM58 32c-8 4-14 4-20 0 6-4 12-4 20 0zM32 58c-4-8-4-14 0-20 4 6 4 12 0 20zM6 32c8-4 14-4 20 0-6 4-12 4-20 0zM32 28a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/>'),
    85: ("kgkalem", "#f8f8f0", "#2a3cff", "#ff8aa8", '<path d="M44 6l14 14-30 30-16 4 4-16zM40 14l10 10M12 54c10-4 20 2 30-2 6-2 10 0 14 2"/>'),
}
KASA_EK = ["dantel", "cizgi", "gunaydin", "seker", "w_turuncu", "lahmacun", "ebru", "y_pano", "y_harita", "y_sprey"]


def js(s):
    return "".join(c if ord(c) < 128 else f"\\u{ord(c):04X}" for c in s)


def tek(desen, metin, ad):
    m = list(re.finditer(desen, metin))
    if len(m) != 1:
        sys.exit(f"kagit_yama HATA: {ad} için {len(m)} eşleşme (derleme değişmiş olabilir)")
    return m[0]


def kayit_sonu(metin, i):
    d, q = 0, None
    while i < len(metin):
        ch = metin[i]
        if q:
            if ch == "\\":
                i += 2; continue
            if ch == q:
                q = None
        elif ch in "\"'`":
            q = ch
        elif ch in "{[(":
            d += 1
        elif ch in "}])":
            d -= 1
            if d == 0:
                return i
        i += 1
    sys.exit("kagit_yama HATA: kayıt sonu bulunamadı")


def ortak(metin, ad):
    t = tek(r"(?<![\w$])a_yakut:\{ad:", metin, ad + " skin tablosu")
    son = kayit_sonu(metin, metin.index("{", t.start())) + 1
    kayit = "".join(f',{k}:{{ad:"{js(a)}",n:"destan",kol:"{js(KOL)}",alt:"{js(al)}",mdl:"{m}",ef:{ef},hafif:1,m:.5,p:.4,o:4,a:0}}' for k, (a, s, m, al, ef) in SKIN.items())
    kayit += "".join(f',{k}:{{ad:"{js(a)}",n:"destan",kol:"{js(kl)}",alt:"{js(al)}",mdl:"{m}",bic:"karambit",m:.5,p:.4,o:4,a:0}}' for k, (a, m, al, kl) in BICAK.items())
    metin = metin[:son] + IZ + kayit + metin[son:]
    g = tek(r'a_yakut:\{fx:"[\w]+"\}', metin, ad + " görünür liste")
    metin = metin[: g.end()] + "".join(f',{k}:{{fx:"f_{k}"}}' for k in SKIN) + "".join(f",{k}:{{}}" for k in BICAK) + metin[g.end():]
    b = tek(r"[A-Za-z0-9_$]{1,3}=\{p250:\[\"", metin, ad + " silah listesi")
    son = kayit_sonu(metin, metin.index("{", b.start())) + 1
    seg = metin[b.start():son]
    for k, v in SKIN.items():
        mm = list(re.finditer(rf"([{{,]){v[1]}:\[", seg))
        if len(mm) != 1:
            sys.exit(f"kagit_yama HATA: {ad} silah listesinde {v[1]} için {len(mm)} eşleşme")
        seg = seg[: mm[0].end()] + f'"{k}",' + seg[mm[0].end():]
    return metin[: b.start()] + seg + metin[son:]


def main():
    oy, ic = KOK / "oyun.js", KOK / "isci.js"
    so, si = oy.read_text(encoding="utf-8"), ic.read_text(encoding="utf-8")
    if IZ in so:
        print("kagit_yama: zaten yamalı"); return
    if "/*PUSU_EFSUN*/" not in so:
        sys.exit("kagit_yama HATA: önce efsun_yama.py")
    so, si = ortak(so, "oyun.js"), ortak(si, "isci.js")
    # modeller
    m = tek(r'"bicak","b_karambit",', so, "yükleme listesi")
    i0 = m.start()
    so = so[:i0] + "".join(f'"{v[2]}",' for v in SKIN.values()) + so[i0:]
    m = tek(r'"b_karambit_yeni","b_kelebek"', so, "bıçak yükleme listesi")
    so = so[: m.start()] + '"b_karambit_yeni",' + "".join(f'"{v[1]}",' for v in BICAK.values()) + '"b_kelebek"' + so[m.end():]
    # özel eşya (bıçak) listesi
    m = tek(r'\[\.\.\.\["k_fena","k_karaveba","k_yeni"', so, "özel eşya listesi")
    so = so[: m.end()] + "".join(f',"{k}"' for k in BICAK) + so[m.end():]
    # önizleme
    eski = 'e?.kol==="Efsun"?`doku/kap2/'
    if so.count(eski) != 1:
        sys.exit("kagit_yama HATA: önizleme seçicisi bulunamadı")
    so = so.replace(eski, f'e?.kol==="Efsun"||e?.kol==="{js(KOL)}"?`doku/kap2/', 1)
    # kasa
    g = tek(r'efsun:\{ad:"Efsun Kasas', so, "kasa tablosu")
    yard = tek(r'efsun:\{ad:"Efsun Kasas.{0,700}?L:([\w$]+)\(\[', so, "kasa listesi yardımcısı").group(1)
    liste = ",".join(f'"{k}"' for k in KASA_EK + list(SKIN))
    kasa = (f'kagit:{{ad:"{js("Kağıt Kasası")}",fiyat:600,desen:"dantel",'
            f'ac:"{js("Katla, kes, karala: kâğıttan silahlar. Turnaya dağılan AK, buruşan dantel M4, silinen karalama Glock.")}",'
            f'oran:{{seckin:46,usta:32,efsane:14,destan:8}},L:{yard}([{liste}])}},')
    so = so[: g.start()] + kasa + so[g.start():]
    yn = tek(r'"efsun","atolye",', so, "kasa sayfası grubu")
    so = so[: yn.start()] + '"kagit",' + so[yn.start():]
    np_ = tek(r'([\w$]+)=\{efsun:\["canta"', so, "kasa görünüm tablosu")
    i0 = np_.start() + len(np_.group(1)) + 2
    so = so[:i0] + 'kagit:["sandik","#e8e0cc"],' + so[i0:]
    rs = tek(r',82:""(,\d+:"")*\}', so, "efekt gölgelendirici sözlüğü")
    so = so[: rs.end() - 1] + "".join(f',{n}:""' for n in EF) + so[rs.end() - 1:]
    h = tek(r'82:\{ad:"ruhejder",', so, "simge tablosu")
    hs = so.index("'}", h.start())
    q = "'"
    so = so[: hs + 2] + "".join(f',{n}:{{ad:"{a}",c:"{c}",c2:"{c2}",alev:"{al}",svg:{q}{svg}{q}}}' for n, (a, c, c2, al, svg) in EF.items()) + so[hs + 2:]
    oc = tek(r",\.\.\.PUSU_EBIT_OC", so, "bitiriş tablosu")
    so = so[: oc.end()] + ",...PUSU_KBIT_OC" + so[oc.end():]
    vv = tek(r"\.\.\.PUSU_EBIT\((\{a,n,s,r,o,l,c,[^}]*\})\)", so, "sahne nesnesi")
    so = so[: vv.end()] + f",...PUSU_KBIT({vv.group(1)})" + so[vv.end():]
    mod = (IS / "bitiris" / "kagit_bitiris.js").read_text(encoding="utf-8").encode("ascii", "backslashreplace").decode("ascii")
    so = mod + "\n" + so
    y = KOK / "model" / "tutus.json"
    tt = json.loads(y.read_text(encoding="utf-8"))
    for _, s, mdl, *_r in SKIN.values():
        if s in tt and mdl not in tt:
            tt[mdl] = tt[s]
    y.write_text(json.dumps(tt, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    so = re.sub(r'(isci\.js\?v=)(\d+)', lambda q0: q0.group(1) + str(int(q0.group(2)) + 1), so)
    oy.write_text(so, encoding="utf-8", newline="\n")
    ic.write_text(si, encoding="utf-8", newline="\n")
    ix = KOK / "index.html"
    hx = ix.read_text(encoding="utf-8")
    ix.write_text(re.sub(r'(oyun\.js\?v=)(\d+)', lambda q0: q0.group(1) + str(int(q0.group(2)) + 1), hx), encoding="utf-8", newline="\n")
    print(f"kagit_yama: {len(SKIN)} silah + {len(BICAK)} bıçak + Kağıt Kasası + {len(EF)} bitiriş eklendi")


main()

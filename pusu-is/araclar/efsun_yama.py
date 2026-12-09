"""Efsun koleksiyonu (2026-12-09): 11 fantastik destan model skini + Efsun Kasası + her birine özel bitiriş.
Modeller model/<taban>_<ad>.glb (araclar/skin_hazirla.mjs), önizlemeler doku/kap2/e_*.webp (araclar/skin_kapak.mjs),
bitirişler pusu-is/bitiris/efsun_bitiris.js (PUSU_EBIT / PUSU_EBIT_OC). İşaret /*PUSU_EFSUN*/.
esphi'nin Atölye'yi kaynağa taşıdığı derleme (62d153c) üstüne yazıldı: anahtar noktalar Atölye kayıtlarından bulunur.
Kullanım: python araclar/efsun_yama.py   (kasa_yama.py'den sonra)
"""
import json, re, sys
from pathlib import Path

IS = Path(__file__).resolve().parent.parent
KOK = IS.parent
IZ = "/*PUSU_EFSUN*/"
KOL = "Efsun"
# anahtar: (ad, silah, model, kart açıklaması, ef)
SKIN = {
    "e_kemikejder": ("Ejder Kemiği", "akm", "akm_kemikejder", "Ejder kemiği, obsidyen, kor çatlak", 74),
    "e_olummelegi": ("Ölüm Meleği", "uzun", "uzun_olummelegi", "Gümüş işleme, hasat tırpanı", 75),
    "e_cehennem": ("Cehennem Ocağı", "kartal", "kartal_cehennem", "Dövme demir, lav damarı", 76),
    "e_kraken": ("Kraken", "m4", "m4_kraken", "Dokunaç, sedef, derin deniz gözü", 77),
    "e_ruhfeneri": ("Ruh Feneri", "hizli", "hizli_ruhfeneri", "Kafeste hapsolmuş ruh alevi", 78),
    "e_buzcadisi": ("Buz Cadısı", "mp5", "mp5_buzcadisi", "Mor kristal buz, gümüş diken", 79),
    "e_anka": ("Anka", "xm1014", "xm1014_anka", "Altın ve kızıl alev tüyleri", 80),
    "e_yildizbuyu": ("Yıldız Büyüsü", "mac10", "mac10_yildizbuyu", "Nebula mine, altın takımyıldız", 81),
    "e_ruhejder": ("Ruh Ejderi", "sg553", "sg553_ruhejder", "Yeşim ejder, inci, doğu bulutu", 82),
    "e_lavejder": ("Lav Ejderi", "akm", "akm_lavejder", "Erimiş altın, lav ejderi", 86),
    "e_zombi": ("Zombi", "akm", "akm_zombi", "Çürük sargı, biyolojik tehlike", 87),
}
# leş simgeleri (Hn) — ef: (ad, renk, renk2, alev, svg)
EF = {
    74: ("kemikejder", "#e8dcc0", "#ffb040", "#ff6a1a", '<path d="M8 50c6-4 10-12 10-22 0-8 6-16 14-18 8 2 14 10 14 18 0 10 4 18 10 22-6 2-12 0-16-4l-4 8-4-8-4 8-4-8c-4 4-10 6-16 4zM24 26a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM34 26a3 3 0 1 0 6 0 3 3 0 0 0-6 0z"/>'),
    75: ("olummelegi", "#9ad8ff", "#ffffff", "#c8e8ff", '<path d="M10 58 44 8l4 2L16 60zM42 10c8-6 18-6 20 2-6-2-12 0-18 6z"/>'),
    76: ("cehennem", "#ff4a0a", "#ffd060", "#ff8a20", '<path d="M14 18c-2-8 2-14 8-14-2 6 0 10 4 12zM50 18c2-8-2-14-8-14 2 6 0 10-4 12zM12 22h40l-6 30H18zM24 30h4v14h-4zM36 30h4v14h-4z"/>'),
    77: ("kraken", "#3affe8", "#e8fff8", "#5a1a3a", '<path d="M32 4c10 0 16 8 16 16 0 6-4 10-8 12 2 8 8 14 16 14-8 6-16 2-20-6-2 10-6 18-4 24-6-6-6-16-4-24-4 8-12 12-20 6 8 0 14-6 16-14-4-2-8-6-8-12 0-8 6-16 16-16z"/>'),
    78: ("ruhfeneri", "#5affa8", "#e8fff0", "#1ad870", '<path d="M26 4h12v6h6v6H20v-6h6zM18 18h28v34H18zM14 52h36v8H14zM32 24c-4 6-8 10-4 18 2 4 6 4 8 0 4-8 0-12-4-18z"/>'),
    79: ("buzcadisi", "#b08aff", "#f0e8ff", "#6a4aff", '<path d="M32 2l6 16 16-6-10 14 14 8-16 2 4 16-14-10-14 10 4-16-16-2 14-8-10-14 16 6z"/>'),
    80: ("anka", "#ffb030", "#fff0a0", "#ff4a10", '<path d="M32 60c-4-10-4-18 0-24-10 4-22 2-28-6 10 0 18-2 24-8C22 16 22 8 28 4c0 8 2 12 4 14 2-2 4-6 4-14 6 4 6 12 0 18 6 6 14 8 24 8-6 8-18 10-28 6 4 6 4 14 0 24z"/>'),
    81: ("yildizbuyu", "#b08aff", "#ffd27a", "#8a6aff", '<path d="M40 6a24 24 0 1 0 18 34A20 20 0 1 1 40 6zM46 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'),
    82: ("ruhejder", "#5ad8a8", "#e8fff8", "#1aa878", '<path d="M50 10c-6-2-12 0-14 6-6-4-14-2-16 4 4 0 6 2 6 6-8 2-14 10-12 20 4-6 10-8 16-6-2 6 0 12 6 16 0-6 4-10 10-10 8 0 14-8 12-16-2 4-6 6-10 4 6-4 8-12 2-24zM40 20a2 2 0 1 0 4 0 2 2 0 0 0-4 0z"/>'),
    86: ("lavejder", "#ff7a20", "#ffd060", "#ff3a08", '<path d="M50 10c-6-2-12 0-14 6-6-4-14-2-16 4 4 0 6 2 6 6-8 2-14 10-12 20 4-6 10-8 16-6-2 6 0 12 6 16 0-6 4-10 10-10 8 0 14-8 12-16-2 4-6 6-10 4 6-4 8-12 2-24z"/>'),
    87: ("zombi", "#8aff3a", "#e8ffc8", "#4a8a1a", '<path d="M32 4a26 26 0 1 0 0 52 26 26 0 0 0 0-52zm-10 18a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm20 0a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM20 42h24v6l-4-3-4 3-4-3-4 3-4-3-4 3z"/>'),
}
KASA_EK = ["ceviz", "w_koz", "kizilhat", "w_zehir", "cizgi", "sam", "w_usak", "w_volkan", "y_kaplan2", "y_kizilelma", "y_devre2", "y_rontgen"]


def js(s):
    return "".join(c if ord(c) < 128 else f"\\u{ord(c):04X}" for c in s)


def tek(desen, metin, ad):
    m = list(re.finditer(desen, metin))
    if len(m) != 1:
        sys.exit(f"efsun_yama HATA: {ad} için {len(m)} eşleşme (derleme değişmiş olabilir)")
    return m[0]


def kayit_sonu(metin, i):
    """i'deki '{'nın eşi '}' — dize farkında."""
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
    sys.exit("efsun_yama HATA: kayıt sonu bulunamadı")


def ortak(metin, ad):
    # 1) skin tablosu: a_yakut kaydından sonra
    t = tek(r"(?<![\w$])a_yakut:\{ad:", metin, ad + " skin tablosu (a_yakut)")
    son = kayit_sonu(metin, metin.index("{", t.start())) + 1
    kayit = "".join(f',{k}:{{ad:"{js(a)}",n:"destan",kol:"{KOL}",alt:"{js(al)}",mdl:"{m}",ef:{ef},hafif:1,m:.5,p:.4,o:4,a:0}}' for k, (a, s, m, al, ef) in SKIN.items())
    metin = metin[:son] + IZ + kayit + metin[son:]
    # 2) görünür liste + bitiriş
    g = tek(r'a_yakut:\{fx:"[\w]+"\}', metin, ad + " görünür liste")
    metin = metin[: g.end()] + "".join(f',{k}:{{fx:"f_{k[2:]}"}}' for k in SKIN) + metin[g.end():]
    # 3) silah → skin listesi (R1={p250:[...)
    b = tek(r"[A-Za-z0-9_$]{1,3}=\{p250:\[\"", metin, ad + " silah listesi")
    son = kayit_sonu(metin, metin.index("{", b.start())) + 1
    seg = metin[b.start():son]
    for k, v in SKIN.items():
        mm = list(re.finditer(rf"([{{,]){v[1]}:\[", seg))
        if len(mm) != 1:
            sys.exit(f"efsun_yama HATA: {ad} silah listesinde {v[1]} için {len(mm)} eşleşme")
        seg = seg[: mm[0].end()] + f'"{k}",' + seg[mm[0].end():]
    return metin[: b.start()] + seg + metin[son:]


def main():
    oy, ic = KOK / "oyun.js", KOK / "isci.js"
    so, si = oy.read_text(encoding="utf-8"), ic.read_text(encoding="utf-8")
    if IZ in so:
        print("efsun_yama: zaten yamalı"); return
    if 'mdl:"m4_kraken"' in so:
        print("efsun_yama: kaynakta var, atlandı"); return
    so, si = ortak(so, "oyun.js"), ortak(si, "isci.js")
    # modeller yüklensin
    m = tek(r'"pompa_akrep","kartal_yakut",', so, "yükleme listesi")
    so = so[: m.end()] + "".join(f'"{v[2]}",' for v in SKIN.values()) + so[m.end():]
    # önizleme: doku/kap2/<anahtar>.webp
    eski = 'e?.kol==="At\\xF6lye"?`doku/kap2/'
    if so.count(eski) != 1:
        sys.exit("efsun_yama HATA: önizleme seçicisi bulunamadı")
    so = so.replace(eski, f'e?.kol==="At\\xF6lye"||e?.kol==="{KOL}"?`doku/kap2/', 1)
    # Efsun Kasası (Atölye'nin önüne) + kasa sayfası grubu + görünüm tablosu
    g = tek(r'atolye:\{ad:"At\\xF6lye Kasas', so, "kasa tablosu")
    yard = tek(r'atolye:\{ad:"At\\xF6lye Kasas.{0,500}?L:([\w$]+)\(\[', so, "kasa listesi yardımcısı").group(1)
    liste = ",".join(f'"{k}"' for k in KASA_EK + list(SKIN))
    kasa = (f'efsun:{{ad:"{js("Efsun Kasası")}",fiyat:700,desen:"d_yildiz",'
            f'ac:"{js("Masallardan çıkıp gelen on bir destan: ejderin kemiği, meleğin tırpanı, krakenin kolu, ankanın tüyü.")}",'
            f'oran:{{seckin:46,usta:32,efsane:14,destan:8}},L:{yard}([{liste}])}},')
    so = so[: g.start()] + kasa + so[g.start():]
    yn = tek(r'\["Silah kasalar\\u0131",\["atolye",', so, "kasa sayfası grubu")
    so = so[: yn.end() - len('"atolye",')] + '"efsun","atolye",' + so[yn.end():]
    np_ = tek(r'([\w$]+)=\{garaj:\["sandik","#[0-9a-f]{6}"\]', so, "kasa görünüm tablosu")
    i0 = np_.start() + len(np_.group(1)) + 2
    so = so[:i0] + 'efsun:["canta","#8a6aff"],' + so[i0:]
    # gölgelendirici sözlüğü: yeni ef'ler efektsiz (model dokusu korunur)
    ss = tek(r'var ([A-Za-z0-9_$]+)=\{1:"float n1=kn\(', so, "efekt gölgelendirici sözlüğü")
    i73 = so.index(',73:"', ss.start())
    son73 = so.index('"', i73 + 5)
    if so[son73 + 1] != "}":
        sys.exit("efsun_yama HATA: gölgelendirici sözlüğünün sonu beklenen yerde değil (73 son değil)")
    so = so[: son73 + 1] + "".join(f',{n}:""' for n in EF) + so[son73 + 1:]
    # leş simgeleri: 73:{ad:"yakut"...} sonuna
    h = tek(r'73:\{ad:"yakut",', so, "simge tablosu")
    hs = so.index("'}", h.start())
    if so[hs + 2] != "}":
        sys.exit("efsun_yama HATA: simge tablosunun sonu beklenen yerde değil")
    q = "'"
    so = so[: hs + 2] + "".join(f',{n}:{{ad:"{a}",c:"{c}",c2:"{c2}",alev:"{al}",svg:{q}{svg}{q}}}' for n, (a, c, c2, al, svg) in EF.items()) + so[hs + 2:]
    # bitiriş tablosu (oc) + sahneler: Atölye'nin yanına
    oc = tek(r's:"b_yakut"\}', so, "bitiriş tablosu")
    so = so[: oc.end()] + ",...PUSU_EBIT_OC" + so[oc.end():]
    vv = tek(r"\.\.\.([\w$]+)\((\{a,n,s,r,o,l,c,[^}]*\})\),durum\(\)\{", so, "sahne nesnesi")
    yeni = f"...{vv.group(1)}({vv.group(2)}),...PUSU_EBIT({vv.group(2)}),durum(){{"
    so = so[: vv.start()] + yeni + so[vv.end():]
    mod = (IS / "bitiris" / "efsun_bitiris.js").read_text(encoding="utf-8").encode("ascii", "backslashreplace").decode("ascii")
    so = mod + "\n" + so
    # el tutuşu: taban silahın kaydı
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
    print(f"efsun_yama: {len(SKIN)} skin + Efsun Kasası + {len(EF)} bitiriş eklendi")


if __name__ == "__main__":
    main()

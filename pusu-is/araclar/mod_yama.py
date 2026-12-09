"""Eğlence modları (2026-12-09, Ömer: "rastgele silah, rastgele skin, 1v3 1v5... hepsini ekle"): 16 yeni mod.
Kumarhane, Çark, Kurban Değişimi, Tek Mermi, Avcı, Başkan, Zombi, Kral Öldü, Eşya Avı, Hain Var, Kedi-Fare,
Tepenin Hâkimi, Bayrak Kap, Son Kalan, Ay Arenası, Sıcak Patates.
Kod: mod_tablo.js (ikisine), mod_sunucu.js → isci.js, mod_istemci.js → oyun.js. İşaret /*PUSU_MOD*/.
Kullanım: python araclar/mod_yama.py   (yamala.py zincirinin sonunda)
"""
import re, sys
from pathlib import Path
AR = Path(__file__).resolve().parent
KOK = AR.parent.parent
IZ = "/*PUSU_MOD*/"
N = r"[\w$]+"


def bir(s, desen, yeni, ad, duz=False):
    if duz:
        n = s.count(desen)
        if n != 1:
            sys.exit(f"mod_yama HATA: {ad}: {n} eşleşme")
        return s.replace(desen, yeni)
    m = list(re.finditer(desen, s))
    if len(m) != 1:
        sys.exit(f"mod_yama HATA: {ad}: {len(m)} eşleşme")
    return s[: m[0].start()] + m[0].expand(yeni) + s[m[0].end():]


def ad(s, desen, ad_, g=1):
    m = list(re.finditer(desen, s))
    if len(m) != 1:
        sys.exit(f"mod_yama HATA: ad {ad_}: {len(m)} eşleşme")
    return m[0].group(g)


def isci(s):
    F = ad(s, rf"({N})=\{{bicak:\{{ad:\"Pala\"", "F")
    QA = ad(s, rf"!!({N})\[\w\]\?\.includes\(\w\),", "qa")
    VA = ad(s, rf"({N})=\[\"kartal\",\"mac10\"", "Va")
    YT = ad(s, rf"({N})=Object\.keys\({N}\),{N}=class\{{constructor\(a,i,t\)\{{this\.kod=", "Yt")
    s = bir(s, r'(olum:\{ad:"Serbest",ac:"[^"]*",hedef:40,raund:600,alis:0\})\}', r"\1,...PUSU_MODLAR}", "mod tablosu")
    s = bir(s, rf"this\.mod=({N})\[a\.mod\]", rf"this.mod=\1[a.mod],PUSU_MS.bag({{F:{F},qa:{QA},Va:{VA},Yt:{YT}}})", "bag")
    s = bir(s, "basla(){", "basla(){PUSU_MS.basla0(this);", "basla0", True)
    s = bir(s, rf'(this\.evre="mac",this\.macBas={N}\(\),this\.skor=\{{k:0,m:0\}})', r"PUSU_MS.basla(this),\1", "basla")
    s = bir(s, 'this.saldiran=this.degisti?"m":"k";let i={k:0,m:0};for(let t of this.o.values())this.dogur(t,i[t.takim]++);',
            'this.saldiran=this.degisti?"m":"k";PUSU_MS.raund(this);let i={k:0,m:0};for(let t of this.o.values())this.dogur(t,i[t.takim]++);PUSU_MS.raundSonra(this);',
            "raund", True)
    s = bir(s, rf"(\w)\.yet\.q=({N})\[\1\.ajan\]\.q\.adet", r"PUSU_MS.dogur(this,\1),\1.yet.q=\2[\1.ajan].q.adet", "dogur")
    s = bir(s, "let n=this.d.zemin(s,r,.2,2.6);", "[s,r,k]=PUSU_MS.yer(this,a,s,r,k);let n=this.d.zemin(s,r,.2,2.6);", "doğma yeri", True)
    s = bir(s, 'hasar(a,i,t,e,s,r=1,k=!1){if(!a.canli||this.rEvre==="alis"||this.evre!=="mac")return;',
            'hasar(a,i,t,e,s,r=1,k=!1){if(!a.canli||this.rEvre==="alis"||this.evre!=="mac")return;if((t=PUSU_MS.hasar(this,a,i,t,e,s))<=0)return;', "hasar", True)
    s = bir(s, "this.olumKarti(a,i,t,e,s),this.mod.raundlu?this.kontrol()", "this.olumKarti(a,i,t,e,s),PUSU_MS.oldu(this,a,i,t,e),this.mod.raundlu?this.kontrol()", "öldü", True)
    s = bir(s, 'kontrol(){if(this.rEvre!=="oyna"&&this.rEvre!=="kurulu")return;', 'kontrol(){if(this.rEvre!=="oyna"&&this.rEvre!=="kurulu")return;if(PUSU_MS.kontrol(this))return;', "kontrol", True)
    s = bir(s, 'else if(this.rEvre==="oyna")if(!this.mod.raundlu)', 'else if(this.rEvre==="oyna")if(PUSU_MS.sure(this));else if(!this.mod.raundlu)', "süre", True)
    s = bir(s, "this.mod.raundlu||this.skor[i.takim]++", "this.mod.raundlu||this.mod.lesYok||this.skor[i.takim]++", "leş skoru", True)
    s = bir(s, 'this.ayar.mod==="bicak"||!t&&', 'this.ayar.mod==="bicak"||PUSU_MS.alisYok(this,a)||!t&&', "alışveriş", True)
    s = bir(s, "a.sonAtis=s,e.s--,this.ayar.talim&&(e.y=t.yedek),a.dogduT=0", "a.sonAtis=s,e.s--,this.ayar.talim&&(e.y=t.yedek),a.dogduT=0,PUSU_MS.atis(this,a)", "atış", True)
    s = bir(s, r'(\(this\.DG\?\.has\("hizli"\)\?1\.25:1\))', r"\1*(a.mxHiz||1)", "hız")
    s = bir(s, 'if(this.rEvre==="oyna"||this.rEvre==="kurulu"){for(let t of this.atislar)', 'if(this.rEvre==="oyna"||this.rEvre==="kurulu"){PUSU_MS.tik(this,i);for(let t of this.atislar)', "tik", True)
    s = bir(s, "alisAlani(a){", "alisAlani(a){if(PUSU_MS.ff(this))return!0;", "alış alanı", True)
    s = bir(s, "lobiyeDon(){", "lobiyeDon(){PUSU_MS.lobiye(this);", "lobiye", True)
    s = bir(s, "macYolla(a){", "macYolla(a){PUSU_MS.katil(this,a);", "katıl", True)
    s = bir(s, "yerdenAl(a,i){let t=", "yerdenAl(a,i){if(PUSU_MS.almaz(this,a))return;let t=", "yerden alma", True)
    # takım süzgeçleri (Hain Var / Son Kalan'da herkes herkesi vurabilir)
    s = bir(s, "if(!x.canli||x===a||x.takim===a.takim)continue;", "if(!x.canli||x===a||!PUSU_MS.vurulur(this,a,x))continue;", "kurşun süzgeci", True)
    s = bir(s, "if(!o.canli||o.takim===a.takim)continue;", "if(!o.canli||o===a||!PUSU_MS.vurulur(this,a,o))continue;", "bıçak süzgeci", True)
    s = bir(s, "duydu(a,i,t=!0){let e=this.p;if(!a||!e.canli||a.takim===e.takim||", "duydu(a,i,t=!0){let e=this.p;if(!a||!e.canli||a===e||!PUSU_MS.dus(this.o,e,a)||", "bot duyma", True)
    s = bir(s, "vuruldu(a){!a||a.takim===this.p.takim||", "vuruldu(a){!a||a===this.p||!PUSU_MS.dus(this.o,this.p,a)||", "bot vurulma", True)
    s = bir(s, "for(let o of i.o.values()){if(!o.canli||o.takim===t.takim||!this.gorur(o))continue;",
            "for(let o of i.o.values()){if(!o.canli||o===t||!PUSU_MS.dus(i,t,o)||!this.gorur(o))continue;", "bot hedef", True)
    return IZ + (AR / "mod_tablo.js").read_text(encoding="utf-8") + "\n" + (AR / "mod_sunucu.js").read_text(encoding="utf-8") + "\n" + s


def oyun(s):
    m = re.search(rf'tek\(a\)\{{let e=({N})\.o\.get\(a\.id\);e&&\(a\.id===\1\.id\?({N})\("Tek ba[^"]*",`[^`]*`,2\.2\):({N})\(`', s)
    if not m:
        sys.exit("mod_yama HATA: tek işleyicisi yok")
    A, YL, EN = m.groups()
    MA = ad(s, rf"n\.takim===({N})\(\)\)continue;", "ma")
    OE = ad(s, rf"!({N})\.h\?\.dogma\|\|!\1\.dunya\)return;", "Oe")
    R = ad(s, rf'let t=new ({N})\.Group,i=e\.takim==="k"\?\["#c4201b"', "R")
    A3 = ad(s, rf'({N})=\{{k:"Ter\\xF6ristler",m:"Ter\\xF6rle M\\xFCcadele"\}}', "A3")
    W3 = ad(s, rf"\.kur\({N}\(\),{N}\(\)\),({N})\(\)\)", "w3")
    FT = ad(s, rf"\.olumKapat\(\),({N})\.temizle\(\)", "ft")
    RT = ad(s, rf'sondu\(\w\)\{{({N})\.cal\("cam"', "rt")
    s = bir(s, r'(olum:\{ad:"Serbest",ac:"[^"]*",hedef:40,raund:600,alis:0\})\}', r"\1,...PUSU_MODLAR}", "mod tablosu (istemci)")
    s = bir(s, r'(olum:\["depo","[^"]*","[^"]*"\])\}', r"\1,...PUSU_ZK}", "lobi kartları")
    FS = ad(s, rf"function ({N})\(a,e,t=0,i=0\)\{{let n=", "fs")
    OA = ad(s, rf"\.ben\.env\[a\]\?\.kap,r=s\?\{{\.\.\.({N}),\.\.\.s\}}:\1", "oa")
    bag = f"{{A:{A},Oe:{OE},yl:{YL},en:{EN},ma:{MA},R:{R},A3:{A3},w3:{W3},ft:{FT},rt:{RT},fs:{FS},oa:()=>{OA}}}"
    s = bir(s, rf"yaris\(a\)\{{{re.escape(YL)}\(", f"mx(a){{PUSU_MOD.mesaj(a,{bag})}},yaris(a){{{YL}(", "mx işleyicisi")
    s = bir(s, rf"n\.takim===({N})\(\)\)continue;", r"n.takim===\1()&&!PUSU_MOD.ff())continue;", "isabet süzgeci")
    # herkesin aynı takımda göründüğü modlarda (Hain Var, Son Kalan) mini harita ve isim etiketi yeri ele vermesin
    s = bir(s, rf"if\((\w)\.takim===({N})\(\)\)a\(\1\.d,\1\.d\.yaw,", r"if(\1.takim===\2()&&!PUSU_MOD.ff())a(\1.d,\1.d.yaw,", "mini harita")
    s = bir(s, rf"function ({N})\(a\)\{{if\(!\(a\.takim===({N})\(\)\)\|\|!a\.canli\)", r"function \1(a){if(!(a.takim===\2())||!a.canli||PUSU_MOD.ff())", "isim etiketi")
    s = bir(s, rf'(\w)\*\(({N})\.dg\?\.includes\("hizli"\)\?1\.25:1\)', r'\1*(\2.dg?.includes("hizli")?1.25:1)*PUSU_MOD.hiz()', "koşu hızı")
    s = bir(s, rf'\}}\}}(\w)&&\(({N})\.h\.dogma\[({N})\(\)===', r'}}\1&&!PUSU_MOD.ff()&&(\2.h.dogma[\3()===', "alış alanı (istemci)")
    s = bir(s, rf'(\w)\.yc=\(({N})\.dg\?\.includes\("yer"\)\?\.42:1\)', r'\1.yc=PUSU_MOD.yc()*(\2.dg?.includes("yer")?.42:1)', "yerçekimi")
    s = bir(s, r"(\w)\.f\.g\.visible=\(\1\.canli\|\|!\1\.f\.canli&&\1\.f\.olT<9\)", r"\1.f.g.visible=!PUSU_MOD.esya(\1)&&(\1.canli||!\1.f.canli&&\1.f.olT<9)", "eşya kılığı")
    s = bir(s, rf'oyna:(({N})\.mod==="olum"\?"Serbest":\2\.mod==="yaris"\?"[^"]*":`Raund \$\{{\2\.e\?\.raund\}}`)', r"oyna:PUSU_MOD.saat(\2)||(\1)", "saat yazısı")
    return IZ + (AR / "mod_tablo.js").read_text(encoding="utf-8") + "\n" + (AR / "mod_istemci.js").read_text(encoding="utf-8") + "\n" + s


def main():
    oy, ic = KOK / "oyun.js", KOK / "isci.js"
    so, si = oy.read_text(encoding="utf-8"), ic.read_text(encoding="utf-8")
    if IZ in so or IZ in si:
        print("mod_yama: zaten uygulanmış, atlandı"); return
    so, si = oyun(so), isci(si)
    oy.write_text(so, encoding="utf-8", newline="\n")
    ic.write_text(si, encoding="utf-8", newline="\n")
    print("mod_yama: 16 eğlence modu eklendi")


if __name__ == "__main__":
    main()

"""Silah + bomba hissiyatı ve hareketli/zıplarken isabetsizlik (2026-12-09, Ömer: "gerçek silah sıkıyormuş gibi,
bomba efektli, yürüyerek/zıplayarak vurmak çok zor olsun"). İşaret /*PUSU_HIS*/. Kod his_ek.js (oyun.js başına).
Kullanım: python araclar/his_yama.py   (yamala.py zincirinin sonunda)
"""
import re
from pathlib import Path
KOK = Path(__file__).resolve().parent.parent.parent
EK = (Path(__file__).parent / "his_ek.js").read_text(encoding="utf-8")
oy, ic = KOK / "oyun.js", KOK / "isci.js"
s, si = oy.read_text(encoding="utf-8"), ic.read_text(encoding="utf-8")
if "/*PUSU_HIS*/" in s:
    raise SystemExit("his_yama: zaten uygulanmış, atlandı")

def bir(metin, desen, yeni, ad, adet=1):
    n = len(re.findall(desen, metin))
    if n != adet:
        raise SystemExit(f"his_yama HATA: {ad} {n} kez eşleşti (beklenen {adet})")
    return re.sub(desen, yeni, metin)

# 1) hareket / hava isabetsizliği (istemci xb + işçi wt aynı formül)
HAR = (r"Math\.min\(1\.6,\((\w+)/(\w+)-\.3\)/\.7\)\),(\w+)=(\w+)\.kos\*1\.35\*Math\.pow\((\w+),\.55\)\*\((\w+)\.egik>\.6\?\.7:1\);"
       r"return \6\.yerde\?\3\+=\4\.hava\*\.5\*\(\6\.yorgun\|\|0\):\3\+=\4\.hava\*1\.4\*")
HARY = (r"Math.min(1.6,(\1/\2-.18)/.62)),\3=\4.kos*2.6*Math.pow(\5,.5)*(\6.egik>.6?.75:1);"
        r"return \6.yerde?\3+=\4.hava*1.4*(\6.yorgun||0):\3+=\4.hava*4.2*")
s = bir(s, HAR, HARY, "hareket isabetsizliği (oyun.js)")
si = bir(si, HAR, HARY, "hareket isabetsizliği (isci.js)")
# rahat his modunda da koşu cezası yüksek
s = bir(s, r"\{sap:\.65,kos:\.55,", "{sap:.65,kos:.85,", "his tablosu (oyun.js)")
si = bir(si, r"\{sap:\.65,kos:\.55,", "{sap:.65,kos:.85,", "his tablosu (isci.js)")

# 2) ses grafiği: kompresör + kendini PUSU_HIS'e tanıt
s = bir(s, r"this\.ana\.connect\((\w+)\),\1\.connect\((\w+)\.destination\)",
        r"this.ana.connect(\1),this.komp=\1,PUSU_HIS.ses=this,\1.connect(\2.destination)", "ses grafiği")

# 3) atış: daha sert kamera tepmesi + travma + gövde darbesi
m = re.search(r"\{let (\w+)=\{tabanca:\.8,smg:\.55,tufek:1,keskin:2\.4,pompali:2\.2\}\[(\w+)\.tur\]", s)
if not m: raise SystemExit("his_yama HATA: tepme bloğu yok")
S, E = m.group(1), m.group(2)
blok_son = s.index("}", s.index(".nisG=Math.min(1,", m.end()))
blok = s[m.start():blok_son]
blok = bir(blok, r"(\w+)=\.55\+\.45\*(\w+)\(\)\.sars,", r"\1=(.55+.45*\2().sars)*1.35,", "tepme gücü")
s = s[:m.start()] + blok + f",PUSU_HIS.ates({E}.tur,Math.min(1.6,{S}))" + s[blok_son:]
s = bir(s, r"\{tabanca:2\.6,smg:2\.4,tufek:3\.8,keskin:6,pompali:5\.5\}", "{tabanca:3.4,smg:3.1,tufek:4.9,keskin:7.8,pompali:7.2}", "namlu ışığı")

# 4) kamera: travma sarsıntısı yalnız görüntüye
m = re.search(r"(\w+)\.k\.rotation\.set\((\w+)\.kamEk\.p,\2\.kamEk\.a,", s)
if not m: raise SystemExit("his_yama HATA: kamera dönüşü yok")
dt = re.findall(r"Math\.ceil\((\w+)/\.008\)", s[m.start() - 6000:m.start()])
if not dt: raise SystemExit("his_yama HATA: dt bulunamadı")
A = m.group(2)
s = s[:m.start()] + f"{m.group(1)}.k.rotation.set({A}.kamEk.p+({A}.hsK=PUSU_HIS.kam({dt[-1]})).p,{A}.kamEk.a+{A}.hsK.a,{A}.hsK.r+" + s[m.end():]

# 5) bombalar
m = re.search(r'(\w+)\.tur==="flas"&&\((\w+)\.patlama\((\w+),\.9,\[5,5,4\.6\]\),(\w+)\.cal\("flas",\3,\.9,1,\{ref:6\}\)\),\1\.tur==="el"\)\{\2\.patlama\(\3,1\.5\),\2\.duman\(\3\);'
              r'(.{0,300}?)let (\w+)=\3\.distanceTo\((\w+)\.k\.position\);\6<14&&\((\w+)\.sars=Math\.max\(\8\.sars,1\.6-\6/10\)\)\}', s)
if not m: raise SystemExit("his_yama HATA: patlama işleyicisi yok")
a_, ft, e_, rt, ara, t_, Oe, A2 = m.groups()
kam = f"{e_}.distanceTo({Oe}.k.position)"
yeni = (f'{a_}.tur==="flas"&&({ft}.patlama({e_},.9,[5,5,4.6]),{rt}.cal("flas",{e_},.9,1,{{ref:6}}),PUSU_HIS.patla({kam},"flas")),'
        f'{a_}.tur==="el"){{{ft}.patlama({e_},1.95),{ft}.duman({e_}),{ft}.duman({e_}),{ft}.halka({e_}.clone().setY({e_}.y+.3),6.5,"#b59a78",.32);'
        f'{ara.replace("i<3;", "i<6;").replace("][i])", "][i%3])")}let {t_}={kam};{t_}<16&&({A2}.sars=Math.max({A2}.sars,2.2-{t_}/8)),PUSU_HIS.patla({t_},"el"),'
        f'{t_}<18&&(((({A2}.KY||={{}}).fv||={{x:0,v:0}}).v+=(18-{t_})*9),(({A2}.KY.kx||={{x:0,v:0}}).v-=(18-{t_})*1.6))}}')
s = s[:m.start()] + yeni + s[m.end():]
s = bir(s, r'(\w+)\.patlama\((\w+),(\w+)\),\1\.duman\(\2\),(\w+)\.cal\("elbomba",\2,\3,',
        r'\1.patlama(\2,\3),\1.duman(\2),PUSU_HIS.patla(\2.distanceTo(' + Oe + r'.k.position),"misket"),\4.cal("elbomba",\2,\3,', "misket patlaması")
s = bir(s, r"kor\((\w+)\)\{(\w+)\.korBit=", r"kor(\1){PUSU_HIS.sagir(Math.min(1,\1.s/3),1.5+\1.s*.6),\2.korBit=", "flaş sağırlığı")
s = bir(s, r"buyukpatla\((\w+)\)\{", r"buyukpatla(\1){PUSU_HIS.ekle(.9),PUSU_HIS.gurle(8,1.4),", "büyük patlama")

s = "/*PUSU_HIS*/" + EK + "\n" + s
oy.write_text(s, encoding="utf-8", newline="\n")
ic.write_text(si, encoding="utf-8", newline="\n")
print("his_yama: hissiyat + isabetsizlik uygulandı")

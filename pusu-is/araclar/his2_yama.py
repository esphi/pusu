"""Hissiyat 2 (2026-12-09, Ömer seçimi 5-8-13): malzemeye göre isabet (parçacık + ses), sisi delen mermi, zemine göre
ayak sesi genişletmesi + iniş/zıplama sesleri. İşaret /*PUSU_HIS2*/. Kod his2_ek.js. his_yama.py'den SONRA çalışır.
Kullanım: python araclar/his2_yama.py
"""
import re
from pathlib import Path
KOK = Path(__file__).resolve().parent.parent.parent
EK = (Path(__file__).parent / "his2_ek.js").read_text(encoding="utf-8")
oy = KOK / "oyun.js"
s = oy.read_text(encoding="utf-8")
if "/*PUSU_HIS2*/" in s:
    raise SystemExit("his2_yama: zaten uygulanmış, atlandı")
if "/*PUSU_HIS*/" not in s:
    raise SystemExit("his2_yama HATA: önce his_yama.py")

def bir(metin, desen, yeni, ad, adet=1):
    n = len(re.findall(desen, metin))
    if n != adet:
        raise SystemExit(f"his2_yama HATA: {ad} {n} kez eşleşti (beklenen {adet})")
    return re.sub(desen, yeni, metin)

# 0) kod: PUSU_HIS bloğunun hemen arkasına
son = s.index("  return H;\n})();", s.index("/*PUSU_HIS*/")) + len("  return H;\n})();")
s = s[:son] + "\n/*PUSU_HIS2*/" + EK + s[son:]

# 1) malzemeye göre isabet
s = bir(s, r"function (\w+)\((\w),(\w),(\w)\)\{let (\w)=(\w+)\.carpma\(\2,\3,\4\);",
        r"function \1(\2,\3,\4){let \5=\6.carpma(\2,\3,\4);PUSU_HIS.carp(\6,\2,\3);", "isabet işlevi")

# 2) sis tüneli: shader + malzeme kaydı
m = re.search(r"sis\(\w,\w,\w,\w,\w\)\{let (\w+)=new (\w+)\.Mesh\(new \2\.IcosahedronGeometry", s)
if not m: raise SystemExit("his2_yama HATA: sis işlevi yok")
R = m.group(2)
bit = s.index("sisIci(", m.end())
g = s[m.start():bit]
TNL = ("uniform vec4 dA[8]; uniform vec4 dB[8]; float tnl(vec3 w){ vec3 ro=cameraPosition, rd=normalize(w-ro); float o=1.; "
       "for(int i=0;i<8;i++){ float s=dA[i].w; if(s<=0.) continue; vec3 p=dA[i].xyz, d=dB[i].xyz, q=ro-p; float b=dot(rd,d), e=dot(d,q), f=dot(rd,q), den=1.-b*b; "
       "float tb=den<1e-4?e:(e-b*f)/den; tb=clamp(tb,0.,dB[i].w); vec3 pb=p+d*tb; float tr=max(dot(pb-ro,rd),0.); float dd=length(ro+rd*tr-pb); "
       "float rad=.06+.32*s; o*=mix(1.,smoothstep(rad*.3,rad,dd),s); } return o; } ")
g = bir(g, r"(float fb\(vec3 p\)\{ return \.5\*ns\(p\)\+\.25\*ns\(p\*2\.1\)\+\.125\*ns\(p\*4\.3\)\+\.0625\*ns\(p\*8\.7\); \})",
        lambda x: x.group(1) + "\n      " + TNL, "sis fb")
g = bir(g, r"float a=op\*smoothstep\(\.0,\.35,f\+ \(k-\.5\)\*\.3\);", "float a=op*smoothstep(.0,.35,f+ (k-.5)*.3)*tnl(w);", "sis alfa")
g = bir(g, r"(\w+)\.position\.set\((\w+),(\w+)\+\.6,(\w+)\),\1\.scale\.setScalar\(\.01\),",
        lambda x: f"PUSU_HIS.sisMat({x.group(1)}.material,{R}),PUSU_HIS.sisler=this.sisler," + x.group(0), "sis kayıt")
s = s[:m.start()] + g + s[bit:]

# 3) mermi → sis: yerel atış ve uzak oyuncu atışı
s = bir(s, r"let (\w+)=(\w+)\.clone\(\)\.addScaledVector\((\w+),(\w+)\),(\w+)=new Map;",
        r"let \1=\2.clone().addScaledVector(\3,\4),\5=new Map;PUSU_HIS.mermi(\2,\1);", "yerel atış")
s = bir(s, r"\?\((\w+)\((\w+),(\w+),(\w+),(\w+)\),\4\.distanceTo\((\w+)\.k\.position\)<40&&(\w+)\(\2,\4,(\w+)\.clone\(\)\.negate\(\),\5\)\):\2\.iz\(\3,\4\)",
        r"?(PUSU_HIS.mermi(\3,\4),\1(\2,\3,\4,\5),\4.distanceTo(\6.k.position)<40&&\7(\2,\4,\8.clone().negate(),\5)):(PUSU_HIS.mermi(\3,\4),\2.iz(\3,\4))", "uzak atış")

# 4) ayak sesleri: daha çok zemin, iniş sesi zemine göre, uzak oyuncunun zıplama/iniş sesi
s = bir(s, r"(\w+)=\{tahta:\"ahsap\",kalas:\"ahsap\",ray:\"metal\",",
        r'\1={sac:"metal",levha:"metal",hangar:"metal",boru:"metal",varil:"metal",konteyner:"metal",toprak:"cakil",kapi:"ahsap",sandik:"ahsap",tahta:"ahsap",kalas:"ahsap",ray:"metal",', "zemin tablosu")
m = re.search(r"(\w+)\.cal\((\w+)\((\w+)\.d\),\3\.d,1,\.85\+Math\.random\(\)\*\.25,\{kapali:(\w+)\(\3\.d\),ref:2\.6,hrtf:1\}\)", s)
if not m: raise SystemExit("his2_yama HATA: uzak ayak sesi yok")
rt, Mw, L, n6 = m.groups()
s = bir(s, r"(\w+)\.cal\(\"adim0\",null,Math\.min\(\.7,(\w+)\.dusus\*\.08\),\.75\)",
        lambda x: f'{x.group(1)}.cal({Mw}({x.group(2)}),null,Math.min(.85,{x.group(2)}.dusus*.1),.8)', "yerel iniş")
kos = f",{L}.canli&&{L}.d.yerde&&!{L}.d.yuru&&"
if s.count(kos) != 1: raise SystemExit(f"his2_yama HATA: uzak adım koşulu {s.count(kos)}")
ek = (f"({L}.canli&&{L}.d.yerde!=={L}.yrO&&({L}.yrO!==void 0&&!(({L}.sesT||0)>performance.now()/1e3)&&"
      f"{rt}.cal({Mw}({L}.d),{L}.d,{L}.d.yerde?1.15:.5,{L}.d.yerde?.8:1.08,{{kapali:{n6}({L}.d),ref:2.6,hrtf:1}}),{L}.yrO={L}.d.yerde),1)&&")
s = s.replace(kos, "," + ek + kos[1:])
oy.write_text(s, encoding="utf-8", newline="\n")
print("his2_yama: isabet malzemesi + sis tüneli + ayak sesleri uygulandı")

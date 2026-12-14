"""Botlar gerçek oyuncu gibi oynasın (2026-12-11, Ömer: "peek atsın bomba atsın bunny yapsın").
isci.js'teki bot sınıfına (Sa) yama. İşaret /*PUSU_BOT*/. yamala zincirinin sonunda.
- Zorluk tablosu: Orta ve Zor daha keskin (tepki, isabet, kafa oranı, görüş); yeni alanlar sprey/peek/bhop.
- Peek: hedef gözden kaybolunca köşeden yana çıkıp tekrar bakar (Zor: geniş peek, bazen önce flaş; Orta: jiggle, çıkıp geri).
- Flaş atınca 1.75 sn arkasını döner (kendini kör etmez).
- Bomba: kurulu pakette T çözene molotof/el bombası, CT retake'te flaş/HE atar.
- Bunny hop: düşman yokken uzun düz yolda zıplayarak koşar (Zor sık, Orta ara sıra, Kolay hiç).
- Sprey kontrolü (Zor tepmeyi daha iyi tutar), alışverişte daha çok bomba, Zor daha sık AWP.
"""
from pathlib import Path
DOS = Path(__file__).resolve().parent.parent.parent / "isci.js"
s = DOS.read_text(encoding="utf-8")
if "/*PUSU_BOT*/" in s:
    raise SystemExit("bot_yama: zaten uygulanmış, atlandı")

from yama_esle import bul, degistir

def bag(kesit, adlar):
    return bul(s, kesit, adlar.split()).groupdict()

def deg(eski, yeni, adlar="", **baglar):
    global s
    s = degistir(s, eski, yeni, adlar.split(), baglar)

# Her yöntemin kendi yerel adları var. Yalnız kullanılan kapsamı taşı.
goz = bag("if(k.d.isin(r.x,sa(r),r.z,-Math.sin(u)", "k r sa u")
saat = bag("dogdu(){let a=this.p,i=fa();", "a i fa")
rast = bag("yetT:i+Q(5,12),alarm:0", "i Q")["Q"]
karar = bag("dusun(a){let i=this.o,t=this.p,e=t.g,s=this.z,r=null", "a i t e s r")
karar.update(bag('let l=i.paket,h=l?.durum==="kurulu"', "l i h"))
hareket = bag("tik(a){let i=this.o,t=this.p,e=t.g,s=fa(),r={ileri:0,yan:0,zipla:!1", "a i t e s fa r")
hareket.update(bag('let n=k?.canli&&!this.kayip&&(this.durum==="catis"', "n k"))
hareket.update(bag("let l=this.duyulan&&s-this.duyulan.t<2.6", "l s"))

deg("yi=[{tep:.62,err:4.4,don:5,fov:.5,kafa:.04,yan:.6,siper:30,bomba:.3,duy:.7,has:.55,ara:1.45,gor:40},{tep:.42,err:3,don:7,fov:.42,kafa:.12,yan:.85,siper:45,bomba:.6,duy:1,has:.75,ara:1.1,gor:55},{tep:.25,err:1.7,don:10,fov:.3,kafa:.3,yan:1,siper:60,bomba:1,duy:1.2,has:1,ara:1,gor:75}]",
    "yi=[{tep:.62,err:4.4,don:5,fov:.5,kafa:.04,yan:.6,siper:30,bomba:.3,duy:.7,has:.55,ara:1.45,gor:40,sprey:1,peek:0,bhop:0},{tep:.34,err:2.4,don:8.5,fov:.36,kafa:.18,yan:.9,siper:45,bomba:.8,duy:1.1,has:.85,ara:1,gor:65,sprey:.75,peek:.5,bhop:.25},{tep:.19,err:1.25,don:12.5,fov:.26,kafa:.4,yan:1,siper:60,bomba:1,duy:1.35,has:1,ara:.85,gor:90,sprey:.5,peek:.9,bhop:.6}]/*PUSU_BOT*/", "yi")

# yeni yöntemler: peek yeri bul
deg("this.zno=t,this.dogdu()}dogdu(){",
    "this.zno=t,this.dogdu()}peekYer(a){let i=this.p.g,t=this.o,e=a.x-i.x,s=a.z-i.z,r=Math.hypot(e,s)||1,k={x:a.x,y:a.y+1.5,z:a.z},n=Math.random()<.5?1:-1;for(let l of[n,-n])for(let h of[.8,1.4,2.1]){let o=-s/r*l,u=e/r*l,d=i.x+o*h,b=i.z+u*h;if(t.d.isin(i.x,i.y+1,i.z,o,0,u,h+.4))break;if(Math.abs(t.d.zemin(d,b,.2,i.y+.6)-i.y)>.5)break;if(t.d.gorur({x:d,y:sa(i),z:b},k))return{dx:o,dz:u,x:a.x,y:a.y,z:a.z,m:h}}return null}dogdu(){", "t", sa=goz["sa"])

# flaş atınca arkanı dön
deg("k.firlat(s,{v:a,k:0,vy:0}),[r.yaw,r.pitch]=B,", "k.firlat(s,{v:a,k:0,vy:0}),[r.yaw,r.pitch]=B,a===\"flas\"&&(this.kacT=fa()+1.75,this.kacY=u+Math.PI),", "k s a r B", fa=saat["fa"], u=bag("return r.yaw=u,r.pitch=d-.15,k.firlat(", "r u d k")["u"])

# sprey kontrolü
deg("Math.min(12,this.atN)*u.atis", "Math.min(12,this.atN)*u.atis*(this.z.sprey||1)", "u")

# kurulu pakette bomba (T: çözene, CT: retake)
deg("if(!i.ayar.yetenek&&this.tgt&&this.kayip&&a-this.gorT>.6",
    "if(i.ayar.mod===\"bomba\"&&i.paket?.durum===\"kurulu\"&&a>this.bombaT&&Math.random()<s.bomba*.6){let o=i.paket,u=Math.hypot(o.x-e.x,o.z-e.z),d=t.takim===i.saldiran;d&&o.cozen&&u>6&&u<28?[\"molo\",\"el\",\"flas\"].some(b=>this.at(b,o.x+Q(-1,1),o.z+Q(-1,1)))||(this.bombaT=a+1.5):!d&&!o.cozen&&!r&&u>9&&u<26&&([\"flas\",\"el\"].some(b=>this.at(b,o.x+Q(-2.5,2.5),o.z+Q(-2.5,2.5)))||(this.bombaT=a+2))}"
    "if(!i.ayar.yetenek&&this.tgt&&this.kayip&&a-this.gorT>.6", "i a", Q=rast, **karar)

# peek kararı (kayıp hedefe köşeden yeniden bak)
deg("if(this.tgt&&this.kayip&&a-this.gorT<4.5&&!h){",
    "if(this.durum===\"peek\"&&this.pk&&a<this.pk.bit)return;this.durum===\"peek\"&&(this.pk=null,this.peekC=a+Q(1.2,2.6));"
    "if(s.peek&&this.tgt&&this.kayip&&a-this.gorT>.35&&a-this.gorT<3&&a>(this.peekC||0)&&!h&&l?.tasiyan!==t.id&&t.can>30&&!t.sarjBit&&Math.random()<s.peek){let o=this.peekYer(this.son);if(o){let u=s.peek>.8&&t.bomb.flas>0&&Math.random()<.3&&a>this.bombaT&&this.at(\"flas\",this.son.x,this.son.z),d=a+(u?1.8:0);this.pk={...o,bas:d,bit:d+o.m/4+Q(.2,.4)*(s.peek>.8?1.3:.9),geri:s.peek<.8},this.durum=\"peek\",this.yol=null;return}this.peekC=a+1}"
    "if(this.tgt&&this.kayip&&a-this.gorT<4.5&&!h){", "a h", Q=rast, **karar)

# peek hareketi
deg("case\"bekle\":this.bak(this.son.x,this.son.z,this.son.y+1.4),r.egil=this.egil;break;",
    "case\"peek\":{let d=this.pk;if(!d){this.durum=\"bekle\";break}this.bak(d.x,d.z,d.y+1.55);if(s>=d.bas){let b=d.geri&&s>d.bas+(d.bit-d.bas)*.55?-1:1;this.yon(r,d.dx*b,d.dz*b)}break}"
    "case\"bekle\":this.bak(this.son.x,this.son.z,this.son.y+1.4),r.egil=this.egil;break;", "r", **hareket)

# flaştan kaçış bakışı + bunny hop
deg("if(this.kirD){let d=this.kirD",
    "this.kacT>s&&!n&&(this.bakY=this.kacY,this.bakP=0);"
    "if(this.z.bhop&&this.durum===\"yuru\"&&!n&&!l&&!this.tgt&&!r.yuru&&this.yol&&this.yi<this.yol.length){s>(this.bhT||0)&&(this.bhT=s+Q(3,6),this.bhOn=Math.random()<this.z.bhop);let d=this.yol[this.yi],b=this.yol[Math.min(this.yol.length-1,this.yi+1)],T=Math.hypot(d.x-e.x,d.z-e.z)+Math.hypot(b.x-d.x,b.z-d.z);this.bhOn&&e.yerde&&T>6&&Math.abs(d.y-e.y)<.4&&(e.yorgun||0)<.3&&(r.zipla=!0)}"
    "if(this.kirD){let d=this.kirD", "d", Q=rast, **hareket)

# alışveriş: Zor daha çok bomba ve AWP
deg("i.para>=5900&&Math.random()<.2?s(\"uzun\")", "i.para>=5900&&Math.random()<(this.zno>1?.3:.2)?s(\"uzun\")", "i s")
# alım sırası: silah → yelek → bombalar → kask (eskiden kask+yelek parayı bitiriyor, bomba hiç alınmıyordu)
deg('s("tam"),s("yelek");for(let k of["flas","sis","el",t==="T"?"molo":"yangin"])i.para>(r?0:900)&&Math.random()<.75&&s(k);s("kit")',
    '(i.para>=1500||Math.random()<.45)&&s("yelek");for(let k of["flas","sis",t==="T"?"molo":"yangin","flas","el"])i.para>(r?0:this.zno?250:900)&&Math.random()<(this.zno>1?.95:this.zno?.85:.6)&&s(k);s("tam");s("kit")', "s k t i r")

# T saldırı öncesi toplanma + bomba evresi her raund (topBit doğunca sıfırlanmıyordu → yalnız ilk raund)
deg("plan:0,yetT:i+Q(5,12),alarm:0})}", "plan:0,yetT:i+Q(5,12),alarm:0,topBit:0})}", "i Q")
# site girişinde art arda sis + flaş + molotof (tek bomba yerine)
deg('siteBomba(a){let i=fa();if(!(i<this.bombaT||Math.random()>this.z.bomba)){for(let t of["flas","sis","molo","yangin"])if(this.at(t,a.m[0]+Q(-3,3),a.m[1]+Q(-3,3)))return;this.bombaT=i+1.5}}',
    'siteBomba(a){let i=fa();if(!(i<this.bombaT||Math.random()>this.z.bomba)){for(let t of["sis","flas","molo","yangin","el"])if(this.at(t,a.m[0]+Q(-3,3),a.m[1]+Q(-3,3))){this.bombaT=i+Q(.6,1.3);return}this.bombaT=i+1.5}}', "a i fa t Q")

# zenginken elindeki SMG/pompalıyı tüfeğe yükselt (Orta/Zor)
deg("let r=Object.keys(i.env).some(k=>q[F[k].tur]===1);", "let r=Object.keys(i.env).some(k=>q[F[k].tur]===1&&!(this.zno&&i.para>=3800&&(F[k].tur===\"smg\"||F[k].tur===\"pompali\")));", "r i k q F")

DOS.write_text(s, encoding="utf-8", newline="\n")
print("bot_yama: botlar güncellendi")

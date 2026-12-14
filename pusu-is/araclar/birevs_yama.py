"""1v2 / 1v3 / 1v4 (2026-12-12, Ömer). Oda ayarı karsi ∈ {0,2,3,4}: yalnız bir takımda insan varsa o takıma bot
eklenmez, karşı takım karsi kadar botla dolar (2 arkadaş + 1v4 seçimi = 2v4). İşaret /*PUSU_1VN*/.
isci.js: varsayılan + doğrulama + bot doldurma. oyun.js: oda kurma ve lobi ayarlarına "Tek başına" satırı.
"""
import re
from pathlib import Path
from yama_esle import AD, degistir
KOK = Path(__file__).resolve().parent.parent.parent
SECENEK = '[[0,"E\\u015Fit"],[2,"1v2"],[3,"1v3"],[4,"1v4"]]'

def yamala(ad, degisler):
    p = KOK / ad; s = p.read_text(encoding="utf-8")
    if "/*PUSU_1VN*/" in s or '("karsi","Tek ba' in s:
        print(f"birevs_yama: {ad} zaten yamalı"); return
    for eski, yeni in degisler:
        adlar = "t a i e r mr J _e re W X wa we".split()
        s = degistir(s, eski, yeni, adlar)
    if ad == "oyun.js":
        # Şablonun içindeki simge ve kart üreticilerine dokunma.
        desen = (rf'let ({AD})=({AD})\.filter\(({AD})=>\3\.takim==={AD}\);'
                 rf'return`<section class="lT t-.{{1,200}}?Math\.max\(({AD})\.boyut,\1\.length\)'
                 rf'.{{1,180}}?Array\.from\(\{{length:Math\.max\(0,\4\.boyut-\1\.length\)\}}')
        ms = list(re.finditer(desen, s))
        if len(ms) != 1:
            raise SystemExit(f"birevs_yama HATA: lobi sütunu {len(ms)} eşleşme")
        m = ms[0]
        takim, liste, _, ayar = m.groups()
        kapasite = (f',pusuBoy={ayar}.karsi&&{ayar}.bot&&'
                    f'!{liste}.some(u=>u.takim==="k")!==!{liste}.some(u=>u.takim==="m")'
                    f'?{takim}.length||{ayar}.karsi:{ayar}.boyut')
        sutun = m[0].replace(ayar+".boyut", "pusuBoy").replace(";return", kapasite+";return")
        s = s[:m.start()] + sutun + s[m.end():]
    return p, s

isler = [
yamala("isci.js", [
    ('gizli:0,talim:"",mvpSes:1},this.ayarla(t)', 'gizli:0,talim:"",mvpSes:1,karsi:0/*PUSU_1VN*/},this.ayarla(t)'),
    ('[0,1,2].includes(a.zorluk)&&(i.zorluk=a.zorluk),', '[0,1,2].includes(a.zorluk)&&(i.zorluk=a.zorluk),[0,2,3,4].includes(a.karsi)&&(i.karsi=a.karsi),'),
    ('a.bot?e:Math.max(1,t[r])', 'a.bot?(a.karsi&&!t.k!==!t.m?t[r]||a.karsi:e):Math.max(1,t[r])'),
]),
yamala("oyun.js", [
    ('${mr("boyut","Tak\\u0131m boyu",J.boyut,[1,2,3,4,5].map(_e=>[_e,_e+"v"+_e]))}',
     '${mr("boyut","Tak\\u0131m boyu",J.boyut,[1,2,3,4,5].map(_e=>[_e,_e+"v"+_e]))}${mr("karsi","Tek ba\\u015F\\u0131na",J.karsi||0,' + SECENEK + ',"Tek ba\\u015F\\u0131nas\\u0131n, kar\\u015F\\u0131 tak\\u0131mda 2-4 bot. Arkada\\u015F\\u0131nla girersen 2v4 olur.")}'),
    ('${re("Tak\\u0131m boyu",W("boyut",[1,2,3,4,5].map(X=>[X,X+"v"+X])))}',
     '${re("Tak\\u0131m boyu",W("boyut",[1,2,3,4,5].map(X=>[X,X+"v"+X])))}${re("Tek ba\\u015F\\u0131na",W("karsi",' + SECENEK + '),"Kar\\u015F\\u0131 tak\\u0131mda 2-4 bot")}'),
    ('<p>${wa[we.mod].ad}, ${we.boyut}v${we.boyut}', '<p>${wa[we.mod].ad}, ${we.karsi&&we.bot?"1v"+we.karsi:we.boyut+"v"+we.boyut}'),
])
]
for islem in isler:
    if islem:
        p, s = islem
        p.write_text(s, encoding="utf-8", newline="\n")
        print(f"birevs_yama: {p.name} tamam")

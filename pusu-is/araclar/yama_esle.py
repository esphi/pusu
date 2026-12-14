"""Minify edilmiş JS kesitlerinde yerel adları bağla, dizeleri ve alan adlarını koru."""
import re

AD = r'[a-zA-Z_$][\w$]*'
TOKEN = re.compile(r'"(?:\\.|[^"\\])*"|(?:(?<![.\w$])|(?<=\.\.\.))' + AD + r'(?![\w$])')

def desen(kesit, adlar):
    parcalar, bilinen, son = [], set(), 0
    for m in TOKEN.finditer(kesit):
        ad = m[0]
        if ad not in adlar:
            continue
        parcalar.append(re.escape(kesit[son:m.start()]))
        parcalar.append(f'(?P={ad})' if ad in bilinen else f'(?P<{ad}>{AD})')
        bilinen.add(ad)
        son = m.end()
    return ''.join(parcalar) + re.escape(kesit[son:])

def bul(s, kesit, adlar):
    ms = list(re.finditer(desen(kesit, adlar), s))
    if len(ms) != 1:
        raise SystemExit(f'Yama hatası: {len(ms)} eşleşme: {kesit[:90]}')
    return ms[0]

def degistir(s, eski, yeni, adlar=(), bag=None):
    m = bul(s, eski, adlar)
    ad = {**(bag or {}), **m.groupdict()}
    ek = TOKEN.sub(lambda t: ad.get(t[0], t[0]), yeni)
    return s[:m.start()] + ek + s[m.end():]

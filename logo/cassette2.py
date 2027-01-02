"""Propuesta C a icono completo. Uso: python logo/cassette2.py -> logo/cassette2.png"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, '..', 'pc')); import icono
S = 1024; K = S / 1024; HECHOS = {}
# carcasa: fondo de icono.py. tinta: piezas oscuras o claras. luz: lo que se ve dentro de la tinta. medio: detalles suaves.
PAL = {'principal': dict(tinta='#0E0E10', luz='#F1F2F4', medio='#A9ACB4', cinta='#3A3B42'), 'negro': dict(tinta='#DADCE2', luz='#0E0E10', medio='#4A4C54', cinta='#9A9CA5')}
def pal(c): return PAL.get(c) or dict(tinta='#FFFFFF', luz=None, medio='#FFFFFF66', cinta='#FFFFFFB0')
def capa(f, color, alfa=1.0):
    m = Image.new('L', (S, S), 0); f(ImageDraw.Draw(m)); return m
class L:
    """Lienzo por capas: pinta con un color o deja ver el fondo (None)."""
    def __init__(s, cual): s.f = np.asarray(icono.fondo(S, cual), 'float32'); s.im = s.f.copy()
    def pon(s, dib, color):
        m = Image.new('L', (S, S), 0); dib(ImageDraw.Draw(m)); a = np.asarray(m, 'float32')[..., None] / 255
        if color is None: s.im = s.im * (1 - a) + s.f * a; return
        if len(color) == 9: a = a * int(color[7:], 16) / 255
        s.im = s.im * (1 - a) + icono.rgb(color[:7]) * a
    def caja(s, x0, y0, x1, y1, r, c): s.pon(lambda d: d.rounded_rectangle([v * K for v in (x0, y0, x1, y1)], r * K, fill=255), c)
    def bola(s, x, y, r, c): s.pon(lambda d: d.ellipse([v * K for v in (x - r, y - r, x + r, y + r)], fill=255), c)
    def aro(s, x, y, r, w, c): s.pon(lambda d: d.ellipse([v * K for v in (x - r, y - r, x + r, y + r)], outline=255, width=int(w * K)), c)
    def poli(s, p, c): s.pon(lambda d: d.polygon([(x * K, y * K) for x, y in p], fill=255), c)
    def dientes(s, x, y, r, c, n=6):
        def f(d):
            for k in range(n):
                t = 2 * math.pi * k / n + math.pi / 2; a, e = math.cos(t), math.sin(t); w = r * .19; q = r * .56
                d.polygon([((x + a * u - e * v) * K, (y + e * u + a * v) * K) for u, v in ((r * 1.04, -w), (r * 1.04, w), (q, w * .8), (q, -w * .8))], fill=255)
        s.pon(f, c)
    def tornillo(s, x, y, r, a, c, dentro):
        s.bola(x, y, r, c); s.poli([(x + math.cos(a) * u - math.sin(a) * v, y + math.sin(a) * u + math.cos(a) * v) for u, v in ((-r * .62, -r * .14), (r * .62, -r * .14), (r * .62, r * .14), (-r * .62, r * .14))], dentro)

def ventana(l, p, y, alto, x0, x1, r, ch, rollo=True):
    """La pieza de la propuesta C: pastilla con dos carretes y la ventanita."""
    cy = y + alto / 2; l.caja(x0, y, x1, y + alto, alto / 2, p['tinta']); a, b = x0 + alto / 2, x1 - alto / 2
    for x in (a, b):
        l.bola(x, cy, r, p['luz'])
        if not ch: l.dientes(x, cy, r, p['tinta'])
    if not ch:
        m = (a + b) / 2; w = (b - a) / 2 - r - 34
        l.caja(m - w, cy - r * .72, m + w, cy + r * .72, 18, p['luz'])
        # la cinta enrollada asoma por la ventanita: más en el carrete izquierdo
        l.pon(lambda d: (d.rounded_rectangle([v * K for v in (m - w, cy - r * .72, m + w, cy + r * .72)], 18 * K, fill=255), d.polygon([(v[0] * K, v[1] * K) for v in [(m + w * .15, cy - r)] + [(a + (m + w * .15 - a) * math.cos(t), cy + (m + w * .15 - a) * math.sin(t)) for t in np.linspace(-.6, .6, 30)] + [(m + w * 2, cy + r), (m + w * 2, cy - r)]], fill=0)), p['cinta'])

def uno(cual, ch):  # el cassette de frente
    l = L(cual); p = pal(cual)
    ventana(l, p, 350 if not ch else 330, 300 if not ch else 340, 120 if not ch else 84, 904 if not ch else 940, 96 if not ch else 104, ch)
    if not ch:
        for k, y in enumerate((196, 248)): l.caja(250, y, 774 - k * 150, y + 24, 12, p['medio'])
        for x, y, a in ((150, 222, .6), (874, 222, 2.2), (150, 800, 1.1), (874, 800, .2)): l.tornillo(x, y, 28, a, p['medio'] if cual != 'principal' else '#8B8E97', None if len(p['medio']) == 9 else (p['luz'] if cual != 'negro' else '#0E0E10'))
    l.poli([(262, 1024), (306, 748), (718, 748), (762, 1024)], p['tinta'])
    if not ch:
        for x, r in ((378, 30), (646, 30), (470, 20), (554, 20)): l.bola(x, 838 if r == 30 else 862, r, p['luz'])
    return l.im
def dos(cual, ch):  # con etiqueta de franjas de lado a lado
    l = L(cual); p = pal(cual); y0 = 150
    fr = {'principal': ['#0E0E10', '#55575F', '#A9ACB4'], 'negro': ['#DADCE2', '#8A8C95', '#4A4C54']}.get(cual, ['#FFFFFF', '#FFFFFF99', '#FFFFFF4D'])
    if not ch:
        for k, c in enumerate(fr): l.caja(-20, 176 + k * 46, 1044, 176 + k * 46 + 30, 0, c)
        for k, c in enumerate(fr): l.caja(-20, 794 - k * 46, 1044, 794 - k * 46 + 30, 0, c)
    else:
        l.caja(-20, 130, 1044, 214, 0, fr[0]); l.caja(-20, 810, 1044, 894, 0, fr[0])
    ventana(l, p, 346 if not ch else 300, 332 if not ch else 424, 92 if not ch else 60, 932 if not ch else 964, 108 if not ch else 126, ch)
    return l.im
def tres(cual, ch):  # acercamiento: los rollos de cinta salen del icono
    l = L(cual); p = pal(cual) if cual in PAL else dict(tinta='#0E0E10', luz='#FFFFFF', cinta='#FFFFFF4A'); a, b, cy = 262, 762, 512
    if not ch:
        l.caja(-20, 132, 1044, 892, 0, p['tinta'])
        for x, R in ((a, 330), (b, 236)):
            l.pon(lambda d: d.rectangle([(0 if x == a else 512) * K, 150 * K, (512 if x == a else 1024) * K, 874 * K], fill=0) or d.ellipse([v * K for v in (x - R, cy - R, x + R, cy + R)], fill=255), p['cinta'])
            for r in range(190, R, 38): l.aro(x, cy, r, 7, p['tinta'])
            l.bola(x, cy, 156, p['tinta'])
    else: l.caja(-20, 240, 1044, 784, 0, p['tinta'])
    for x in (a, b):
        l.bola(x, cy, 122 if not ch else 140, p['luz'])
        if not ch: l.dientes(x, cy, 122, p['tinta'])
    if not ch:
        for k in range(9): x = 112 + k * 100; l.caja(x - 5, 46, x + 5, 46 + (58 if k % 4 == 0 else 34), 5, p['tinta']); l.caja(x - 5, 978 - (58 if k % 4 == 0 else 34), x + 5, 978, 5, p['tinta'])
    return l.im
def sale(f, cual, t, forma='cuadro'):
    ch = t <= 32; k = (f.__name__, cual, ch); n = HECHOS[k] = HECHOS[k] if k in HECHOS else f(cual, ch); q = Image.new('L', (S, S), 0); d = ImageDraw.Draw(q); g = S * (.01 if ch else .035); d.ellipse((g, g, S - g, S - g), fill=255) if forma == 'circulo' else d.rounded_rectangle((g, g, S - g, S - g), radius=S * .22, fill=255)
    return Image.fromarray(np.dstack([n, np.asarray(q, float)]).clip(0, 255).astype('uint8'), 'RGBA').resize((t, t), Image.LANCZOS)
if __name__ == '__main__':
    F = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 34); h = Image.new('RGB', (1200, 1290), '#DCDDE1'); g = ImageDraw.Draw(h)
    for i, (n, f) in enumerate((('C1  Cassette de frente', uno), ('C2  Franjas retro', dos), ('C3  Acercamiento a la cinta', tres))):
        y = 30 + i * 420; g.rounded_rectangle((30, y, 1170, y + 390), 28, fill='#F6F6F8'); g.text((60, y + 16), n, font=F, fill='#111')
        p = sale(f, 'principal', 290); h.paste(p, (56, y + 78), p); x = 380
        for c in ('negro', 'morado', 'azul', 'naranja', 'verde'): p = sale(f, c, 142); h.paste(p, (x, y + 78), p); x += 154
        x = 380
        for fo, t in (('circulo', 112), ('cuadro', 64), ('circulo', 48), ('cuadro', 32), ('cuadro', 24)): p = sale(f, 'principal', t, fo); h.paste(p, (x, y + 246 + (112 - t) // 2), p); x += t + 26
    h.save(os.path.join(AQUI, 'cassette2.png'))

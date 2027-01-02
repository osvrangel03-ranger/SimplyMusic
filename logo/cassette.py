"""Propuestas de icono de cassette para la 1.7.2. Uso: python logo/cassette.py -> logo/cassette.png"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, '..', 'pc')); import icono
S = 2048; K = S / 1024
class M:
    def __init__(s): s.i = Image.new('L', (S, S), 0); s.d = ImageDraw.Draw(s.i)
    def caja(s, x0, y0, x1, y1, r, c=255): s.d.rounded_rectangle([v * K for v in (x0, y0, x1, y1)], r * K, fill=c)
    def bola(s, x, y, r, c=255): s.d.ellipse([v * K for v in (x - r, y - r, x + r, y + r)], fill=c)
    def poli(s, p, c=255): s.d.polygon([(x * K, y * K) for x, y in p], fill=c)
    def trazo(s, p, w, c=255):
        s.d.line([(x * K, y * K) for x, y in p], fill=c, width=int(w * K), joint='curve')
        for x, y in (p[0], p[-1]): s.bola(x, y, w / 2, c)
    def carrete(s, x, y, r, dentado, fondo, diente, n=6, a=.3):
        """Hueco redondo con dientes hacia adentro."""
        s.bola(x, y, r, fondo)
        for k in range(n):
            t = 2 * math.pi * k / n + math.pi / 2; c, e = math.cos(t), math.sin(t); w = r * a / 2 * 1.25
            s.poli([(x + c * r * 1.03 - e * w, y + e * r * 1.03 + c * w), (x + c * r * 1.03 + e * w, y + e * r * 1.03 - c * w), (x + c * dentado + e * w * .8, y + e * dentado - c * w * .8), (x + c * dentado - e * w * .8, y + e * dentado + c * w * .8)], diente)

def a(ch):  # cassette completo
    m = M(); m.caja(192, 300, 832, 724, 62); m.caja(286, 392, 738, 572, 90, 0)
    for x in (376, 648):
        if ch: m.bola(x, 482, 50)
        else: m.bola(x, 482, 62); m.carrete(x, 482, 38, 20, 0, 255)
    m.poli([(352, 724), (384, 640), (640, 640), (672, 724)], 0)
    if not ch: m.poli([(376, 726), (401, 662), (623, 662), (648, 726)])
    return m.i
def b(ch):  # solo contorno: linea gruesa
    m = M(); w = 54 if ch else 44; m.caja(190, 298, 834, 726, 84); m.caja(190 + w, 298 + w, 834 - w, 726 - w, 84 - w + 12, 0)
    for x in (370, 654):
        m.bola(x, 482, 88); m.bola(x, 482, 88 - w, 0)
    m.trazo([(370, 570 - w / 2), (654, 570 - w / 2)], w)
    return m.i
def c(ch):  # acercamiento: dos carretes unidos por la cinta
    m = M(); m.caja(160, 344, 864, 680, 168)
    for x in (328, 696):
        if ch: m.bola(x, 512, 84, 0)
        else: m.carrete(x, 512, 98, 56, 0, 255)
    if not ch: m.caja(470, 440, 554, 584, 20, 0)
    return m.i
def d(ch):  # cassette con reproducir en la ventana
    m = M(); m.caja(192, 300, 832, 724, 62)
    for x in (330, 694):
        if ch: m.bola(x, 490, 62, 0)
        else: m.carrete(x, 490, 72, 42, 0, 255)
    p = [(462, 400), (462, 580), (590, 490)]; m.poli(p, 0); q = Image.new('L', (S, S), 0); m.trazo(p + [p[0], p[1]], 26, 0)
    m.poli([(352, 726), (378, 660), (646, 660), (672, 726)], 0)
    return m.i
OPC = [('A', 'Clásico', a), ('B', 'Línea', b), ('C', 'Carretes', c), ('D', 'Reproducir', d)]
ZOOM = {'A': 1.08, 'B': 1.08, 'C': 1.02, 'D': 1.08}
def dibuja(n, f, tam, cual, forma='cuadro'):
    ch = tam <= 32; base = f(ch); z = ZOOM[n] * (1.12 if ch else 1)
    def mascara(s, zoom, chico=False):
        t = int(s * z); i = base.resize((t, t), Image.LANCZOS); o = Image.new('L', (s, s), 0); o.paste(i, ((s - t) // 2, (s - t) // 2)); return np.asarray(o, float)[..., None] / 255
    icono.mascara = mascara; return icono.dibujar(tam, cual, forma)
if __name__ == '__main__':
    F = lambda t, n=False: ImageFont.truetype('C:/Windows/Fonts/segoeui' + ('b' if n else '') + '.ttf', t)
    W, H = 1200, 1500; h = Image.new('RGB', (W, H), '#E4E5E8'); g = ImageDraw.Draw(h); g.rectangle((600, 0, W, H), fill='#E4E5E8')
    for i, (n, t, f) in enumerate(OPC):
        y = 30 + i * 368; g.rounded_rectangle((30, y, W - 30, y + 340), 28, fill='#F6F6F8'); g.text((60, y + 18), f'{n}  {t}', font=F(34, True), fill='#111')
        x = 60
        p = dibuja(n, f, 240, 'principal'); h.paste(p, (x, y + 76), p); x = 340
        for cual in ('negro', 'morado', 'azul', 'naranja'): p = dibuja(n, f, 132, cual, 'cuadro'); h.paste(p, (x, y + 76), p); x += 150
        x = 340
        for forma, tt in (('circulo', 84), ('cuadro', 64), ('cuadro', 48), ('cuadro', 32), ('cuadro', 24)): p = dibuja(n, f, tt, 'principal', forma); h.paste(p, (x, y + 232 + (84 - tt) // 2), p); x += tt + 26
        g.text((970, y + 250), 'Tamaño chico', font=F(22), fill='#666') if False else None
        # en la barra de notificaciones: una sola tinta, 24 puntos
        g.rounded_rectangle((980, y + 76, 1140, y + 208), 20, fill='#15161A'); mk = f(True).resize((84, 84), Image.LANCZOS); h.paste(Image.new('RGB', (84, 84), 'white'), (1018, y + 90), mk); g.text((1060, y + 190), 'notificación', font=F(18), fill='#AAA', anchor='mm')
    h.save(os.path.join(AQUI, 'cassette.png'))

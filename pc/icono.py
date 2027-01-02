"""Dibuja todos los iconos de SimplyMusic: un cassette visto de frente que ocupa todo el cuadro (propuesta C1, 2027-01-01).

Uso: python pc/icono.py   Requiere Pillow y numpy. Genera:
- pc/icono.ico y pc/icono.png (el principal: piezas negras sobre un cuadro de blanco a gris)
- pc/iconos/*.ico, los que se eligen en el menú de Windows
- los iconos de Android: el principal, los cinco glassy y el negro, que se eligen en el menú del celular
- los trazos ICONO y SELLO de pc/pagina.js, que usan la portada y el menú
- logo/iconos.png, la lámina con todos
"""
import functools, json, math, os, re
import numpy as np
from PIL import Image, ImageDraw
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); RES = os.path.join(RAIZ, 'movil/app/src')

# Cada pieza es una lista de (puntos, signo): +1 pinta y -1 abre un hueco. El cuadro visible va de 0 a 1024.
def bola(x, y, r, g=1): return [[(x + r * math.cos(t), y + r * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 49)[:-1]], g]
def caja(x0, y0, x1, y1, r, g=1): return [[(cx + r * math.cos(t), cy + r * math.sin(t)) for cx, cy, a in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, .5), (x0 + r, y0 + r, 1), (x1 - r, y0 + r, 1.5)) for t in np.linspace(a * math.pi, (a + .5) * math.pi, 13)], g]
def dientes(x, y, r, g=1, n=6):
    """Salen justo del borde del carrete, siguiendo su curva."""
    z = []
    for k in range(n):
        t = 2 * math.pi * k / n + math.pi / 2; w = math.asin(.19); q = r * .56
        z.append([[(x + r * math.cos(t + u), y + r * math.sin(t + u)) for u in np.linspace(-w, w, 7)] + [(x + q * math.cos(t) - v * math.sin(t), y + q * math.sin(t) + v * math.cos(t)) for v in (.15 * r, -.15 * r)], g])
    return z
BASE = [(306 - 44 / 276 * 596, 1344), (306, 748), (718, 748), (718 + 44 / 276 * 596, 1344)] # sigue hasta fuera del cuadro: Android recorta cada icono a su manera
TINTA = [caja(120, 350, 904, 650, 150), *[z for x in (270, 754) for z in (bola(x, 500, 96, -1), *dientes(x, 500, 96))], caja(400, 431, 624, 569, 18, -1), [BASE, 1], *[bola(x, y, r, -1) for x, y, r in ((378, 838, 30), (646, 838, 30), (470, 862, 20), (554, 862, 20))]]
TINTA_CHICA = [caja(84, 340, 940, 670, 165), bola(249, 505, 104, -1), bola(775, 505, 104, -1), [BASE, 1]] # de 32 puntos o menos: los detalles se verían como manchas
def ranura(x, y, r, a): c, s = math.cos(a), math.sin(a); return [[(x + c * u - s * v, y + s * u + c * v) for u, v in ((-r * .62, -r * .14), (r * .62, -r * .14), (r * .62, r * .14), (-r * .62, r * .14))], -1]
DETALLE = [caja(250, 196, 774, 220, 12), caja(250, 248, 624, 272, 12), *[z for x, y, a in ((150, 222, .6), (874, 222, 2.2), (150, 800, 1.1), (874, 800, .2)) for z in (bola(x, y, 28), ranura(x, y, 28, a))]]
_r = 258.8; CINTA = [[[p for p in caja(400, 431, 480, 569, 18)[0] if p[0] < 440] + [(270 + _r * math.cos(t), 500 + _r * math.sin(t)) for t in np.linspace(-math.asin(69 / _r), math.asin(69 / _r), 15)], 1]] # la cinta enrollada asoma por la ventanita
# De una sola tinta, para la portada y las notificaciones: la carcasa llena y lo demás abierto.
SELLO = [caja(0, 0, 1024, 1024, 225), *[[p, -g] for p, g in TINTA if p is not BASE], [[(262, 1030), (306, 748), (718, 748), (762, 1030)], -1]]
SELLO_CHICO = [caja(0, 130, 1024, 894, 150), caja(130, 290, 894, 590, 150, -1), bola(290, 440, 78), bola(734, 440, 78), [[(300, 900), (350, 716), (674, 716), (724, 900)], -1]]

def trazo(l):
    """Un solo trazo con relleno normal (nonzero): los huecos giran al revés."""
    f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'); d = ''
    for p, g in l:
        area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])); p = p if (area > 0) == (g > 0) else p[::-1]
        d += 'M' + 'L'.join(f(x) + ' ' + f(y) for x, y in p) + 'Z'
    return d
def mascara(l, s, zoom=1):
    m = Image.new('L', (s * 2, s * 2), 0); d = ImageDraw.Draw(m); e = s / 512 * zoom
    for p, g in l: d.polygon([(s + (x - 512) * e, s + (y - 512) * e) for x, y in p], fill=255 if g > 0 else 0)
    return np.asarray(m.resize((s, s), Image.BOX), 'float32')[..., None] / 255

rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def rampa(s, a, b, t): return rgb(a) * (1 - t) + rgb(b) * t
def glassy():
    j = open(os.path.join(AQUI, 'interfaz.js'), encoding='utf-8').read(); return {n: re.search(rf"'glassy-{n}': \['[^']+', '([^']+)'", j)[1].split() for n in ('azul', 'verde', 'morado', 'naranja', 'rojo')}
FONDO = ('#FFFFFF', '#C9CBD1'); NEGRO = '#0E0E10'; PLATA = ('#FFFFFF', '#A4A6AE')
# Colores de los detalles y de la cinta, con su opacidad.
SUAVES = {'principal': (('#8B8E97', 1), ('#3A3B42', 1)), 'negro': (('#5A5C65', 1), ('#8A8C95', 1))}; suaves = lambda c: SUAVES.get(c, (('#FFFFFF', .42), ('#FFFFFF', .69)))

def fondo(s, cual):
    y, x = np.mgrid[0:s, 0:s] / s; x, y = x[..., None], y[..., None]
    if cual == 'principal': return rampa(s, *FONDO, (x + y) / 2)
    if cual == 'negro': return np.zeros((s, s, 3)) + rgb(NEGRO)
    c = glassy()[cual]; f = rampa(s, c[0], c[1], y)
    for color, cx, cy, r in ((c[2], .12, .12, .85), (c[3], .95, .95, .8)): k = np.clip(1 - np.hypot(x - cx, y - cy) / r, 0, 1); f = f * (1 - k) + rgb(color) * k
    return f
@functools.lru_cache(None)
def lleno(cual, chico, s=1024):
    """El dibujo sin recortar."""
    f = np.asarray(fondo(s, cual), 'float32'); y = (np.mgrid[0:s, 0:s][0] / s)[..., None]
    if not chico:
        for l, (c, a) in zip((DETALLE, CINTA), suaves(cual)): m = mascara(l, s) * a; f = f * (1 - m) + rgb(c) * m
    n = mascara(TINTA_CHICA if chico else TINTA, s); tinta = rgb(NEGRO) if cual == 'principal' else rampa(s, *PLATA, np.clip((y - .3) / .7, 0, 1)) if cual == 'negro' else rgb('#FFFFFF'); return f * (1 - n) + tinta * n
def dibujar(tam, cual='principal', forma='cuadro'):
    s = 1024; chico = tam <= 32; f = lleno(cual, chico); g = s * (.01 if chico else .035)
    def marco(w):
        q = Image.new('L', (s, s), 0); d = ImageDraw.Draw(q)
        d.ellipse((w, w, s - w, s - w), fill=255) if forma == 'circulo' else d.rounded_rectangle((w, w, s - w, s - w), radius=s * .22 - w + g, fill=255); return np.asarray(q, 'float32')[..., None]
    if cual == 'principal': f = f * (1 - .16 * (1 - marco(g + max(s * .006, s / tam * .8 if chico else 0)) / 255)) # filo gris: el cuadro claro no se pierde sobre un fondo blanco
    return Image.fromarray(np.dstack([f, marco(g)]).clip(0, 255).astype('uint8'), 'RGBA').resize((tam, tam), Image.LANCZOS)

# --- Android. El lienzo mide 108 y se ven los 72 del centro: por eso 1536 puntos, con el dibujo de 1024 corrido 256.
AAPT = 'xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt"'
def lineal(a, b, x1, y1, x2, y2): return f'<gradient android:type="linear" android:startX="{x1}" android:startY="{y1}" android:endX="{x2}" android:endY="{y2}" android:startColor="{a}" android:endColor="{b}" />'
def mancha(c, x, y, r): return f'<gradient android:type="radial" android:centerX="{x}" android:centerY="{y}" android:gradientRadius="{r}" android:startColor="#FF{c[1:]}" android:endColor="#00{c[1:]}" />'
def ruta(d, relleno, sangria='    '): return f'{sangria}<path android:pathData="{d}"' + (f' android:fillColor="{relleno}" />\n' if relleno[0] == '#' else f'><aapt:attr name="android:fillColor">{relleno}</aapt:attr></path>\n')
def vector(dentro, dp=108, lado=1536): return f'<vector {AAPT} android:width="{dp}dp" android:height="{dp}dp" android:viewportWidth="{lado}" android:viewportHeight="{lado}">\n{dentro}</vector>\n'
def piezas(tinta, detalle, cinta):
    """Las tres capas, en el cuadro visible del lienzo de Android."""
    con = lambda c: '#%02X%s' % (round(c[1] * 255), c[0][1:])
    return '    <group android:translateX="256" android:translateY="256">\n' + ruta(trazo(DETALLE), con(detalle), '        ') + ruta(trazo(CINTA), con(cinta), '        ') + ruta(trazo(TINTA), tinta, '        ') + '    </group>\n'
def guardar(donde, texto):
    f = os.path.join(RES, donde); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf-8', newline='\n').write(texto)
def android():
    todo = 'M0 0H1536V1536H0Z'; adaptable = lambda f, n: f'<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@drawable/{f}" /><foreground android:drawable="@drawable/{n}" /><monochrome android:drawable="@drawable/icono_mono" /></adaptive-icon>\n'
    guardar('main/res/drawable/icono_fondo.xml', vector(ruta(todo, lineal(*FONDO, 256, 256, 1280, 1280)))); guardar('main/res/drawable/icono_nota.xml', vector(piezas(NEGRO, *suaves('principal'))))
    guardar('main/res/drawable/icono_mono.xml', vector(piezas('#FFFFFF', *suaves('mono')))); guardar('main/res/drawable/nota.xml', vector('    <group android:translateX="64" android:translateY="64">\n' + ruta(trazo(SELLO_CHICO), '#FFFFFF', '        ') + '    </group>\n', 24, 1152)); guardar('main/res/mipmap-anydpi/icono.xml', adaptable('icono_fondo', 'icono_nota'))
    for n, c in glassy().items():
        guardar(f'celular/res/drawable/icono_fondo_{n}.xml', vector(ruta(todo, lineal(c[0], c[1], 0, 256, 0, 1280)) + ruta(todo, mancha(c[2], 379, 379, 870)) + ruta(todo, mancha(c[3], 1229, 1229, 819)))); guardar(f'celular/res/mipmap-anydpi/icono_{n}.xml', adaptable(f'icono_fondo_{n}', 'icono_mono'))
    guardar('celular/res/drawable/icono_fondo_negro.xml', vector(ruta(todo, NEGRO))); guardar('celular/res/drawable/icono_nota_negro.xml', vector(piezas(lineal(*PLATA, 512, 307, 512, 1024), *suaves('negro')))); guardar('celular/res/mipmap-anydpi/icono_negro.xml', adaptable('icono_fondo_negro', 'icono_nota_negro'))

def lamina():
    v = ['principal', *glassy(), 'negro']; h = Image.new('RGB', (40 + 240 * len(v), 400), '#D9DADD')
    for i, n in enumerate(v):
        for forma, t, y in (('cuadro', 200, 40), ('circulo', 100, 262)): p = dibujar(t, n, forma); h.paste(p, (40 + 240 * i + (100 - t // 2), y), p)
    h.save(os.path.join(RAIZ, 'logo', 'iconos.png'))

if __name__ == '__main__':
    tams = [16, 20, 24, 32, 40, 48, 64, 128, 256]; os.makedirs(os.path.join(AQUI, 'iconos'), exist_ok=True)
    for n in ('principal', *glassy(), 'negro'):
        ims = [dibujar(t, n) for t in tams]; ims[-1].save(os.path.join(AQUI, 'icono.ico' if n == 'principal' else f'iconos/{n}.ico'), sizes=[(t, t) for t in tams], append_images=ims[:-1])
    dibujar(512).save(os.path.join(AQUI, 'icono.png'))
    p = os.path.join(AQUI, 'pagina.js'); s = open(p, encoding='utf-8', newline='').read()
    for clave, valor in (('ICONO', json.dumps({'tinta': trazo(TINTA), 'detalle': trazo(DETALLE), 'cinta': trazo(CINTA)}).replace('"', "'")), ('SELLO', "'" + trazo(SELLO) + "'")):
        s, k = re.subn(rf"(const {clave} = )[^;]*;", lambda m: m[1] + valor + ';', s); assert k == 1, 'pagina.js ya no tiene ' + clave
    open(p, 'w', encoding='utf-8', newline='').write(s); android(); lamina()

"""Dibuja todos los iconos de SimplyMusic a partir de un solo trazo: una corchea con un carrete de cassette como cabeza.

Uso: python pc/icono.py   Requiere Pillow y numpy. Genera:
- pc/icono.ico y pc/icono.png (el principal: símbolo negro sobre un cuadro de blanco a gris)
- pc/iconos/*.ico, los que se eligen en el menú de Windows
- los iconos de Android: el principal, los cinco glassy y el negro, que se eligen en el menú del celular
- el trazo NOTA de pc/pagina.js, que usan la portada y el menú
- logo/iconos.png, la lámina con todos
"""
import math, os, re
import numpy as np
from PIL import Image, ImageDraw
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); RES = os.path.join(RAIZ, 'movil/app/src')
CX, CY, R = 430, 650, 150  # carrete
PALO = [('M', 510, 570), ('L', 510, 234), ('Q', 510, 212, 532, 212), ('L', 560, 212), ('Q', 579, 212, 581, 232), ('C', 590, 322, 704, 352, 704, 444), ('C', 704, 488, 697, 516, 689, 535),
        ('Q', 680, 547, 675, 531), ('C', 664, 454, 644, 398, 580, 376), ('L', 580, 650), ('L', 545, 650)]

def giro(x, y, a): c, s = math.cos(a), math.sin(a); return CX + x * c - y * s, CY + x * s + y * c
def dientes(h, n=6, ancho=34, largo=39):
    return [[giro(x, y, 2 * math.pi * k / n) for x, y in ((-ancho / 2, -h - 4), (ancho / 2, -h - 4), (ancho / 2, largo - h - 6), (ancho / 2 - 6, largo - h), (6 - ancho / 2, largo - h), (-ancho / 2, largo - h - 6))] for k in range(n)]
HUECO = 84

def trazo():
    """Un solo trazo con relleno normal (nonzero): el hueco del carrete gira al revés."""
    f = lambda *v: ' '.join(f'{x:.1f}'.rstrip('0').rstrip('.') for x in v)
    d = ''.join(o[0] + f(*o[1:]) for o in PALO) + 'Z'
    d += f'M{f(CX - R, CY)}A{R} {R} 0 0 1 {f(CX + R, CY)}A{R} {R} 0 0 1 {f(CX - R, CY)}Z' + f'M{f(CX - HUECO, CY)}A{HUECO} {HUECO} 0 0 0 {f(CX + HUECO, CY)}A{HUECO} {HUECO} 0 0 0 {f(CX - HUECO, CY)}Z'
    return d + ''.join('M' + 'L'.join(f(*p) for p in q) + 'Z' for q in dientes(HUECO))

def contorno():
    p, x, y = [], 0, 0
    for o in PALO:
        v = o[1:]; t = np.linspace(0, 1, 40)[1:]
        if o[0] in 'ML': p.append(v)
        elif o[0] == 'Q': p += [((1 - k) ** 2 * x + 2 * (1 - k) * k * v[0] + k * k * v[2], (1 - k) ** 2 * y + 2 * (1 - k) * k * v[1] + k * k * v[3]) for k in t]
        else: p += [tuple((1 - k) ** 3 * a + 3 * (1 - k) ** 2 * k * v[i] + 3 * (1 - k) * k * k * v[i + 2] + k ** 3 * v[i + 4] for i, a in enumerate((x, y))) for k in t]
        x, y = p[-1]
    return p

def mascara(s, zoom, chico=False):
    """El símbolo centrado en un lienzo de s puntos. En chico el hueco va liso: los dientes se verían como una mancha."""
    m = Image.new('L', (s, s), 0); d = ImageDraw.Draw(m); e = s / 1024 * zoom; q = lambda x, y: (s / 2 + (x - 492) * e, s / 2 + (y - 506) * e)
    bola = lambda r, c: d.ellipse([*q(CX - r, CY - r), *q(CX + r, CY + r)], fill=c)
    d.polygon([q(*p) for p in contorno()], fill=255); bola(R, 255); bola(66 if chico else HUECO, 0)
    if not chico:
        for g in dientes(HUECO): d.polygon([q(*p) for p in g], fill=255)
    return np.asarray(m, float)[..., None] / 255

rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def rampa(s, a, b, t): return rgb(a) * (1 - t) + rgb(b) * t
def glassy():
    j = open(os.path.join(AQUI, 'interfaz.js'), encoding='utf-8').read(); return {n: re.search(rf"'glassy-{n}': \['[^']+', '([^']+)'", j)[1].split() for n in ('azul', 'verde', 'morado', 'naranja', 'rojo')}
FONDO = ('#FFFFFF', '#C9CBD1'); NEGRO = '#0E0E10'; PLATA = ('#FFFFFF', '#8E9098')

def fondo(s, cual):
    y, x = np.mgrid[0:s, 0:s] / s; x, y = x[..., None], y[..., None]
    if cual == 'principal': return rampa(s, *FONDO, (x + y) / 2)
    if cual == 'negro': return np.zeros((s, s, 3)) + rgb(NEGRO)
    c = glassy()[cual]; f = rampa(s, c[0], c[1], y)
    for color, cx, cy, r in ((c[2], .12, .12, .85), (c[3], .95, .95, .8)): k = np.clip(1 - np.hypot(x - cx, y - cy) / r, 0, 1); f = f * (1 - k) + rgb(color) * k
    return f
def dibujar(tam, cual='principal', forma='cuadro'):
    s = max(1024, tam * 2) if tam > 64 else tam * 16; chico = tam <= 32; f = fondo(s, cual); y = (np.mgrid[0:s, 0:s][0] / s)[..., None]
    n = mascara(s, 1.3 if chico else 1.12, chico); tinta = rgb(NEGRO) if cual == 'principal' else rampa(s, *PLATA, np.clip((y - .17) / .66, 0, 1)) if cual == 'negro' else rgb('#FFFFFF')
    q = Image.new('L', (s, s), 0); g = s * (.01 if chico else .035); d = ImageDraw.Draw(q)
    d.ellipse((g, g, s - g, s - g), fill=255) if forma == 'circulo' else d.rounded_rectangle((g, g, s - g, s - g), radius=s * .22, fill=255); q = np.asarray(q, float)[..., None]
    if cual == 'principal': # filo gris: el cuadro claro no se pierde sobre un fondo blanco
        i = Image.new('L', (s, s), 0); w = g + max(s * .006, s / tam * .8 if chico else 0); d = ImageDraw.Draw(i)
        d.ellipse((w, w, s - w, s - w), fill=255) if forma == 'circulo' else d.rounded_rectangle((w, w, s - w, s - w), radius=s * .22 - w + g, fill=255); f = f * (1 - .16 * (1 - np.asarray(i, float)[..., None] / 255))
    return Image.fromarray(np.dstack([f * (1 - n) + tinta * n, q]).clip(0, 255).astype('uint8'), 'RGBA').resize((tam, tam), Image.LANCZOS)

# --- Android. El lienzo mide 108 y se ven los 72 del centro: por eso 1536 puntos, con el dibujo de 1024 corrido 256.
AAPT = 'xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt"'
def lineal(a, b, x1, y1, x2, y2): return f'<gradient android:type="linear" android:startX="{x1}" android:startY="{y1}" android:endX="{x2}" android:endY="{y2}" android:startColor="{a}" android:endColor="{b}" />'
def mancha(c, x, y, r): return f'<gradient android:type="radial" android:centerX="{x}" android:centerY="{y}" android:gradientRadius="{r}" android:startColor="#FF{c[1:]}" android:endColor="#00{c[1:]}" />'
def ruta(d, relleno, sangria='    '): return f'{sangria}<path android:pathData="{d}"' + (f' android:fillColor="{relleno}" />\n' if relleno[0] == '#' else f'><aapt:attr name="android:fillColor">{relleno}</aapt:attr></path>\n')
def vector(dentro, dp=108, lado=1536): return f'<vector {AAPT} android:width="{dp}dp" android:height="{dp}dp" android:viewportWidth="{lado}" android:viewportHeight="{lado}">\n{dentro}</vector>\n'
def simbolo(relleno, zoom=1.12, lado=1536): return f'    <group android:translateX="{lado / 2 - 492 * zoom:.1f}" android:translateY="{lado / 2 - 506 * zoom:.1f}" android:scaleX="{zoom}" android:scaleY="{zoom}">\n{ruta(trazo(), relleno, "        ")}    </group>\n'
def guardar(donde, texto):
    f = os.path.join(RES, donde); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf-8', newline='\n').write(texto)
def android():
    todo = 'M0 0H1536V1536H0Z'; adaptable = lambda f, n: f'<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@drawable/{f}" /><foreground android:drawable="@drawable/{n}" /><monochrome android:drawable="@drawable/icono_mono" /></adaptive-icon>\n'
    guardar('main/res/drawable/icono_fondo.xml', vector(ruta(todo, lineal(*FONDO, 256, 256, 1280, 1280)))); guardar('main/res/drawable/icono_nota.xml', vector(simbolo(NEGRO)))
    guardar('main/res/drawable/icono_mono.xml', vector(simbolo('#FFFFFF'))); guardar('main/res/drawable/nota.xml', vector(simbolo('#FFFFFF', 1, 640), 24, 640)); guardar('main/res/mipmap-anydpi/icono.xml', adaptable('icono_fondo', 'icono_nota'))
    for n, c in glassy().items():
        guardar(f'celular/res/drawable/icono_fondo_{n}.xml', vector(ruta(todo, lineal(c[0], c[1], 0, 256, 0, 1280)) + ruta(todo, mancha(c[2], 379, 379, 870)) + ruta(todo, mancha(c[3], 1229, 1229, 819)))); guardar(f'celular/res/mipmap-anydpi/icono_{n}.xml', adaptable(f'icono_fondo_{n}', 'icono_mono'))
    guardar('celular/res/drawable/icono_fondo_negro.xml', vector(ruta(todo, NEGRO))); guardar('celular/res/drawable/icono_nota_negro.xml', vector(simbolo(lineal(*PLATA, 492, 212, 492, 800)))); guardar('celular/res/mipmap-anydpi/icono_negro.xml', adaptable('icono_fondo_negro', 'icono_nota_negro'))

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
    p = os.path.join(AQUI, 'pagina.js'); s = open(p, encoding='utf-8', newline='').read(); s, k = re.subn(r"(NOTA = ')[^']*'", lambda m: m[1] + trazo() + "'", s); assert k == 1, 'pagina.js ya no tiene NOTA'
    open(p, 'w', encoding='utf-8', newline='').write(s); android(); lamina()

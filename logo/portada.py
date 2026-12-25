# Saca el contorno suavizado de la corchea para la portada (pc/pagina.js). Requiere Pillow, numpy y opencv.
# Uso: python logo/portada.py [suavizado]   Imprime el trazo SVG, en las coordenadas originales de la nota.
import os, sys, numpy as np, cv2
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pc'))
import icono
K = icono.K; r = float(sys.argv[1]) if len(sys.argv) > 1 else 9
m = Image.fromarray((icono.nota(1, 0) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r * K))
c = max(cv2.findContours((np.asarray(m) > 118).astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0, :].astype(float)
t = np.hypot(*np.diff(np.vstack([c, c[:1]]), axis=0).T).cumsum(); q = np.linspace(0, t[-1], 96, endpoint=False)
k = np.ones(9) / 9; s = [np.convolve(np.r_[c[-4:, i], c[:, i], c[:4, i]], k, 'valid') for i in (0, 1)]
p = np.c_[np.interp(q, t, s[0]), np.interp(q, t, s[1])] / K + [503 - 512, 514 - 512]
n = lambda v: f'{v[0]:.1f} {v[1]:.1f}'; med = (p + np.roll(p, -1, 0)) / 2
print('M' + n(med[-1]) + ''.join(f'Q{n(p[i])} {n(med[i])}' for i in range(len(p))) + 'Z')

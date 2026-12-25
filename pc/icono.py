# Dibuja el icono de SimplyMusic: cuadrado blanco redondeado con una corchea negra hundida. Requiere Pillow y numpy.
# En 32 px o menos va sin efectos y con la nota más gruesa. Otros acabados: 'relieve' y 'textura'.
import os
import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
N=1024;K=2;S=N*K
def bz(a,b,c,d,n=80): return [tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i] for i in (0,1)) for t in (k/n for k in range(n+1))]
def bl(m,r): return np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r*K)),float)/255
def nota(z,g):
    m=Image.new('L',(S,S),0); d=ImageDraw.Draw(m); p=lambda x,y:((512+(x-503)*z)*K,(512+(y-514)*z)*K)
    a=math.radians(-20); rx,ry=112+g,86+g
    ex=math.hypot(rx*math.cos(a),ry*math.sin(a)); R=538; cx=R-ex; cy=676
    w=42+g
    d.polygon([p(R-w,262),p(R,262),p(R,cy),p(R-w,cy)],fill=255)
    d.polygon([p(*q) for q in bz((R-6,262),(R+14,372),(716,410),(668,590))+bz((668,590),(676,500),(620,450+g),(R-6,428+g))],fill=255)
    m=m.filter(ImageFilter.GaussianBlur(7*K)).point(lambda q:255 if q>127 else 0); d=ImageDraw.Draw(m)
    d.polygon([p(cx+rx*math.cos(t)*math.cos(a)-ry*math.sin(t)*math.sin(a),cy+rx*math.cos(t)*math.sin(a)+ry*math.sin(t)*math.cos(a)) for t in [i*math.pi/90 for i in range(180)]],fill=255)
    return np.asarray(m,float)/255
Y,X=np.mgrid[0:S,0:S]/S
def dibujar(tam, v='hundido'):
    ch=tam<=32; q=Image.new('L',(S,S),0); g=(16 if ch else 40)*K
    ImageDraw.Draw(q).rounded_rectangle((g,g,S-g,S-g),radius=224*K,fill=255); q=np.asarray(q,float)/255
    n=nota(1.22 if ch else 1.08,12 if ch else 0)
    base=1-.13*(X*.35+Y*.65)                        # luz desde arriba a la izquierda
    if ch: base=1-.06*Y
    f=np.repeat(base[...,None],3,2)
    borde=np.clip(q-bl(q,9),0,1); f-= (borde*(.15+.55*Y))[...,None]*.5   # canto
    if ch: f-=(np.clip(q-bl(q,14),0,1)*.35)[...,None]
    if v=='textura' and not ch:
        r=np.random.default_rng(3).normal(0,1,(S//2,S//2)); r=np.asarray(Image.fromarray(r.astype('float32')).resize((S,S),Image.BICUBIC)); f+=(r*.022)[...,None]
    sh=lambda dx,dy,r:np.roll(bl(n,r),(dy*K,dx*K),(0,1))
    if not ch:
        if v=='hundido':
            f+=(np.clip(sh(5,7,4)-n,0,1)*.35)[...,None]                 # filo iluminado abajo
        else: f*=(1-.26*sh(10,20,16)-.12*sh(4,8,5))[...,None]            # sombra suave
    h=bl(n,16); gy,gx=np.gradient(h); luz=-(gx*.6+gy*.8)*S/ -12      # relieve
    tinta=np.full((S,S),.055)
    if not ch:
        if v=='hundido': tinta=.05+.10*Y-.0*luz+.0; tinta=tinta*(1-.8*np.clip(1-sh(8,12,9),0,1))
        else: tinta=np.clip(.075+.14*(1-Y)*(1-X*.4)+np.clip(luz*.10,-.05,.34),.02,.55)
        if v=='textura': tinta=np.clip(tinta+r*.018,0,1)
    f=f*(1-n[...,None])+tinta[...,None]*n[...,None]
    o=np.dstack([np.clip(f,0,1),q]); return Image.fromarray((o*255).astype('uint8'),'RGBA').resize((tam,tam),Image.LANCZOS)
if __name__ == '__main__':
    aqui = os.path.dirname(os.path.abspath(__file__)); tams = [16, 20, 24, 32, 40, 48, 64, 128, 256]; ims = [dibujar(t) for t in tams]
    ims[-1].save(os.path.join(aqui, 'icono.ico'), sizes=[(t, t) for t in tams], append_images=ims[:-1])
    dibujar(512).save(os.path.join(aqui, 'icono.png'))

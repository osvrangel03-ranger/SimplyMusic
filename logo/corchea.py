import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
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
def dib(v,tam):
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
if __name__=='__main__':
    W=Image.new('RGB',(1290,730),(128,128,128)); d=ImageDraw.Draw(W); d.rectangle((0,500,1290,615),fill=(28,28,28)); d.rectangle((0,615,1290,730),fill=(238,238,238)); F=ImageFont.truetype('arial.ttf',36)
    for i,v in enumerate(('relieve','textura','hundido')):
        x=30+i*425; b=dib(v,380); W.paste(b,(x,80),b); d.text((x+180,22),str(i+1),font=F,fill='white')
        T=[dib(v,s) for s in (64,48,32,24,16)]
        for y in (525,640):
            qx=x
            for t in T: W.paste(t,(qx,y+32-t.width//2),t); qx+=t.width+20
    W.save('corchea.png')

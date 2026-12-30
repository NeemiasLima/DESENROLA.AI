"""Texturas PBR procedurais (repetíveis) da AURIX. Uso: python3 scripts/build_textures.py <saida>"""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as gf, map_coordinates
O=sys.argv[1];N=1024;rng=np.random.default_rng(7)
def noise(beta,seed,ax=1.,ay=1.,n=N,lo=0):
    r=np.random.default_rng(seed);f=np.fft.fft2(r.standard_normal((n,n)));fy=np.fft.fftfreq(n)[:,None]*n*ay;fx=np.fft.fftfreq(n)[None]*n*ax;k=np.sqrt(fx**2+fy**2);k[0,0]=1
    a=k**(-beta/2);a[k<lo]=0;a[0,0]=0;x=np.real(np.fft.ifft2(f*a));x-=x.mean();return x/x.std()
def norm(h,s):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s;n=np.dstack([-dx,dy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return ((n*.5+.5)*255).astype(np.uint8)
def save(n,a,q=84): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'{O}/{n}.webp',quality=q,method=6)
def col(base,l): return np.array(base,float)[None,None]*l[...,None]
def pits(n,seed,r0=1,r1=4):
    r=np.random.default_rng(seed);im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im)
    for _ in range(n):
        x,y=r.integers(0,N,2);q=r.uniform(r0,r1)
        for ox in(-N,0,N):
            for oy in(-N,0,N): d.ellipse([x-q+ox,y-q*.8+oy,x+q+ox,y+q*.8+oy],fill=int(r.uniform(90,255)))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(.6)),float)/255
# concreto moldado (parede/pilar/laje)
m=noise(2.6,1);f=noise(1.1,2);st=noise(2.2,3,ax=1,ay=.12);p=pits(420,4,.8,3.6)
l=1+.055*m+.028*f+.035*st-.32*p
save('concrete_c',col([150,148,143],l)+np.dstack([m*2.5,m*1.2,-m*1.5]));h=.5*gf(f,.8)+.5*m-3.2*p;save('concrete_n',norm(h,.55),88);save('concrete_r',np.clip(205+14*m+9*f+30*p,0,255),70)
# piso de laje alisada, com poeira e manchas
m=noise(3.,11);f=noise(1.3,12);w=np.clip(noise(2.4,13)-1.05,0,1.2);sw=noise(1.8,14,ax=.25,ay=1)
l=1+.075*m+.025*f+.03*sw-.13*w;save('slab_c',col([158,154,146],l)+np.dstack([m*3,m*1.5,-m*2]));save('slab_n',norm(.35*f+.4*m,.35),86);save('slab_r',np.clip(190+22*m-40*w,60,255),70)
# solo de canteiro com marcas de esteira
m=noise(2.5,21);f=noise(1.2,22);g=noise(.7,23);d=.6*m+.45*f+.2*g;tr=np.zeros((N,N));yy,xx=np.mgrid[0:N,0:N]
for c in(210,330,700,820):
    c2=c+22*np.sin(yy/N*2*np.pi+c);b=np.clip(1-np.abs(xx-c2)/30,0,1)**.5;tr+=b*(.55+.45*np.sign(np.sin(yy/N*2*np.pi*46)))
h=d-.55*tr*(.6+.4*np.clip(m,-1,1));l=1+.13*d-.10*tr
save('soil_c',col([126,99,74],l)+np.dstack([m*5,m*3,m*1]));save('soil_n',norm(h,1.0),84);save('soil_r',np.clip(228+8*d-18*tr,0,255),70)
# asfalto
f=noise(.35,31);m=noise(2.7,32);save('asphalt_c',col([66,66,68],1+.17*f+.08*m));save('asphalt_n',norm(gf(f,.7),.9),80);save('asphalt_r',np.clip(218+12*m,0,255),70)
# drywall cru com juntas e massa (cobre 4.8 x 2.4 m)
W,H=1024,512;m=noise(2.6,41)[:H];f=noise(1.,42)[:H];b=np.ones((H,W));im=Image.new('L',(W,H),0);dr=ImageDraw.Draw(im);r=np.random.default_rng(5)
for x in(0,256,512,768,1024): dr.rectangle([x-17,0,x+17,H],fill=255)
for x in range(0,1025,128):
    for y in range(14,H,46): dr.ellipse([x-6,y-6,x+6,y+6],fill=235)
mud=np.asarray(im,float)/255;e=noise(2.2,43)[:H];yy,xx=np.mgrid[0:H,0:W].astype(float);mud=map_coordinates(mud,[yy+e*1.6,xx+e*5],order=1,mode='wrap');mud=np.clip(gf(mud,1.6)*1.15,0,1)*(0.86+.1*np.clip(f[:H],-1,1))
pap=col([176,174,164],1+.018*m+.012*f);mu=col([226,224,217],1+.012*m);save('drywall_c',pap*(1-mud[...,None])+mu*mud[...,None])
# carvalho: 8 variações de tábua empilhadas (512 x 128 cada)
rows=[]
for i in range(8):
    g1=noise(2.3,60+i,ax=6,ay=.22);g2=noise(1.2,80+i,ax=10,ay=.35);yy,xx=np.mgrid[0:128,0:1024].astype(float);warp=noise(3.2,90+i)[:128]*9
    ring=np.sin((yy+warp+18*np.sin(xx/1024*2*np.pi+i))*.22+i)*.5;l=1+.045*g1[:128]+.035*g2[:128]+.05*ring;t=[1,.94,1.05,.98,1.03,.9,1.01,.96][i];rows.append(col([187*t,148*t,106*t],l)+np.dstack([ring*3,ring*1,-ring*2]))
o=np.vstack(rows);save('oak_c',o,86)
# compensado de forma
g1=noise(2.2,71,ax=5,ay=.2);g2=noise(1.1,72,ax=8,ay=.3);save('ply_c',col([164,112,68],1+.07*g1+.045*g2+.06*noise(2.8,73)))
# folhagem (atlas alfa)
n=512;im=Image.new('RGBA',(n,n),(70,88,42,0));d=ImageDraw.Draw(im);r=np.random.default_rng(3)
for _ in range(620):
    a=r.uniform(0,2*np.pi);q=np.sqrt(r.uniform(0,1))*205;x,y=n/2+q*np.cos(a),n/2+q*np.sin(a);L=r.uniform(16,30);w=L*.36;t=r.uniform(0,np.pi*2);c=np.array([86,108,48])*r.uniform(.5,1.35)+r.uniform(-9,9,3)
    pts=[(x+u*np.cos(t)-v*np.sin(t),y+u*np.sin(t)+v*np.cos(t)) for u,v in[(-L/2,0),(-L*.2,w*.42),(L*.12,w*.4),(L/2,0),(L*.12,-w*.4),(-L*.2,-w*.42)]];d.polygon(pts,fill=tuple(np.clip(c,0,255).astype(int))+(255,))
im.save(f'{O}/leaves.webp',quality=88,method=6)

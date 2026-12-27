# Recorte por croma verde + descontaminação. uso: chave.py entrada saida
import sys
import numpy as np
from PIL import Image, ImageFilter
im=Image.open(sys.argv[1]).convert('RGB'); a=np.asarray(im).astype(np.float32); R,G,B=a[...,0],a[...,1],a[...,2]
bg=np.median(np.concatenate([a[:40].reshape(-1,3),a[:300,:30].reshape(-1,3),a[:300,-30:].reshape(-1,3)]),0); print('fundo',bg)
kb=bg[1]-max(bg[0],bg[2]); k=(G-np.maximum(R,B))/kb          # 1 no fundo, <=0 no sujeito
def ss(p,q,x): t=np.clip((x-p)/(q-p),0,1); return t*t*(3-2*t)
al=1-ss(.04,.72,k)
prot=np.zeros(al.shape,np.float32)
if len(sys.argv)>3:   # opcional: x0,y0,x1,y1 do pote; ali dentro nada some nem muda de cor. Com "inteiro", o retângulo todo é do pote
    from PIL import ImageDraw
    x0,y0,x1,y1=[float(v) for v in sys.argv[3].split(',')]; w=x1-x0; h=y1-y0; q=4; m=Image.new('L',(im.width*q,im.height*q)); d=ImageDraw.Draw(m)
    d.rounded_rectangle([(x0+w*.035)*q,y0*q,(x1-w*.035)*q,(y0+h*.21)*q],w*.05*q,fill=255); d.rounded_rectangle([x0*q,(y0+h*.185)*q,x1*q,y1*q],w*.11*q,fill=255)
    prot=np.asarray(m.resize(im.size,1).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32)/255
    if 'inteiro' not in sys.argv: prot*=ss(26,48,np.sqrt(((a-bg)**2).sum(-1)))   # menos onde é mesmo o fundo
    prot=np.asarray(Image.fromarray((prot*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32)/255; al=np.maximum(al,prot)
al8=Image.fromarray((al*255).astype(np.uint8)); 
# corpo sólido: tapa furos internos longe da borda
bl=np.asarray(al8.filter(ImageFilter.GaussianBlur(14))).astype(np.float32)/255; al=np.maximum(al,ss(.965,.998,bl)); al*=ss(.05,.16,np.asarray(al8.filter(ImageFilter.GaussianBlur(9))).astype(np.float32)/255)   # e some com fiapos soltos
# cor sem fundo: C=(I-(1-a)bg)/a e trava de verde
A=np.clip(al,.06,1)[...,None]; c=(a-(1-A)*bg)/A; lim=np.maximum(c[...,0],c[...,2])
esp=c[...,1]>lim; c[...,1]=np.where(esp,lim*.9+c[...,1]*.0,c[...,1]); c=np.clip(c,0,255)
# fios da borda: tira o esverdeado que sobra do fundo
lum=c.mean(-1); solto=(1-ss(.93,.999,al))*1.0; esc=(1-ss(70,120,lum)); neutro=ss(-14,4,c[...,1]-c[...,0]*.86)
alvo=np.dstack([lum*1.22+6,lum*.86+2,lum*.80+2]); w=(np.maximum(solto,esc*neutro)*esc)[...,None]; c=c*(1-w)+alvo*w
cl=(solto*(1-esc))[...,None]; lim2=np.dstack([c[...,0],np.minimum(c[...,1],c[...,0]*.72+6),np.minimum(c[...,2],c[...,0]*.6+6)]); c=c*(1-cl)+lim2*cl
# contorno claro (ruivo, pele): onde ainda há verde, usa a cor de dentro
perto=1-ss(.90,.995,bl); verde=ss(-.10,.06,(c[...,1]-c[...,0]*.74)/(c[...,0]+20))*perto*(1-esc)*(1-ss(150,190,c[...,1]))
ok=al*(1-verde)*(1-perto*.8); blr=lambda x: np.asarray(Image.fromarray(x.clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(12))).astype(np.float32)
den=blr(ok*255)[...,None]/255; dentro=np.dstack([blr(c[...,i]*ok) for i in range(3)])/np.maximum(den,.01); v=(verde*np.clip(den[...,0]*20,0,1))[...,None]; c=c*(1-v)+np.clip(dentro*(.75+.25*lum[...,None]/np.maximum(dentro.mean(-1,keepdims=True),30)),0,255)*v
# borda quase transparente puxa a cor de dentro
ins=np.asarray(Image.fromarray((np.dstack([c*al[...,None]/1,al*255])).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32)
fill=ins[...,:3]/np.maximum(ins[...,3:4]/255,.02); w=ss(.0,.45,al)[...,None]; c=c*w+np.clip(fill,0,255)*(1-w)
c=c*(1-prot[...,None])+a*prot[...,None]; al=np.maximum(al,prot); al[al<.03]=0
Image.fromarray(np.dstack([c,al*255]).clip(0,255).astype(np.uint8)).save(sys.argv[2])

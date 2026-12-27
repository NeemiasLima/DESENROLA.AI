"""Cola o rótulo original sobre o pote da foto, com a luz da própria foto. Dedos e contorno ficam como estão.
uso: python corrigir-rotulo.py <foto> <pote-do-blender.png> <x0,y0,x1,y1 do pote na foto> <saida> [margens esq,topo,dir,base em fração]"""
import sys
import numpy as np
from PIL import Image, ImageFilter
foto, pote, caixa, saida = sys.argv[1:5]; mg = [float(v) for v in (sys.argv[5] if len(sys.argv) > 5 else '.07,.285,.08,.10').split(',')]
im = Image.open(foto).convert('RGB'); x0, y0, x1, y1 = [round(float(v)) for v in caixa.split(',')]; w, h = x1 - x0, y1 - y0
p = Image.open(pote).convert('RGBA'); p = p.crop(p.split()[3].point(lambda v: 255 if v > 8 else 0).getbbox()).resize((w, h), 3).convert('RGB')
a = np.asarray(im.crop((x0, y0, x1, y1))).astype(np.float32); b = np.asarray(p).astype(np.float32)
bl = lambda x, r: np.stack([np.asarray(Image.fromarray(x[..., c].clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) for c in range(3)], -1)
la, lb = bl(a, w * .10).mean(-1, keepdims=True), bl(b, w * .10).mean(-1, keepdims=True); g = np.clip((la + 12) / (lb + 12), .7, 1.4);   # só a luz, sem mudar as cores
c = np.clip(b * g, 0, 255)
yy, xx = np.mgrid[0:h, 0:w]; f = w * .035; s = lambda v: np.clip(v / f + .5, 0, 1); m = s(xx - mg[0]*w) * s((1 - mg[2])*w - xx) * s(yy - mg[1]*h) * s((1 - mg[3])*h - yy); m = (m * m * (3 - 2 * m))[..., None]
im.paste(Image.fromarray((a * (1 - m) + c * m).astype(np.uint8)), (x0, y0)); im.save(saida)

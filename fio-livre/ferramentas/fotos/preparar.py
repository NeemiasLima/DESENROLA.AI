"""Gera modelo.webp, modelo-mapa.webp (onde o cabelo pode balançar) e trio.webp a partir dos recortes.
uso: python preparar.py <modelo-recorte.png> <trio-recorte.png> <assets/img>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
m, t, sai = sys.argv[1:4]
def ss(p, q, x): u = np.clip((x - p) / (q - p), 0, 1); return u * u * (3 - 2 * u)
im = Image.open(m).convert('RGBA').resize((1600, 1200), 3); a = np.asarray(im).astype(np.float32); R, G, B, A = [a[..., i] for i in range(4)]
rosa = ss(1.35, 1.9, R / (G + 8)) * ss(1.15, 1.5, B / (G + 8)) * ss(35, 70, R) * (A > 120)      # realça as mechas rosa
rosa[int(1200 * .60):, int(1600 * .40):int(1600 * .60)] = 0
bo = np.dstack([R * 1.75 + 30, G * 1.0, B * 1.55 + 14]); k = rosa[..., None] * .8; a[..., :3] = np.clip(a[..., :3] * (1 - k) + bo * k, 0, 255)
im = Image.fromarray(a.astype(np.uint8)); im.save(f'{sai}/modelo.webp', quality=88, method=6)
lum = (R + G + B) / 3; pele = ss(110, 150, lum) * (1 - rosa) * (A > 60); blur = lambda x, r: np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
pele = ss(.35, .75, blur(pele, 6)); yy, xx = np.mgrid[0:1200, 0:1600]; d = np.hypot((xx / 1600 - .495) * 1.33, (yy / 1200 - .76))
w = blur((A > 40) * (1 - pele), 26) * ss(.17, .62, d) * (1 - blur(pele, 14)); w *= 1 - ss(.93, 1, yy / 1200) * .7
Image.fromarray((np.clip(w * 1.15, 0, 1) * 255).astype(np.uint8)).resize((400, 300), 3).filter(ImageFilter.GaussianBlur(3)).save(f'{sai}/modelo-mapa.webp', quality=90)
tr = Image.open(t).convert('RGBA'); tr = tr.crop((0, 215, tr.width, 1130)); tr.resize((1700, round(tr.height * 1700 / tr.width)), 3).save(f'{sai}/trio.webp', quality=87, method=6); print(Image.open(f'{sai}/trio.webp').size)

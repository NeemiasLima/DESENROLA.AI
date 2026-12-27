"""Tira o esverdeado das pontas de cabelo ruivo num recorte já feito. uso: python limpar-ruivo.py <recorte.png>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
im = Image.open(sys.argv[1]).convert('RGBA'); a = np.asarray(im).astype(np.float32).copy(); R, G, B, A = [a[..., i] for i in range(4)]
ss = lambda p, q, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - p) / (q - p), 0, 1)); W = im.width
perto = 1 - ss(.93, .998, np.asarray(im.split()[3].filter(ImageFilter.GaussianBlur(W * .014))).astype(np.float32) / 255)
verde = ss(.56, .70, G / (R + 6)) * perto * (1 - ss(175, 205, R)); lum = (R + G + B) / 3
# pele (azul alto em relação ao vermelho) e a parte de baixo, onde só há braços e roupa, ficam como estão
yy = np.arange(im.height)[:, None] / im.height; verde = verde * (1 - ss(.36, .46, B / (R + 6)) * (G < R)) * (1 - ss(.72, .80, yy))
novo = np.dstack([lum * 1.62 + 14, lum * .80 + 4, lum * .36 + 2]); v = verde[..., None]; a[..., :3] = a[..., :3] * (1 - v) + np.clip(novo, 0, 255) * v
solto = np.asarray(im.split()[3].filter(ImageFilter.GaussianBlur(W * .008))).astype(np.float32) / 255; a[..., 3] = A * (1 - .85 * verde * (1 - ss(.35, .75, solto))) * ss(.10, .28, solto)
Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(sys.argv[1])

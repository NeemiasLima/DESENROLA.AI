"""Converte os PNGs renderizados em WebP e apara as margens dos recortes.
uso: python converter-imagens.py <pasta-dos-png> <modelo.png|-> <assets/img>"""
import sys, glob, os
from PIL import Image
ent, modelo, sai = sys.argv[1:4]
def recorte(p, alt, q=86, margem=6):
    im = Image.open(p).convert('RGBA'); a = im.split()[3].point(lambda v: 255 if v > 8 else 0); x0, y0, x1, y1 = a.getbbox()
    im = im.crop((max(0, x0 - margem), max(0, y0 - margem), min(im.width, x1 + margem), min(im.height, y1 + margem)))
    if im.height > alt: im = im.resize((round(im.width * alt / im.height), alt), 3)
    im.save(f'{sai}/{os.path.basename(p)[:-4]}.webp', quality=q, method=6); print(os.path.basename(p), im.size)
for p in sorted(glob.glob(f'{ent}/pote-*.png')): recorte(p, 804)
for p in sorted(glob.glob(f'{ent}/ad-*.png')): recorte(p, 400)
for p in sorted(glob.glob(f'{ent}/creme-*.png')): recorte(p, 420)
for p in sorted(glob.glob(f'{ent}/*-largo.png') + glob.glob(f'{ent}/*-alto.png')):
    im = Image.open(p).convert('RGB'); im.save(f'{sai}/{os.path.basename(p)[:-4]}.webp', quality=82, method=6)
if modelo != '-':
    im = Image.open(modelo).convert('RGBA'); a = im.split()[3].point(lambda v: 255 if v > 24 else 0); x0, y0, x1, y1 = a.getbbox()
    im = im.crop((max(0, x0 - 4), max(0, y0 - 4), min(im.width, x1 + 4), im.height)); im = im.resize((1500, round(im.height * 1500 / im.width)), 3); im.save(f'{sai}/modelo.webp', quality=86, method=6); print('modelo', im.size)

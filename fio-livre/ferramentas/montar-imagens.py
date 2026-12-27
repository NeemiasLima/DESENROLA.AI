"""Kits (dois potes juntos) e versões desfocadas dos objetos, usadas em primeiro plano.
uso: python montar-imagens.py <png-dos-potes> <png-dos-objetos> <assets/img>"""
import sys, os
from PIL import Image, ImageFilter
potes, objs, sai = sys.argv[1:4]
def corta(p): i = Image.open(p).convert('RGBA'); return i.crop(i.split()[3].point(lambda v: 255 if v > 8 else 0).getbbox())
for nome, tras, frente in (('kit-liso', 'morango', 'brilho'), ('kit-doce', 'chocolate', 'morango')):
    a, b = corta(f'{potes}/pote-{tras}.png'), corta(f'{potes}/pote-{frente}.png'); h = b.height
    a = a.resize((round(a.width * .88), round(a.height * .88)), 3).rotate(5, 3, True); b = b.rotate(-3, 3, True)
    o = Image.new('RGBA', (a.width + round(b.width * .78), b.height + 6)); o.alpha_composite(a, (0, o.height - a.height - 14)); o.alpha_composite(b, (o.width - b.width, 0))
    o = o.crop(o.getbbox()); o = o.resize((round(o.width * 614 / o.height), 614), 3); o.save(f'{sai}/{nome}.webp', quality=86, method=6); print(nome, o.size)
for n in ('bolha', 'gota', 'estrela', 'cerejas', 'chocolate', 'morango', 'coco', 'abacate', 'presilha-roxa', 'mecha-rosa'):
    p = next((f'{d}/ad-{n}.png' for d in objs.split(',') if os.path.exists(f'{d}/ad-{n}.png'))); i = corta(p); i.thumbnail((300, 300), 3); m = 60
    o = Image.new('RGBA', (i.width + 2*m, i.height + 2*m)); o.alpha_composite(i, (m, m)); pm = o.convert('RGBa').filter(ImageFilter.GaussianBlur(9)).convert('RGBA'); pm.save(f'{sai}/perto-{n}.webp', quality=70, method=6)

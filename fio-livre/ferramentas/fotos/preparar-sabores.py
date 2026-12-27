"""Salva em WebP as fotos das modelos com o pote. O cabelo encosta no topo da foto, então no site ela fica rente à borda do quadro.
uso: python preparar-sabores.py <pasta-dos-recortes> <assets/img> coco abacate morango"""
import sys
from PIL import Image
ent, sai, *sabores = sys.argv[1:]
for s in sabores:
    i = Image.open(f'{ent}/{s}.png').convert('RGBA'); i.save(f'{sai}/modelo-{s}.webp', quality=86, method=6)
    i.resize((900, round(900 * i.height / i.width)), 3).save(f'{sai}/modelo-{s}-celular.webp', quality=82, method=6)

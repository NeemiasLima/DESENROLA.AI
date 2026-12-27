"""Salva em WebP as fotos das modelos com o pote. No site ela fica rente à borda do quadro.
uso: python preparar-sabores.py <pasta-dos-recortes> <assets/img> coco abacate morango
     Se a pessoa está longe ou no meio da foto, reenquadre: definicao:<centro-x>:<topo> (em fração da largura e da altura)."""
import sys
from PIL import Image
ent, sai, *sabores = sys.argv[1:]
for s in sabores:
    s, *q = s.split(':'); i = Image.open(f'{ent}/{s}.png').convert('RGBA')
    if q:   # a pessoa fica a 41% da largura, onde o quadro do site mostra no computador e no celular
        cx, y0 = float(q[0]) * i.width, round(float(q[1]) * i.height); h = i.height - y0; w = round(h * 4 / 3); o = Image.new('RGBA', (w, h)); o.paste(i, (round(w * .41 - cx), -y0)); i = o.resize((1448, 1086), 3)
    i.save(f'{sai}/modelo-{s}.webp', quality=86, method=6)
    i.resize((900, round(900 * i.height / i.width)), 3).save(f'{sai}/modelo-{s}-celular.webp', quality=82, method=6)

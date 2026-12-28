"""PNG do estúdio -> WebP do site: inteira, metade (-m), vertical (-v) e miniatura (-p)."""
import os, sys
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.join(os.path.dirname(AQUI), "public/campanha")
PROD = {"minuit-dacier", "cedre-muet", "pivoine-de-nuit", "rosee-daube", "violette-obscure", "encens-du-soir", "or-memoire", "ambre-ardent"}
os.makedirs(DEST, exist_ok=True)
origens = [os.path.join(AQUI, "saida")]
if "--previa" in sys.argv:  # completa com as prévias o que ainda não tem render final
    origens.insert(0, os.path.join(AQUI, "saida/rapido"))
total = 0
for pasta in origens:
    for arq in sorted(os.listdir(pasta)):
        if not arq.endswith(".png"):
            continue
        nome = arq[:-4]
        im = Image.open(os.path.join(pasta, arq)).convert("RGB")
        sai = lambda i, suf, q: i.save(os.path.join(DEST, f"{nome}{suf}.webp"), quality=q, method=6)
        sai(im, "", 82)
        if not nome.endswith("-v"):
            sai(im.resize((im.width // 2, im.height // 2), Image.LANCZOS), "-m", 80)
        if nome in PROD:
            w = im.width
            c = im.crop((int(w * .16), int(im.height * .12), int(w * .84), int(im.height * .12 + w * .68 * 1.25)))
            sai(c.resize((240, 300), Image.LANCZOS), "-p", 80)
print(sum(os.path.getsize(os.path.join(DEST, f)) for f in os.listdir(DEST)) // 1024, "KB em", len(os.listdir(DEST)), "arquivos")

"""Exporta os GLBs e renderiza recortes com fundo transparente.
uso: python produtos.py glb <rotulos/> <saida/> | pote <linha> <rotulos/> <png> | creme <linha> <png> | adereco <nome> <png>"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from pote import *
from estudio import *
from objetos import *
op = sys.argv[1]
if op == 'glb':
    rot, saida = sys.argv[2:4]
    for l in CORES:
        novo(64, 64); mundo('#ffffff', 1); p, objs = criar_pote(l, f'{rot}/rotulo-{l}.jpg', seg=72)
        for m in bpy.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = 0
        bpy.ops.object.select_all(action='SELECT')
        bpy.ops.export_scene.gltf(filepath=f'{saida}/{l}.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                                  export_image_format='WEBP', export_image_quality=82, export_cameras=False, export_lights=False, export_animations=False)
    novo(64, 64); mundo('#ffffff', 1); presilha((0, 0, 0), 1, material('presilha', '#ffb800', .18, .9), leve=True)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=f'{saida}/presilha.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False, export_animations=False)
elif op == 'pote':
    l, rot, png = sys.argv[2:5]; novo(800, 1200, 72, True); mundo('#ffffff', .30)
    p, o = criar_pote(l, f'{rot}/rotulo-{l}.png', seg=160); estudio(.62); camera((0, -13, 2.35), (0, 0, 1.52), 72); render(png)
elif op == 'creme':
    l, png = sys.argv[2:4]; novo(1000, 900, 64, True); mundo('#ffffff', .4)
    o = espiral_creme(material('c', CORES[l][2], .26, .7, sss=.3), 1.5, 0, 1.75); estudio(.75, (0, 0, .8)); camera((0, -11, 4.0), (0, 0, .72), 74); render(png)
elif op == 'adereco':
    n, png = sys.argv[2:4]; novo(700, 700, 64, True); mundo('#ffffff', .4); b = lambda c, **q: material('b' + c, c, q.pop('rug', .2), q.pop('verniz', .9), **q)
    if n == 'cerejas': cerejas((0, 0, 1.0), .72, b('#b00020', rug=.12), b('#5c8a1e', rug=.4), b('#4f9a24', rug=.35))
    if n == 'globo': globo((0, 0, 1.4), 1.35, material('m', '#e9ddff', .06, 0, metal=1)); mundo('#c9a0ff', .8)
    if n == 'estrela': estrela((0, 0, 1.4), 1.4, b('#ffb800'), (math.pi/2, .2, .25))
    if n == 'gota': gota((0, 0, 1.2), .95, b('#ff9d00', rug=.08), 1.5, (0, .25, 0))
    if n == 'favo': cilindro((0, 0, 1.4), 1.3, .7, b('#ffb300', rug=.3), .12, (math.pi/2, .3, .35), 6); 
    if n == 'bolha': esfera((0, 0, 1.4), 1.3, b('#ff4fa8', rug=.08)); esfera((1.25, -.5, 2.5), .32, b('#ff4fa8', rug=.08))
    casca, fibra = b('#7a4424', rug=.6, verniz=.1), b('#2f5a14', rug=.38, verniz=.5)
    if n == 'coco': coco_metade((0, 0, 1.35), 1.42, casca, b('#fffdf6', rug=.3, sss=.15), (.95, .28, .2))
    if n == 'abacate': abacate_metade((0, 0, 1.45), 1.2, fibra, b('#e6e68a', rug=.3, verniz=.5), b('#7a4320', rug=.3), (.05, -.32, -.42))
    if n == 'morango': morango((0, 0, 1.45), 1.15, b('#d3072f', rug=.18), b('#ffc94a', rug=.35), b('#4f9a24', rug=.45, verniz=.3), (.22, -.32, .3))
    if n == 'chocolate': barra((0, 0, 1.4), .98, b('#4a2010', rug=.28, verniz=.55), 2, 3, (.12, .38, .42))
    if n.startswith('presilha'):
        c = {'presilha-amarela': '#ffb800', 'presilha-rosa': '#f0107d', 'presilha-roxa': '#7427d2'}[n]
        presilha((0, 0, 1.45), 1.0, b(c, rug=.16), (.35, .32, .55))
    if n == 'escova': escova((-.35, 0, 1.95), .72, b('#f0107d', rug=.2), b('#7427d2', rug=.35), b('#2a0718', rug=.3), (.1, -.42, -.35))
    if n.startswith('mecha'):
        cor = {'mecha-castanha': '#3a1712', 'mecha-rosa': '#f0107d', 'mecha-amarela': '#ffb800', 'mecha-roxa': '#7427d2'}[n]
        cacho((-1.15, 0, 2.55), 3.3, .42, 4.2, .30, b(cor, rug=.26), (.7, 0, -.7), 0, ponta=(.03, .10), sulcos=16)
    estudio(.62); camera((0, -13, 1.7), (0, 0, 1.4), 98); render(png)
elif op == 'nuvens':
    png = sys.argv[2]; novo(1800, 520, 40, True); mundo('#fff2ff', .8)
    nu = material('nuvem', '#f0c2ff', .8, 0, sss=.5); nr = material('nuvem2', '#ffb4e2', .8, 0, sss=.5)
    for i, (x, z, k) in enumerate(((-9.2, .2, 1.45), (-5.6, -.7, 1.15), (-2, -1.1, 1.0), (1.8, -1.15, 1.0), (5.4, -.7, 1.15), (9.2, .2, 1.45))): nuvem((x, i % 2, z), k, nu if i % 2 else nr, i + 20)
    for i, x in enumerate((-9, -6, -3, 0, 3, 6, 9)): nuvem((x, .8, -1.1 if abs(x) > 5 else -2.0), 1.35, nr if i % 2 else nu, i + 40)
    area((-12, -9, 11), (0, 0, 1), 6, 2600, tam_y=9); area((12, -7, 8), (0, 0, 1), 5, 1500, tam_y=9); area((0, -6, 14), (0, 0, 1), 9, 1500)
    c = camera((0, -30, 2.0), (0, 0, 1.55), 50); c.data.sensor_fit = 'HORIZONTAL'; c.data.sensor_width = 36; c.data.lens = 36 * 30 / 20.5; render(png)

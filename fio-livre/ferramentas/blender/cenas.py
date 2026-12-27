"""Cenários. uso: python cenas.py <cena> <largo|alto> <saida.png> [escala%] [amostras]"""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from pote import material, hexlin
from estudio import *
from objetos import *
cena, fmt, saida = sys.argv[1:4]; esc = float(sys.argv[4]) if len(sys.argv) > 4 else 100; am = int(sys.argv[5]) if len(sys.argv) > 5 else 48
W, H = (1920, 1080) if fmt == 'largo' else (900, 1600)
sc = novo(W, H, am); sc.render.resolution_percentage = int(esc); alto = fmt == 'alto'
A = 9.0; hw = A * W / H / 2; D = 24          # quadro: x em [-hw,hw], z em [0,9] no plano y=0
c = camera((0, -D, 4.9), (0, 0, 4.5), 50); c.data.sensor_fit = 'VERTICAL'; c.data.sensor_height = 24; c.data.lens = 24 * D / A
X = lambda n: n * hw                           # posição horizontal relativa ao quadro
k = .62 if alto else 1                         # escala dos objetos
def parede(cor, y=7, forca=.0, rug=.7): return caixa((0, y, 5), (60, .2, 40), material('parede', cor, rug, 0, emis=forca), .01)
def luzes(q=1, chave=(1, 1, 1), contra=(1, 1, 1), centro=None):
    area((-hw-5, -9, 11), (0, 0, 4), 5, 2600*q, chave, 9); area((hw+6, -7, 8), (0, 0, 4), 4, 1500*q, contra, 9)
    area((0, -6, 15), (0, 0, 3), 9, 1500*q)
    if centro: area((0, 4.2, 5), (0, 8, 5), 4 if not alto else 3, 260*q, hexlin(centro)[:3])
def brilho(cor, **a): return material('b' + cor, cor, a.pop('rug', .2), a.pop('verniz', .9), **a)
rnd = random.Random(7)

if cena == 'abertura':
    mundo('#ffd0ea', .55); parede('#e60a78'); luzes(.75, centro='#ff66c8')
    am_, ro, cl = brilho('#ffb800'), brilho('#d4006a'), brilho('#ff5fb4')
    lilas = material('seda', '#ff8fd0', .28, .6)
    onda(lilas, -.55, 34, 9, -4, .62, 1.2, sobe=.5); onda(material('seda2', '#ff4fae', .28, .6), -.35, 34, 5, 1.5, .8, 3.1, sobe=.6)
    e = lambda *a, **q: cacho(*a, **q)
    e((X(.80), 3, 9.8), 6.2*k, 1.25*k, 2.4, .55*k, am_, (.3, 0, -1), .5, ponta=(0, .1)); e((X(1.02), 1.0, 7.4), 5*k, .95*k, 2.3, .42*k, ro, (-.12, 0, -1), 1, ponta=(0, .1))
    e((X(-.98), 3, 9.6), 6*k, 1.2*k, 2.4, .55*k, ro, (-.1, 0, -1), 2, ponta=(0, .1)); e((X(-.66), 3.6, 9.9), 3.2*k, .62*k, 2.7, .26*k, am_, (.15, 0, -1), 0, ponta=(0, .15))
    e((X(-1.06), 0, 3.6), 4.2*k, 1.0*k, 2, .46*k, am_, (.25, 0, -1), 3, ponta=(.1, .1)); e((X(1.05), 0, 3.4), 4*k, .9*k, 2, .4*k, cl, (-.3, 0, -1), 0, ponta=(.1, .1))
    for i in range(16): esfera((X(rnd.uniform(-1, 1)), rnd.uniform(1, 5), rnd.uniform(1.5, 8.8)), rnd.uniform(.06, .2)*k, (am_, cl, ro)[i % 3])
elif cena == 'power':
    mundo('#ffd6ec', .6); parede('#ff3d9e'); luzes(.75, centro='#ffb0dc')
    cr = material('creme', '#ff9ccd', .22, .7, sss=.2); fo = brilho('#e4006d'); cl = brilho('#ff6cb8'); ag = material('agua', '#ffffff', .02, .5, transm=1, ior=1.33)
    onda(cr, -.5, 34, 9, -4, .55, 2.2, sobe=.4); respingo((X(-.94), 1.2, 1.2), 1.5*k, fo, 1, 1); respingo((X(.95), 1.2, 1.0), 1.6*k, fo, 4, -1)
    respingo((X(-1.02), 2.5, 5.4), 1.25*k, cl, 7, 1); respingo((X(1.02), 2.5, 5.6), 1.2*k, cl, 9, -1)
    for i in range(34):
        x = rnd.choice((-1, 1)) * rnd.uniform(.35, 1); esfera((X(x), rnd.uniform(-1.5, 4), rnd.uniform(1.2, 8.7)), rnd.uniform(.07, .34)*k, (ag, cl, cl, fo)[i % 4])
elif cena == 'nutricao':
    mundo('#fff0c0', .6); parede('#ffc21a'); luzes(.72, (1, .95, .82), centro='#fff0a0')
    me = material('mel', '#ff9d00', .06, .9, transm=.35, ior=1.45); ou = brilho('#ffae00'); la = brilho('#ff7a00'); ros = brilho('#f0207f')
    onda(material('creme', '#ffe9a8', .24, .6, sss=.2), -.5, 34, 9, -4, .55, 4.4, sobe=.4)
    # mel escorrendo do topo
    x = -1.02
    while x < 1.05:
        c1 = 3.6 if abs(x) > .62 else 1.3; L = rnd.uniform(.25, 1) ** 1.4 * c1; r = rnd.uniform(.17, .5) * k
        tubo([(X(x), 2.6, 10.5), (X(x), 2.6, 9.6 - L*.5), (X(x), 2.6, 9.4 - L)], r, me, [1.5, .72, 1.15]); esfera((X(x), 2.6, 9.4 - L), r*1.2, me, (1, 1, 1.15)); x += r*2.1/hw
    tubo([(-hw-2, 2.8, 9.5), (0, 2.8, 9.7), (hw+2, 2.8, 9.5)], .7*k+.25, me)
    # favos
    mf = brilho('#ffb300', rug=.35); mi = material('mi', '#f07000', .1, 1)
    for cx, cz, s in ((-.92, 1.6, 1), (.93, 1.7, -1)):
        for q in range(-1, 3):
            for w in range(-1, 3):
                xx = X(cx) + s*(q*1.04 + (w % 2)*.52)*k; zz = cz + w*.9*k
                if q + w > 3: continue
                cilindro((xx, 1.4, zz), .60*k, .5, mf, .06, (math.pi/2, 0, 0), 6).rotation_euler = (math.pi/2, math.pi/6, 0); cilindro((xx, 1.2, zz), .43*k, .3, mi, .04, (math.pi/2, 0, 0), 6).rotation_euler = (math.pi/2, math.pi/6, 0)
    for i in range(18): gota((X(rnd.choice((-1, 1))*rnd.uniform(.4, .98)), rnd.uniform(-1, 3), rnd.uniform(2.5, 6.8)), rnd.uniform(.1, .24)*k, (me, ou, la)[i % 3])
elif cena == 'brilho':
    mundo('#8a4be0', .35); parede('#5a14b4'); luzes(.62, (1, .9, 1), (.8, .6, 1), centro='#c060ff')
    es = material('espelho', '#e9ddff', .06, 0, metal=1); esr = material('espelho2', '#ff8ad0', .06, 0, metal=1); ro = brilho('#ff3fa0'); vi = brilho('#8a35e6'); ou = brilho('#ffc21a')
    onda(material('cetim', '#7a2bd8', .2, .9), -.5, 34, 9, -4, .6, 6.1, sobe=.4)
    for p, r, m in (((-.92, 2, 7.4), 1.25, es), ((-.60, 3.5, 8.5), .6, esr), ((.90, 2, 7.1), 1.05, esr), ((.66, 3.5, 8.4), .7, es), ((-.98, .5, 1.6), 1.1, esr), ((1.0, .5, 1.7), 1.25, es)):
        globo((X(p[0]), p[1], p[2]), r*k, m)
        if p[2] > 5: tubo([(X(p[0]), p[1], p[2]+r*k), (X(p[0]), p[1], 12)], .025, es)
    for i, (x, z, r) in enumerate(((-.80, 4.3, .75), (.80, 4.2, .7), (-.99, 5.2, .4), (.99, 5.5, .42), (-.5, 1.6, .3), (.55, 1.7, .34))): estrela((X(x), .6, z), r*k, (ou, ro, ro, ou, ou, ou)[i], (math.pi/2, rnd.uniform(-.5, .5), 0))
    for i in range(26): esfera((X(rnd.uniform(-1, 1)), rnd.uniform(1, 5), rnd.uniform(1.6, 8.8)), rnd.uniform(.03, .11)*k, material('luz%d' % i, ('#ffffff', '#ffb0e0', '#ffe08a')[i % 3], emis=2.2))
elif cena == 'definicao':
    mundo('#ffb0b0', .45); parede('#d3102f'); luzes(.68, centro='#ff5a4a')
    ce = brilho('#b00020', rug=.12, verniz=1); ha = brilho('#5c8a1e', rug=.4); fo = brilho('#4f9a24', rug=.35); am_ = brilho('#ffb800'); ve = brilho('#a50020')
    onda(material('cetim', '#e8213c', .2, .9), -.5, 34, 9, -4, .6, 8.3, sobe=.4)
    cerejas((X(-.86), .8, 5.6), .95*k, ce, ha, fo, .25); cerejas((X(.88), 1, 2.4), 1.05*k, ce, ha, fo, -.2); cerejas((X(-.97), -1, 1.4), .75*k, ce, ha, None, -.35); cerejas((X(.99), 2.4, 6.6), .7*k, ce, ha, fo, .3)
    cacho((X(.72), 3, 10), 4.6*k, .6*k, 4, .3*k, am_, (.12, 0, -1), 0, ponta=(0, .12)); cacho((X(-.62), 3.4, 10), 3.6*k, .5*k, 4, .26*k, ve, (-.1, 0, -1), 1, ponta=(0, .12)); cacho((X(.98), 1.5, 10), 3*k, .8*k, 2, .36*k, ve, (-.05, 0, -1), 2, ponta=(0, .12))
    for i in range(18): esfera((X(rnd.choice((-1, 1))*rnd.uniform(.35, 1)), rnd.uniform(0, 4), rnd.uniform(1.6, 8.6)), rnd.uniform(.05, .17)*k, (am_, ce, ve)[i % 3])
elif cena == 'chocolate':
    mundo('#ffe0c4', .6); parede('#8f5030'); luzes(.8, (1, .95, .88), centro='#d9a273')
    ch = material('choco', '#4a2010', .14, .9); cl = material('leite', '#8a4a28', .18, .8); br = brilho('#4a2010', rug=.28, verniz=.55); be = brilho('#c98a5c', rug=.25); am_ = brilho('#ffb45c')
    onda(material('creme', '#7a3f22', .16, .9, sss=.05), -.5, 34, 9, -4, .6, 3.3, sobe=.4)
    x = -1.02
    while x < 1.05:
        c1 = 3.4 if abs(x) > .6 else 1.2; L = rnd.uniform(.25, 1) ** 1.4 * c1; r = rnd.uniform(.2, .5) * k
        tubo([(X(x), 2.6, 10.5), (X(x), 2.6, 9.6 - L*.5), (X(x), 2.6, 9.4 - L)], r, ch, [1.5, .72, 1.15]); esfera((X(x), 2.6, 9.4 - L), r*1.2, ch, (1, 1, 1.15)); x += r*2.0/hw
    tubo([(-hw-2, 2.8, 9.5), (0, 2.8, 9.7), (hw+2, 2.8, 9.5)], .7*k+.25, ch)
    barra((X(-.88), .8, 2.0), 1.15*k, br, 2, 3, (.1, -.35, .35)); barra((X(.90), .8, 2.3), 1.2*k, br, 2, 3, (.1, .4, -.35)); barra((X(-.97), 2.4, 5.2), .7*k, br, 1, 2, (.3, .5, .4)); barra((X(.97), 2.4, 5.6), .72*k, br, 1, 2, (.2, -.5, -.4))
    respingo((X(-1.0), 2.6, 3.4), 1.0*k, cl, 3, 1); respingo((X(1.0), 2.6, 3.8), 1.0*k, cl, 6, -1)
    for i in range(20): esfera((X(rnd.choice((-1, 1))*rnd.uniform(.35, 1)), rnd.uniform(-1, 4), rnd.uniform(1.2, 6.6)), rnd.uniform(.07, .26)*k, (br, be, cl, am_)[i % 4])
elif cena == 'morango':
    mundo('#fff0f3', .7); parede('#ffb0c2'); luzes(.66, centro='#fff0f3')
    mv, ms, mf = brilho('#d3072f', rug=.18), brilho('#ffc94a', rug=.35), brilho('#4f9a24', rug=.45, verniz=.3); le = material('leite', '#fff3f0', .16, .8, sss=.15); ro = brilho('#ff5f85')
    onda(material('creme', '#ffd3dc', .22, .7, sss=.2), -.5, 34, 9, -4, .55, 5.6, sobe=.4)
    respingo((X(-.96), 1.6, 1.0), 1.5*k, le, 2, 1); respingo((X(.96), 1.6, .9), 1.5*k, le, 5, -1); respingo((X(-1.04), 3, 5.2), 1.1*k, ro, 8, 1); respingo((X(1.04), 3, 5.4), 1.1*k, ro, 11, -1)
    for x, y, z, r, q in ((-.86, .4, 6.6, 1.05, .4), (.88, .4, 6.9, .95, -.45), (-.93, -.4, 2.5, 1.2, -.35), (.91, -.4, 2.3, 1.3, .3), (-.52, 2.6, 8.2, .55, .6), (.55, 2.6, 8.1, .5, -.7)): morango((X(x), y, z), r*k, mv, ms, mf, (.15, q, x * 2))
    for i in range(22): esfera((X(rnd.choice((-1, 1))*rnd.uniform(.35, 1)), rnd.uniform(-1, 4), rnd.uniform(1.2, 8.7)), rnd.uniform(.06, .24)*k, (le, ro, le, mv)[i % 4])
elif cena == 'coco':
    mundo('#e8fbff', .75); parede('#35bfdf'); luzes(.68, centro='#d8f8ff')
    mc, me, mb, fo, le = brilho('#7a4424', rug=.6, verniz=.1), brilho('#4a2612', rug=.6, verniz=.1), brilho('#fffdf6', rug=.3, sss=.15), brilho('#3f9a3a', rug=.4, verniz=.4), material('leite', '#fffaf2', .14, .8, sss=.15); ag = brilho('#7fdcf2', rug=.1)
    onda(material('creme', '#fff6e6', .22, .7, sss=.2), -.5, 34, 9, -4, .55, 7.3, sobe=.4)
    for x, z, ry, rz, e in ((-1.12, 8.3, .1, .15, 1.0), (-1.10, 9.6, .45, -.25, .95), (-1.08, 7.0, -.25, .3, .8)): folha_palmeira((X(x), 2.4, z), e*k, fo, (.35, ry, rz)); folha_palmeira((X(-x), 2.4, z), e*k, fo, (.35, ry, math.pi - rz))
    respingo((X(-.98), 1.8, 1.2), 1.45*k, le, 3, 1); respingo((X(.98), 1.8, 1.0), 1.45*k, le, 6, -1)
    coco_metade((X(-.86), -.2, 1.9), 1.35*k, mc, mb, (.95, .30, .2)); coco_inteiro((X(-1.02), 1.8, 3.9), 1.0*k, mc, me, (.9, .4, 0))
    coco_metade((X(.88), -.2, 2.1), 1.45*k, mc, mb, (.9, -.35, -.2)); coco_inteiro((X(1.02), 1.9, 4.3), 1.0*k, mc, me, (1.0, -.5, .4))
    for i in range(26): esfera((X(rnd.choice((-1, 1))*rnd.uniform(.35, 1)), rnd.uniform(-1, 4), rnd.uniform(1.4, 8.2)), rnd.uniform(.06, .22)*k, (le, ag, le)[i % 3])
elif cena == 'abacate':
    mundo('#fbffe0', .7); parede('#b4d94a'); luzes(.64, (1, 1, .92), centro='#f6ffc0')
    mc, mk, fo, am_ = brilho('#2f5a14', rug=.38, verniz=.5), brilho('#7a4320', rug=.3), brilho('#4f9a24', rug=.4, verniz=.4), brilho('#ffcf24'); cr = brilho('#8cc63a', rug=.16); cl = brilho('#d6ec7c', rug=.2); mp = lambda: brilho('#e6e68a', rug=.3, verniz=.5)
    onda(material('creme', '#cfe86c', .2, .8, sss=.15), -.5, 34, 9, -4, .55, 9.1, sobe=.4)
    respingo((X(-.98), 2.0, 1.0), 1.5*k, cr, 2, 1); respingo((X(.98), 2.0, .9), 1.5*k, cr, 7, -1); respingo((X(-1.04), 3, 5.0), 1.0*k, cl, 9, 1); respingo((X(1.04), 3, 5.2), 1.0*k, cl, 4, -1)
    abacate_metade((X(-.86), -.3, 2.3), 1.5*k, mc, mp(), mk, (.05, -.30, .35)); abacate_metade((X(.88), -.3, 2.5), 1.55*k, mc, mp(), None, (.05, .32, -.35))
    abacate_inteiro((X(-.90), .8, 6.6), 1.05*k, mc, (.2, .75, .2)); abacate_metade((X(.90), .8, 6.7), 1.0*k, mc, mp(), mk, (.05, -.55, -.2)); abacate_inteiro((X(1.04), 1.8, 4.3), .8*k, mc, (.2, -.6, 0))
    for i in range(24): esfera((X(rnd.choice((-1, 1))*rnd.uniform(.35, 1)), rnd.uniform(-1, 4), rnd.uniform(1.4, 8.6)), rnd.uniform(.06, .22)*k, (cr, cl, am_, cl)[i % 4])
elif cena == 'fio':
    mundo('#ffe6ff', .75); parede('#d79bff', 4.2, rug=.85); luzes(.62, centro=None)
    pk = brilho('#ff1f8f', rug=.25); pe = brilho('#e4006d', rug=.25); am_ = brilho('#ffb800'); ci = brilho('#8a35e6')
    caixa((0, 1.6, .62), (60, 5.4, .28), pk, .08); caixa((0, -.9, -.6), (60, .4, 2.2), pe, .05)
    for i in range(-6, 7): caixa((i*4.2, -1.13, -.6), (.035, .02, 1.7), material('fresta', '#a80052', .6, 0), .005)
    if not alto:
        bobe((-6.9, .1, 1.17), .4, 1.15, am_, (0, math.pi/2, .1)); bobe((-5.65, .2, 1.17), .4, 1.15, ci, (0, math.pi/2, -.05)); bobe((-6.25, .3, 1.86), .4, 1.15, pk, (0, math.pi/2, .06))
        pente((7.0, 3.2, 2.35), 1.0, am_, (.12, -.16, .1))
    else:
        bobe((-1.9, .1, 1.02), .26, .8, am_, (0, math.pi/2, .1)); bobe((-1.1, .2, 1.02), .26, .8, ci, (0, math.pi/2, -.05))
elif cena == 'loja':
    mundo('#ffc0dc', .5); parede('#e8005f'); luzes(.8, centro=None)
    s = onda(material('creme', '#ff1f7a', .16, 1, sss=.1), 0, 40, 26, -13, .75, 5.0, 360, 260); s.rotation_euler = (math.radians(78), math.radians(14), 0); s.location = (0, 3, 4.5)
elif cena == 'final':
    mundo('#fffbe0', .8); parede('#ffd400'); luzes(.6, centro=None)
    ro, vi, cj = brilho('#f0107d'), brilho('#7427d2'), brilho('#cf0b2f'); nu = material('nuvem', '#f0c2ff', .8, 0, sss=.5); nr = material('nuvem2', '#ffb4e2', .8, 0, sss=.5)
    cacho((X(-1.0), 1, 10.4), 7*k, 1.5*k, 2.2, .72*k, ro, (.14, 0, -1), 2.6, ponta=(0, .12), sulcos=11); cacho((X(1.0), 1, 10.4), 7*k, 1.5*k, 2.2, .72*k, vi, (-.14, 0, -1), .4, ponta=(0, .12), sulcos=11)
    cacho((X(-.72), 3, 10.2), 3.6*k, .8*k, 2.1, .4*k, vi, (.1, 0, -1), 0, ponta=(0, .15)); cacho((X(.72), 3, 10.2), 3.8*k, .8*k, 2.1, .4*k, ro, (-.1, 0, -1), 1, ponta=(0, .15))
    for i, x in enumerate((-1, -.55, 0, .5, 1)): nuvem((X(x), .2 + (i % 2), -.3), (1.35 if i % 2 else 1.6)*(.8 if alto else 1), nu if i % 2 else nr, i)
    for i in range(16): esfera((X(rnd.uniform(-1, 1)), rnd.uniform(1, 4), rnd.uniform(2.6, 8.4)), rnd.uniform(.1, .26)*k, (ro, vi, brilho('#ffb800'), cj)[i % 4], (1, .4, 1.2))
render(saida)

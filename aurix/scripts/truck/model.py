"""Cavalo mecânico europeu (desenho próprio, sem marca de fabricante) + carreta porta-contêiner 40' HC.
x para a frente (para-choque em x=0), y para a esquerda, z para cima, metros."""
import math, json, sys, os
import bpy, numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(__file__))
import lib
from lib import *
from shapely.ops import unary_union

M = {}
def build(mats):
    M.update(mats)
    P_, PL, BK, CH, AL, GL, LT, RED, OR, CS, RU, MSH = (M[k] for k in ('paint', 'plastic', 'black', 'chrome', 'alu', 'glass', 'light', 'red', 'orange', 'chassis', 'rubber', 'interior'))
    groups = {}
    def take(name):
        groups.setdefault(name, []).extend(lib.PARTS); lib.PARTS.clear()

    # ================= superfície da cabine =================
    BOW, AF, AC, TH0, R = .10, .986, 1.421, .12, .30
    F = pchip([.2, .30, .42, .62, 1.1, 1.6, 2.02, 2.5, 3.05, 3.3, 3.5, 3.68, 3.8, 3.86], [-.09, -.03, .0, .0, -.02, -.045, -.085, -.2, -.35, -.45, -.58, -.8, -1.08, -1.4])
    Wd = pchip([.2, .4, 1.2, 1.75, 2.1, 3.1, 3.4, 3.62, 3.78, 3.86], [1.235, 1.25, 1.25, 1.252, 1.246, 1.215, 1.19, 1.12, 1.0, .86])
    BACK = -2.28
    def base(a, h):
        s = 1 if a >= 0 else -1; A = abs(a); f, sw = F(h), Wd(h) - 1.25
        af = AF + sw
        if A <= AF: y = A / AF * af; x = f - BOW * (y / 1.25) ** 2
        else:
            x0 = f - BOW * (af / 1.25) ** 2
            if A < AC:
                t = TH0 + (A - AF) / (AC - AF) * (math.pi / 2 - TH0)
                y = af + R * (math.sin(t) - math.sin(TH0)); x = x0 + R * (math.cos(t) - math.cos(TH0))
            else:
                xs = x0 - R * math.cos(TH0); t = (A - AC) / 1.98; x = xs + (BACK - xs) * t; y = 1.25 + sw
        return np.array([x, s * y, h])
    def P(a, h, off=0.0):
        p = base(a, h)
        if off == 0: return tuple(p)
        e = 2e-3; n = np.cross(base(a + e, h) - base(a - e, h), base(a, h + e) - base(a, h - e))
        return tuple(p + n / np.linalg.norm(n) * off)
    sx = lambda x: AC + (-x - .36) / 1.92 * 1.98   # x (m) → a, na lateral baixa
    AXF, RT = -1.42, .505
    aw = sx(AXF)

    # --------- recortes ---------
    ws = poly((-1.2, 2.06), (1.2, 2.06), (1.17, 3.0), (-1.17, 3.0), r=.09)                     # para-brisa
    sidew = poly((1.56, 2.14), (2.66, 2.14), (2.66, 2.98), (1.74, 2.98), (1.53, 2.42), r=.07)   # vidro lateral
    arch = Point(aw, RT).buffer(.63, quad_segs=24)
    archcut = unary_union([arch, rect(aw - .63, 0, aw + .63, RT)])
    steps = poly((1.50, .44), (1.83, .44), (1.83, .82), (1.96, 1.06), (1.93, 1.13), (1.50, 1.13), r=.035)
    head = poly((.70, .74), (1.36, .80), (1.47, 1.10), (1.40, 1.17), (1.14, 1.06), (.70, .95), r=.03)
    grille = poly((-.60, .70), (.60, .70), (.70, 1.60), (-.70, 1.60), r=.05)
    intake = rect(-.52, .37, .52, .56, .035)
    fog = poly((.74, .42), (1.18, .43), (1.15, .56), (.74, .56), r=.025)
    door = poly((1.50, 1.17), (2.80, 1.17), (2.80, 3.09), (1.72, 3.09), (1.50, 2.55), r=.05)
    G = .0055  # folga entre peças

    # casco interno preto: fecha as folgas
    full = rect(-3.4, .30, 3.4, 3.86)
    m = lambda p: affinity.scale(p, -1, 1, origin=(0, 0))
    holes = [ws, sidew, m(sidew), archcut, m(archcut), steps, m(steps), head, m(head), grille, intake, fog, m(fog)]
    core = full.difference(unary_union([k.buffer(.012) for k in holes]))
    panel('core', core, P, BK, off=-.016, r=0, depth=0, step=.12, area=.03, both=False)

    # --------- frente ---------
    lip = rect(-sx(-.78), .265, sx(-.78), .345, .02)
    panel('lip', lip, P, PL, off=.012, r=.012, both=False)
    bump = rect(-1.90, .355, 1.90, .70, .03).difference(unary_union([k.buffer(G) for k in (intake, fog, m(fog), steps, m(steps), arch, m(arch), grille, head, m(head))]))
    panel('bumper', bump, P, P_, off=.012, r=.012, both=False)
    panel('bumper_line', rect(-.56, .605, .56, .632, .012), P, OR, off=.02, r=.004, both=False)
    # tomada de ar
    for i in range(3): panel('intake', rect(-.50, .395 + i * .055, .50, .425 + i * .055, .012), P, PL, off=-.03, r=.008, both=False)
    panel('intake_b', intake.buffer(.05), P, BK, off=-.075, r=0, depth=0, both=False)
    # farol de neblina
    panel('fog_b', fog.buffer(.01), P, BK, off=-.05, r=0, depth=0)
    for a0 in (.86, 1.04):
        p0 = Vector(P(a0, .49, -.03)); n = (Vector(P(a0, .49, .1)) - p0).normalized(); aimed('fog', p0, n, .050, CH, M['lens'])
    # farol principal: carcaça, módulos e guia de luz
    panel('head_b', head.buffer(.012), P, BK, off=-.10, r=0, depth=0, area=.002)
    rim = head.buffer(.004).difference(head.buffer(-.016)); panel('head_r', rim, P, PL, off=.004, r=.004, depth=.09, step=.04)
    for a0, z0, r0 in ((.83, .845, .066), (1.0, .872, .066), (1.165, .912, .062)):
        p0 = Vector(P(a0, z0, -.05)); n = (Vector(P(a0, z0, .1)) - p0).normalized(); aimed('lamp', p0, n, r0, CH, M['lens'])
    drl = poly((.725, .775), (1.33, .828), (1.44, 1.10), (1.40, 1.13), (1.385, 1.10), (1.31, .85), (.725, .795), r=.004); panel('drl', drl, P, LT, off=-.012, r=.004, depth=.02, step=.03)
    # grade: moldura e aletas aerodinâmicas
    gr = grille.difference(grille.buffer(-.035)); panel('grille_f', gr, P, PL, off=.016, r=.008, depth=.06, both=False, step=.05)
    panel('grille_b', grille, P, BK, off=-.10, r=0, depth=0, both=False)
    nsl = 8
    for i in range(nsl):
        z = .755 + i * (.80 / nsl); w = .575 + .1 * (z - .7) / .9
        louver('slat', P, w, z, .058, PL)
    for i in range(3): panel('slat_c', rect(-.60 - i * .03, .90 + i * .20 - .006, .60 + i * .03, .90 + i * .20 + .004, .003), P, CH, off=.021, r=.002, depth=.01, both=False)
    # painel dianteiro superior e cantos defletores
    hood = poly((-1.17, 1.63), (1.17, 1.63), (1.17, 1.97), (-1.17, 1.97), r=.03)
    panel('hood', hood, P, P_, off=.010, r=.011, both=False)
    cheek = poly((.705, .975), (1.13, 1.085), (1.17, 1.10), (1.17, 1.618), (.715, 1.618), r=.02).difference(grille.buffer(G)); panel('cheek', cheek, P, P_, off=.008, r=.01)
    corner = poly((1.185, 1.11), (1.40, 1.19), (1.485, 1.18), (1.485, 2.50), (1.34, 2.60), (1.225, 2.05), (1.185, 1.97), r=.02); panel('corner', corner, P, P_, off=.014, r=.012)
    under = poly((.70, .715), (1.36, .775), (1.485, 1.09), (1.485, .715), r=.008).difference(steps.buffer(G)); panel('under', under, P, P_, off=.010, r=.008)
    # emblema X da marca
    logo = json.loads(os.environ.get('GLYPH_X', '[]'))
    for o_, acc in logo:
        q = Polygon([((x - 50) * .0021, 1.80 + (50 - y) * .0021) for x, y in o_]); panel('emblem', q, P, OR if acc else CH, off=.021, r=.003, depth=.014, both=False, step=.03)
    # calha dos limpadores e para-brisa
    panel('cowl', poly((-1.21, 1.98), (1.21, 1.98), (1.20, 2.085), (-1.20, 2.085), r=.02), P, PL, off=.002, r=.006, both=False)
    frit = ws.buffer(.012).difference(ws.buffer(-.045)); panel('frit', frit, P, BK, off=.0005, r=0, depth=.03, both=False, step=.06)
    panel('windshield', ws.buffer(.01), P, GL, off=.003, r=.004, depth=.006, both=False, step=.08, area=.008)
    for a0, a1, z1 in ((-.95, -.12, 2.27), (.02, .92, 2.30)):
        q = [P(a0 + (a1 - a0) * t, 2.09 + (z1 - 2.09) * t ** 1.4, .03) for t in (0, .25, .5, .75, 1)]; tube('wiper', q, .009, BK, 6, res=3); cyl('wiper_p', P(a0, 2.05, .02), .022, .04, BK, 'z', 12)
        q = [P(a0 + (a1 - a0) * (.18 + t * .95), 2.10 + (z1 - 2.09) * (.12 + t) ** 1.3, .014) for t in (0, .33, .66, 1)]; tube('blade', q, .0075, RU, 5, res=3)
    # colunas e moldura superior
    pil = poly((1.215, 2.06), (1.345, 2.61), (1.49, 2.515), (1.49, 2.56), (1.71, 3.10), (1.19, 3.10), (1.19, 3.0), r=.012); panel('pillar', pil.difference(corner.buffer(G)), P, P_, off=.008, r=.009)
    panel('header', rect(-1.18, 3.015, 1.18, 3.10, .015), P, BK, off=.004, r=.006, both=False)
    # quebra-sol externo fumê
    vis = [(a, z) for a, z in zip(np.linspace(-1.30, 1.30, 27), [0] * 27)]
    V, Fc = [], []
    for a, _ in vis:
        e = .035 + .15 * (1 - abs(a / 1.34) ** 6)
        for z, k in ((3.13, .02), (3.07, .55), (2.97, .92), (2.93, 1.0)): V.append(P(a, z, .012 + e * k))
        for z, k in ((2.936, .93), (2.975, .85), (3.07, .47), (3.12, .0)): V.append(P(a, z, .010 + e * k))
    n_ = 8
    for i in range(len(vis) - 1):
        for j in range(n_): Fc.append([i * n_ + j, i * n_ + (j + 1) % n_, (i + 1) * n_ + (j + 1) % n_, (i + 1) * n_ + j])
    Fc += [list(range(n_)), [(len(vis) - 1) * n_ + j for j in range(n_)][::-1]]
    recalc(obj('visor', V, Fc, BK, 40))
    for a0 in (-.9, -.3, .3, .9): panel('visor_lamp', rect(a0 - .06, 3.112, a0 + .06, 3.142, .012), P, LT, off=.045, r=.004, depth=.05, both=False)

    # --------- teto ---------
    roof = rect(-3.40, 3.115, 3.40, 3.80, .01)
    lamps = unary_union([poly((s * .46, 3.345), (s * .90, 3.345), (s * .885, 3.385), (s * .46, 3.385), r=.012) for s in (1, -1)])
    panel('roof', roof.difference(lamps.buffer(G)), P, P_, off=.008, r=.010, both=False, step=.06, area=.0035, smooth=50)
    panel('roof_lamp', lamps, P, LT, off=.002, r=.005, both=False)
    # tampa do teto
    ring = [P(a, 3.80, .008) for a in np.linspace(-3.4, 3.4, 90)]
    c0 = np.array([-1.75, 0, 3.852]); V = []; K = [1, .8, .55, .28]
    for k in K:
        for r_ in ring: q = np.array(r_); w = c0 + (q - c0) * k; w[2] = 3.80 + .052 * (1 - k ** 2.2); V.append(tuple(w))
    V.append(tuple(c0)); n_ = len(ring); Fc = []
    for i in range(len(K) - 1):
        for j in range(n_): Fc.append([i * n_ + j, i * n_ + (j + 1) % n_, (i + 1) * n_ + (j + 1) % n_, (i + 1) * n_ + j])
    for j in range(n_): Fc.append([(len(K) - 1) * n_ + j, (len(K) - 1) * n_ + (j + 1) % n_, len(V) - 1])
    recalc(obj('roof_cap', V, Fc, P_, 50))
    # defletor de teto: concha
    V, Fc = [], []; X = np.linspace(-1.02, -2.30, 15); Y = np.linspace(-1, 1, 21)
    for x in X:
        t = (-1.02 - x) / 1.28; hz = 3.70 + .37 * math.sin(t * math.pi / 2) ** .9; wy = .80 + .30 * t ** .7
        for y in Y: V.append((x, y * wy, 3.70 + (hz - 3.70) * max(0, 1 - abs(y) ** 5) ** .5 + .02 * (1 - y * y) * t))
    n_ = len(Y)
    for i in range(len(X) - 1):
        for j in range(n_ - 1): Fc.append([i * n_ + j, i * n_ + j + 1, (i + 1) * n_ + j + 1, (i + 1) * n_ + j])
    recalc(obj('spoiler', V, Fc, P_, 50)); 
    Fb = [[(len(X) - 1) * n_ + j for j in range(n_)]]; obj('spoiler_b', V, Fb, BK, 30)

    # --------- laterais ---------
    win = sidew.buffer(.016)
    d = door.difference(win.buffer(.02)); panel('door', d, P, P_, off=.010, r=.010)
    seal = win.buffer(.018).difference(sidew.buffer(-.018)); panel('win_seal', seal, P, BK, off=.004, r=.004, depth=.03, step=.05)
    panel('side_glass', sidew, P, GL, off=-.004, r=.002, depth=.004)
    panel('quarter', rect(2.10, 2.13, 2.125, 3.0), P, BK, off=.0, r=.002, depth=.01)
    panel('door_mold', rect(1.52, 1.30, 2.78, 1.375, .015), P, PL, off=.021, r=.010, depth=.03)
    rear = rect(2.815, 1.17, 3.40, 3.09, .02); hatch = rect(2.90, 1.24, 3.33, 1.72, .03)
    panel('rear', rear.difference(hatch.buffer(G)), P, P_, off=.010, r=.010); panel('hatch', hatch, P, P_, off=.010, r=.008)
    panel('hatch_h', rect(3.18, 1.45, 3.27, 1.50, .012), P, BK, off=.016, r=.004)
    panel('rear_band', rect(2.815, 1.30, 2.885, 1.375, .01), P, PL, off=.021, r=.008)
    # maçaneta
    panel('handle_c', rect(2.50, 1.92, 2.74, 2.02, .035), P, BK, off=.0125, r=.004, depth=.03)
    tube('handle', [P(2.52, 1.985, .014), P(2.54, 1.985, .045), P(2.62, 1.985, .052), P(2.70, 1.985, .045), P(2.72, 1.985, .014)], .012, PL, 8, both=True, res=4)
    # emblema lateral laranja: fio na base da cabine
    panel('accent', poly((2.815, 1.80), (3.40, 1.80), (3.40, 1.86), (2.815, 1.86), r=.0), P, OR, off=.0115, r=.001, depth=.002)
    panel('accent2', poly((1.50, 1.80), (2.80, 1.80), (2.80, 1.86), (1.50, 1.86), r=.0).intersection(door.buffer(-.012)), P, OR, off=.0115, r=.001, depth=.002)
    # caixa de roda
    band = arch.buffer(.028).difference(arch.buffer(-.045)).intersection(rect(aw - .8, .47, aw + .8, 1.4)); panel('arch', band, P, PL, off=.034, r=.014, depth=.09, step=.05, area=.003)
    fend = rect(1.95, .47, 3.40, 1.155, .02).difference(arch.buffer(.02)).difference(steps.buffer(.02)); panel('fender', fend, P, P_, off=.010, r=.010, depth=.05)
    lathe_arc("liner", AXF, RT, .615, .62, 1.21, BK)
    # estribos
    panel('step_b', steps.buffer(.01), P, BK, off=-.26, r=0, depth=0)
    st = steps.buffer(.004).difference(steps.buffer(-.02)); panel('step_f', st, P, PL, off=.012, r=.006, depth=.24, step=.05)
    for z, d0 in ((.46, 0), (.78, .03), (1.10, .05)):
        v = [P(a, z, o) for a in np.linspace(1.52, 1.90 if z > .8 else 1.81, 6) for o in (.004 - d0, -.24)]
        V = [(x, y, z) for x, y, _ in v] + [(x, y, z + .022) for x, y, _ in v]; n_ = len(v); Fc = []
        for i in range(5):
            k = i * 2; Fc += [[k, k + 2, k + 3, k + 1], [k + n_, k + 1 + n_, k + 3 + n_, k + 2 + n_], [k, k + n_, k + 2 + n_, k + 2], [k + 1, k + 3, k + 3 + n_, k + 1 + n_]]
        Fc += [[0, 1, 1 + n_, n_], [10, 10 + n_, 11 + n_, 11]]; o = recalc(obj('step', V, Fc, AL, 30)); mirror(o)
    tube('grab', [P(1.475, 1.25, .05), P(1.475, 1.26, .075), P(1.475, 1.7, .08), P(1.475, 2.2, .075), P(1.475, 2.21, .05)], .013, PL, 8, both=True, res=3)

    # retrovisores
    for z0, z1, hh in ((2.30, 2.93, .0),):
        prof = poly((-.50, 2.28), (-.30, 2.30), (-.255, 2.42), (-.27, 2.98), (-.36, 3.03), (-.49, 3.02), r=.05)
        prism('mirror', prof, 1.40, 1.66, P_, b=.035, both=True, seg=3)
        rbox('mirror_g', (-.500, 1.53, 2.77), (.012, .205, .37), CH, .005, both=True); rbox('mirror_g2', (-.500, 1.53, 2.43), (.012, .205, .19), CH, .005, both=True)
        rbox('mirror_ind', (-.262, 1.60, 2.55), (.02, .06, .10), OR, .006, both=True)
        for z in (2.36, 2.94): tube('mirror_a', [(-.62, 1.20, z), (-.50, 1.30, z + .01), (-.40, 1.44, z)], .021, PL, 8, both=True, res=4)

    # defletores laterais atrás da cabine
    V, Fc = [], []; Z = np.linspace(1.10, 3.78, 24); T = np.linspace(0, 1, 7)
    for z in Z:
        w = Wd(z) if z < 3.6 else Wd(3.6)
        for t in T: V.append((-2.292 - .50 * t, w + .010 - .055 * t * t, z))
        for t in T[::-1]: V.append((-2.292 - .50 * t, w - .014 - .055 * t * t, z))
    n_ = 14
    for i in range(len(Z) - 1):
        for j in range(n_): Fc.append([i * n_ + j, i * n_ + (j + 1) % n_, (i + 1) * n_ + (j + 1) % n_, (i + 1) * n_ + j])
    Fc += [list(range(n_)), [(len(Z) - 1) * n_ + j for j in range(n_)]]
    o = recalc(obj('fairing', V, Fc, P_, 40)); mirror(o)
    # parede traseira da cabine
    prism('cab_back', poly((-1.215, 1.05), (1.215, 1.05), (1.20, 3.1), (1.08, 3.66), (.9, 3.80), (-.9, 3.80), (-1.08, 3.66), (-1.20, 3.1), r=.06), -2.30, -2.262, P_, b=.008, plane='yz')
    for y in (-.75, -.25, .25, .75): rbox('back_rib', (-2.305, y, 2.35), (.022, .06, 2.1), P_, .009)
    # interior
    prism('dash', poly((-.30, 1.72), (-.80, 1.72), (-.84, 2.05), (-.74, 2.15), (-.32, 2.13), r=.05), -1.12, 1.12, MSH, b=.03)
    for y in (.62, -.62):
        prism('seat', poly((-1.02, 1.62), (-1.54, 1.60), (-1.62, 2.60), (-1.52, 2.64), (-1.40, 1.86), (-1.02, 1.84), r=.05), y - .25, y + .25, MSH, b=.05, seg=3); rbox('headrest', (-1.585, y, 2.76), (.10, .28, .20), MSH, .04, 3)
    lathe('wheel', [(.215, .0), (.226, .012), (.237, 0), (.226, -.012), (.215, 0)], MSH, 28, 'z', (0, 0, 0)); w = lib.PARTS[-1]; w.data.transform(Matrix.Translation((-.92, .62, 2.16)) @ Matrix.Rotation(-.55, 4, 'Y'))
    rbox('in_floor', (-1.3, 0, 1.40), (1.9, 2.3, .4), MSH, .02); rbox('in_back', (-2.0, 0, 2.3), (.35, 2.3, 1.7), MSH, .03); rbox('in_roof', (-1.5, 0, 3.12), (1.4, 2.2, .06), MSH, .02)
    rbox('curtain', (-1.62, 1.14, 2.6), (.5, .05, .8), MSH, .02, both=True)
    take('tractor')

    # ================= chassi do cavalo =================
    AXR = -5.05
    prism('rail', poly((-.9, .72), (-2.9, .72), (-5.92, .74), (-5.92, .96), (-3.2, .99), (-.9, .99)), .385, .46, CS, b=.006, both=True)
    for x in (-2.55, -3.35, -4.3, -5.0, -5.6): rbox('cross', (x, 0, .85), (.09, .80, .16), CS, .01)
    rbox('tail', (-5.93, 0, .84), (.05, .95, .20), CS, .012)
    # motor/câmbio, escapamento
    prism('engine', poly((-.6, .55), (-2.2, .52), (-3.0, .62), (-3.0, .9), (-2.3, 1.12), (-.6, 1.12), r=.05), -.34, .34, BK, b=.05)
    rbox('axle_f', (AXF, 0, .47), (.12, 1.7, .12), CS, .02); cyl('axle_r', (AXR, 0, .505), .085, 1.7, CS, 'y', 16); lathe('diff', [(0, -.22), (.12, -.21), (.21, -.12), (.23, 0), (.21, .12), (.12, .21), (0, .22)], CS, 24, 'x', (AXR, 0, .50))
    tube('shaft', [(-3.0, 0, .74), (AXR + .2, 0, .55)], .05, CS, 12)
    for s in (1, -1):
        for x in (AXR - .36, AXR + .36): cyl('airbag', (x, s * .52, .70), .115, .24, RU, 'z', 20, .03)
        tube('spring', [(AXR + .75, s * .52, .62), (AXR + .3, s * .52, .50), (AXR, s * .52, .47), (AXR - .42, s * .52, .55)], .035, CS, 6, res=3)
        tube('shock', [(AXF + .25, s * .62, .45), (AXF + .32, s * .60, .95)], .035, BK, 10)
    # tanques laterais, caixas e saia
    pr = lambda x0, x1, z0, z1, r: poly((x0, z0), (x1, z0), (x1, z1), (x0, z1), r=r)
    prism('tank', poly((.62, .36), (1.20, .36), (1.20, .98), (.62, .98), r=.11), -3.72, -2.36, AL, b=.022, plane='yz', seg=3)
    prism('tank2', poly((-.62, .36), (-1.20, .36), (-1.20, .98), (-.62, .98), r=.11), -3.22, -2.36, AL, b=.022, plane='yz', seg=3)
    for x in (-2.62, -3.04, -3.46):
        o = poly((.608, .35), (1.212, .35), (1.212, .992), (.608, .992), r=.115); i = poly((.622, .362), (1.198, .362), (1.198, .978), (.622, .978), r=.11)
        prism('strap', o.difference(i), x - .03, x + .03, CS, b=.004, plane='yz')
        if x > -3.2: prism('strap', affinity.scale(o.difference(i), -1, 1, origin=(0, 0)), x - .03, x + .03, CS, b=.004, plane='yz')
    cyl('cap', (-2.52, 1.02, 1.0), .055, .05, BK, 'z', 20); cyl('cap2', (-2.52, -1.02, 1.0), .055, .05, OR, 'z', 20)
    rbox('ebs', (-3.55, -.92, .66), (.50, .52, .56), PL, .04, 3); rbox('ebs2', (-3.55, -.92, .955), (.46, .48, .04), BK, .012)
    for z in (.45, .62): cyl('air', (-3.98, 1.02 - 0, z), .10, .40, AL, 'x', 20, .03) if 0 else None
    # saia aerodinâmica pintada (deixa o tanque à mostra embaixo)
    Sk = lambda u, z, o=0.0: (u, 1.238 + o - .02 * max(0, (.75 - z)) ** 2, z)
    for x0, x1 in ((-2.93, -2.30), (-3.60, -2.945), (-4.33, -3.615)):
        p = rect(x0, .60, x1, 1.045, .025)
        if x1 < -3.6: p = p.difference(Point(AXR, RT).buffer(.64, quad_segs=24))
        panel('skirt', p, Sk, P_, off=0, r=.010, depth=.03); 
        q = rect(x0, .60, x1, .635).intersection(p.buffer(-.01)); panel('skirt_l', q, Sk, OR, off=.0015, r=.0005, depth=.002)
    # passadiço
    for x in np.arange(-2.52, -3.95, -.115): rbox('grate', (x, 0, 1.055), (.075, 1.0, .02), AL, .004)
    rbox('grate_f', (-3.2, .52, 1.045), (1.55, .04, .05), CS, .008, both=True)
    # quinta roda
    fw = poly((-4.12, -.42), (-4.55, -.46), (-4.98, -.40), (-5.12, -.22), (-4.80, -.055), (-4.80, .055), (-5.12, .22), (-4.98, .40), (-4.55, .46), (-4.12, .42), r=.05); prism('fifth', fw, 1.075, 1.125, CS, b=.01, plane='xy')
    prism('fifth_b', poly((-4.35, .98), (-4.85, .98), (-4.72, 1.08), (-4.48, 1.08)), .30, .42, CS, b=.008, both=True); rbox('fifth_p', (-4.6, 0, .995), (.95, .92, .025), CS, .006)
    # mangueiras espirais
    for y, mt in ((-.22, OR), (0, BK), (.22, RED)):
        q = [(-2.34 - .62 * t, y + .035 * math.cos(t * 75), 1.62 - .26 * math.sin(math.pi * t) + .035 * math.sin(t * 75)) for t in np.linspace(0, 1, 72)]; tube('hose', q, .009, mt, 4, res=1); cyl('coupling', (-2.33, y, 1.62), .025, .06, CS, 'x', 12)
    rbox('hose_p', (-2.325, 0, 1.62), (.03, .62, .14), CS, .01)
    # para-lamas traseiros do cavalo
    for a0, a1, m_ in ((.18, .82, PL), (.86, 2.28, PL), (2.32, 2.92, PL)): arc_fender('mud', AXR, RT, .575, a0, a1, .62, 1.245, m_)
    for y in (.93,): 
        rbox('flap', (AXR - .66, y, .42), (.02, .58, .34), RU, .006, both=True)
        rbox('tail_l', (-5.86, .84, .80), (.07, .42, .13), BK, .02, both=True); rbox('tail_r', (-5.90, .76, .80), (.02, .18, .09), RED, .008, both=True); rbox('tail_o', (-5.90, .95, .80), (.02, .12, .09), OR, .008, both=True)
        tube('tail_a', [(-5.80, .46, .80), (-5.84, .66, .80)], .025, CS, 8, both=True)
    take('tractor')

    # ================= semirreboque porta-contêiner =================
    CF = -3.02; CL = 12.192; CR = CF - CL; ZT = 1.155
    AX = (-10.95, -12.26, -13.57)
    prism('beam', poly((CF - .02, 1.14), (CR + .03, 1.14), (CR + .03, .93), (-13.9, .80), (-7.35, .78), (-6.55, .985), (CF - .02, 1.0)).difference(unary_union([Point(x, .955).buffer(.055) for x in np.arange(-7.9, -10.2, -.42)])), .44, .56, CS, b=.007, both=True)
    prism('flange', poly((-6.5, .985), (-7.32, .775), (-13.9, .795), (-15.1, .925), (-15.1, .910), (-13.9, .778), (-7.32, .757), (-6.5, .968)), .41, .59, CS, b=.003, both=True)
    for x in (CF - .10, CF - 1.4, -5.6, -6.7, -7.6, -8.6, -9.6, -10.3, -11.6, -12.9, -14.2, CR + .09):
        wide = x in (CF - .10, CR + .09) or x in (-8.6,); rbox('xmem', (x, 0, 1.065), (.16 if wide else .09, 2.42 if wide else 1.0, .13), CS, .012)
    for x in (CF - .10, -8.95, -9.30, CR + .09):
        for s in (1, -1): rbox('lock', (x, s * 1.13, 1.135), (.20, .20, .045), CS, .012); cyl('lock_p', (x, s * 1.13, 1.04), .035, .12, AL, 'z', 12); tube('lock_h', [(x, s * 1.15, 1.02), (x + .06, s * 1.235, 1.0)], .010, CS, 6)
    prism('king', poly((CF - .15, .985), (CF - 2.5, .985), (CF - 2.5, 1.0), (CF - .15, 1.0)), -.6, .6, CS, b=.002); cyl('pin', (-4.62, 0, .94), .045, .12, AL, 'z', 16)
    # patolas
    for s in (1, -1):
        rbox('leg', (-7.05, s * .78, .82), (.14, .14, .58), CS, .012); rbox('leg_i', (-7.05, s * .78, .50), (.10, .10, .32), AL, .008); rbox('foot', (-7.05, s * .78, .335), (.26, .24, .03), CS, .008)
        tube('brace', [(-7.05, s * .78, .75), (-7.75, s * .56, .92)], .025, CS, 8)
    tube('leg_x', [(-7.05, -.78, .62), (-7.05, .78, .62)], .025, CS, 8); tube('crank', [(-7.05, .86, .92), (-7.05, 1.12, .92), (-7.05, 1.16, .80), (-7.05, 1.24, .78)], .012, AL, 6, res=3)
    # proteção lateral (grade de alumínio, como na referência)
    for z in (.46, .70, .92): rbox('guard', (-8.98, 1.215, z), (2.62, .028, .115), AL, .008, both=True)
    for x in (-7.85, -8.98, -10.12): rbox('guard_p', (x, 1.185, .72), (.05, .035, .72), CS, .006, both=True); tube('guard_a', [(x, .56, 1.04), (x, 1.18, 1.03)], .025, CS, 6, both=True)
    # caixa de ferramentas, estepe e reservatórios
    rbox('toolbox', (-7.98 - .1, -.90, .66), (.62, .46, .44), PL, .03, 3); rbox('tb_h', (-8.08, -1.135, .74), (.12, .012, .04), AL, .004)
    cyl('res', (-9.4, .80, .72), .125, .70, CS, 'x', 22, .04); cyl('res2', (-9.4, -.80, .72), .125, .70, CS, 'x', 22, .04)
    # eixos e suspensão
    for x in AX:
        cyl('ax', (x, 0, .505), .065, 2.0, CS, 'y', 16); 
        for s in (1, -1):
            tube('arm', [(x + .56, s * .50, .66), (x + .25, s * .50, .52), (x, s * .50, .50), (x - .36, s * .50, .56)], .045, CS, 6, res=3); rbox('hang', (x + .56, s * .50, .74), (.16, .10, .24), CS, .015); cyl('bag', (x - .34, s * .50, .69), .125, .22, RU, 'z', 20, .03); tube('sh', [(x + .2, s * .42, .54), (x - .02, s * .42, .84)], .03, BK, 8)
        arc_fender('mudt', x, RT, .56, .42, 2.72, .80, 1.235, PL)
        tube('mud_s', [(x, .56, 1.0), (x, 1.02, 1.055)], .018, CS, 6, both=True)
    rbox('flapt', (AX[2] - .66, 1.02, .46), (.02, .40, .42), RU, .006, both=True)
    # traseira: travessa, para-choque e lanternas
    rbox('rb', (CR + .16, 0, .56), (.08, 2.36, .12), CS, .02)
    for s in (1, -1): prism('rb_a', poly((CR + .12, .52), (CR + .24, .52), (CR + .50, .95), (CR + .20, .95)), s * .52 - .03, s * .52 + .03, CS, b=.006)
    rbox('lbar', (CR + .06, 0, .83), (.07, 2.30, .17), CS, .015)
    for s in (1, -1):
        rbox('l_red', (CR + .02, s * .98, .83), (.03, .20, .11), RED, .01); rbox('l_or', (CR + .02, s * .78, .83), (.03, .15, .11), OR, .01); rbox('l_w', (CR + .02, s * .64, .83), (.03, .09, .11), LT, .01)
    rbox('plate', (CR + .018, 0, .83), (.012, .42, .12), M['white'], .004)
    for x in (-5.0, -6.3, -8.4, -9.7, -11.6, -12.9, -14.4): rbox('sidelamp', (x, 1.225 if x < -7 and x > -10.2 else .585, 1.03 if x < -7 and x > -10.2 else 1.07), (.10, .02, .035), OR, .006, both=True)
    take('trailer')

    # ================= rodas =================
    def tire(w, r=RT, rim=.292):
        h = w / 2; prof = [(rim, -h + .055), (rim + .012, -h + .02), (rim + .035, -h + .006), (rim + .075, -h), (rim + .078, -h - .002), (rim + .083, -h - .002), (rim + .086, -h), (r - .075, -h + .004), (r - .070, -h + .001), (r - .062, -h + .001), (r - .057, -h + .005), (r - .032, -h + .012), (r - .010, -h + .028), (r - .002, -h + .045)]
        gr = 4 if w < .34 else 5; tw = w - .09; pitch = tw / (gr + 1); L = [(r, -h + .05)]
        for i in range(gr):
            c = -tw / 2 + pitch * (i + 1); L += [(r, c - .008), (r - .014, c - .005), (r - .014, c + .005), (r, c + .008)]
        L.append((r, h - .05)); full = prof + L + [(a, -b) for a, b in prof[::-1]]
        return full
    def disc(name, cone, face, mat, holes=10, hub=None):
        """disco com furos ovais: mapeado (θ, r) sobre o perfil do cone"""
        rin, rout = .165, .268; cyc = 2 * math.pi
        S = .22  # raio de referência p/ desenrolar
        strip = rect(0, rin, cyc * S, rout); cut = [affinity.scale(Point((i + .5) * cyc * S / holes, .222).buffer(.0265, quad_segs=6), 1.0, 1.15) for i in range(holes)]
        p = strip.difference(unary_union(cut)); f = pchip(*zip(*cone))
        mp = lambda u, r, o=0.0: (r * math.cos(u / S), f(r) + o, r * math.sin(u / S))
        panel(name, p, mp, mat, off=0, r=.0, depth=.014, both=False, step=.02, area=.0009, smooth=45)
    n = 60
    # dianteira (disco convexo)
    y0 = .150
    lathe('t', tire(.315), RU, n)
    rimp = [(.262, -.13), (.285, -.14), (.292, -.148), (.297, -.140), (.288, -.12), (.268, -.10), (.262, 0), (.268, .10), (.288, .12), (.297, .140), (.292, .148), (.283, .144), (.268, .12)]
    lathe('rim', rimp, AL, n, smooth=50); disc('disc', [(.165, .118), (.20, .108), (.25, .075), (.268, .06)], 1, AL)
    lathe('hub', [(.166, .10), (.166, .119), (.125, .121), (.100, .124), (.098, .160), (.090, .178), (.070, .186), (0, .188)], AL, 40, smooth=35)
    lathe('hubc', [(.062, .186), (.060, .196), (.05, .200), (0, .201)], CS, 28)
    nuts(.1435, .121, .0155, CH); lathe('drum', [(.0, .02), (.205, .02), (.21, -.10), (0, -.10)], CS, 32); take('wheel_front')
    # tração (par, disco côncavo)
    for c in (0, -.345): lathe('t', tire(.300), RU, n, c=(0, c, 0)); lathe('rim', [(a, b + c) for a, b in rimp], AL, n, smooth=50)
    disc('disc', [(.165, -.055), (.20, -.050), (.25, -.03), (.268, -.02)], 1, AL)
    lathe('hub', [(.166, -.075), (.166, -.054), (.120, -.052), (.108, -.040), (.106, .06), (.098, .085), (.080, .095), (0, .098)], CS, 40, smooth=35); nuts(.1435, -.054, .0155, CH, .035)
    nuts(.082, .092, .008, AL, .010, 8); lathe('drum', [(.0, -.12), (.205, -.12), (.21, -.42), (0, -.42)], CS, 32); take('wheel_drive')
    # carreta (single largo)
    lathe('t', tire(.385), RU, n); lathe('rim', [(a, b * 1.25) for a, b in rimp], AL, n, smooth=50); disc('disc', [(.165, .088), (.20, .080), (.25, .055), (.268, .04)], 1, AL)
    lathe('hub', [(.166, .07), (.166, .089), (.118, .091), (.106, .098), (.104, .150), (.092, .170), (0, .174)], CS, 40, smooth=35); nuts(.1435, .089, .0155, CH, .032)
    lathe('drum', [(.0, .0), (.205, .0), (.21, -.16), (0, -.16)], CS, 32); take('wheel_trailer')

    # ================= contêiner 40' HC =================
    H, Wc, z0 = 2.896, 2.438, ZT; WH = M['container']; e = Wc / 2
    def corr(L, h, pitch, d):
        k = round(L / pitch); p = L / k; q = []
        for i in range(k): u = -L / 2 + i * p; q += [(u, 0), (u + p * .26, 0), (u + p * .50, -d), (u + p * .76, -d)]
        q.append((L / 2, 0)); return q
    xc = CF - CL / 2
    def wall(name, L, h, zb, d, mp, pitch=.278):
        q = corr(L, h, pitch, d); V = []; Z = np.linspace(0, h, 5)
        for z in Z: V += [mp(u, zb + z, o) for u, o in q]
        n = len(q); Fc = [[i + j * n, i + 1 + j * n, i + 1 + (j + 1) * n, i + (j + 1) * n] for j in range(len(Z) - 1) for i in range(n - 1)]
        o = obj(name, V, Fc, WH, 20); return o
    o = wall('side', CL - .30, H - .26, z0 + .16, .036, lambda u, z, o: (xc - u, e - .012 + o, z)); recalc_out(o, (0, 1, 0)); mirror(o)
    o = wall('front', Wc - .26, H - .26, z0 + .16, .040, lambda u, z, o: (CF - .02 + o, u, z), .24); recalc_out(o, (1, 0, 0))
    # teto corrugado (ondas transversais)
    q = corr(CL - .35, 1, .21, .02); V = [(xc - u, s * (e - .05), z0 + H - .035 + o) for s in (-1, 1) for u, o in q]; n_ = len(q)
    o = obj('ctop', V, [[i, i + 1, i + 1 + n_, i + n_] for i in range(n_ - 1)], WH, 20); recalc_out(o, (0, 0, 1))
    for s in (1, -1):
        for x in (CF - .089, CR + .089):
            for z in (z0 + .059, z0 + H - .059): rbox('cast', (x, s * (e - .081), z), (.178, .162, .118), WH, .012, 2); prism('cast_h', affinity.scale(Point(x, z).buffer(.032), 1.35, 1), s * (e - .01) - .012, s * (e - .01) + .0125, BK, b=0)
        rbox('rail_t', (xc, s * (e - .03), z0 + H - .05), (CL - .3, .06, .08), WH, .01); rbox('rail_b', (xc, s * (e - .025), z0 + .085), (CL - .3, .05, .15), WH, .01)
        rbox('post_f', (CF - .075, s * (e - .06), z0 + H / 2), (.12, .12, H - .22), WH, .014); rbox('post_r', (CR + .075, s * (e - .06), z0 + H / 2), (.14, .12, H - .22), WH, .014)
        for k in (0, 1): pass
    rbox('ff', (CF - .06, 0, z0 + H - .05), (.10, Wc - .3, .10), WH, .012); rbox('ffb', (CF - .06, 0, z0 + .08), (.10, Wc - .3, .15), WH, .012)
    rbox('rf', (CR + .06, 0, z0 + H - .06), (.12, Wc - .3, .12), WH, .012); rbox('rfb', (CR + .06, 0, z0 + .07), (.12, Wc - .3, .13), WH, .012)
    for x in np.arange(CF - .35, CR + .3, -.31): rbox('cross_c', (x, 0, z0 + .075), (.05, Wc - .1, .11), CS, .006)
    # portas
    for s in (1, -1):
        w = Wc / 2 - .14; rbox('door', (CR + .055, s * (w / 2 + .008), z0 + H / 2 + .01), (.05, w - .012, H - .28), WH, .012)
        for j in range(5): rbox('dpan', (CR + .028, s * (w / 2 + .008), z0 + .42 + j * .52), (.03, w - .16, .30), WH, .012)
        for y in (.26, .82): 
            cyl('bar', (CR + .002, s * y, z0 + H / 2), .017, H - .16, AL, 'z', 12); 
            for z in (z0 + .16, z0 + .8, z0 + 1.45, z0 + 2.1, z0 + H - .16): rbox('brk', (CR + .012, s * y, z), (.03, .085, .06), AL, .006)
            rbox('hnd', (CR - .012, s * (y + (.13 if y < .5 else -.13)), z0 + 1.05), (.014, .30, .035), AL, .005)
        for z in (z0 + .35, z0 + 1.0, z0 + 1.75, z0 + 2.45): rbox('hinge', (CR + .022, s * (e - .09), z), (.05, .10, .13), WH, .01)
    take('container')
    return groups

def recalc_out(o, d):
    me = o.data; n = sum((p.normal * p.area for p in me.polygons), Vector())
    if n.dot(Vector(d)) < 0: me.flip_normals()

def aimed(name, p, n, r, rim, lens):
    """módulo óptico: refletor + lente voltados para n"""
    rot = Vector((0, 1, 0)).rotation_difference(n).to_matrix().to_4x4()
    for k, prof, mt in (('r', [(r * .72, -.035), (r * .90, .0), (r, .012), (r * 1.04, .008), (r * 1.04, -.03)], rim), ('l', [(r * .74, -.028), (r * .66, -.008), (r * .40, .008), (0, .014)], lens)):
        lathe(name + k, prof, mt, 28, smooth=50); o = lib.PARTS[-1]; o.data.transform(Matrix.Translation(p) @ rot); mirror(o)

def nuts(R, y, r, mat, h=.022, n=10):
    for i in range(n):
        t = 2 * math.pi * i / n; c = (R * math.cos(t), y + h / 2, R * math.sin(t)); lathe('nut', [(r, -h / 2), (r, h / 2 - .003), (r - .003, h / 2), (r * .55, h / 2 + .001), (r * .5, h / 2 + .010), (0, h / 2 + .011)], mat, 6, c=c, smooth=30)

def louver(name, P, w, z, t, mat):
    """aleta da grade com perfil de asa"""
    A = np.linspace(-w, w, 15); prof = [(.012, t * .42), (.016, .0), (.004, -t * .30), (-.045, -t * .42), (-.05, -t * .32), (-.03, t * .1), (-.02, t * .40)]
    V, F = [], []
    for a in A:
        for o, dz in prof: V.append(P(a, z + dz, o))
    n = len(prof)
    for i in range(len(A) - 1):
        for j in range(n): F.append([i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j])
    recalc(obj(name, V, F, mat, 40))

def arc_fender(name, x, z, r, a0, a1, y0, y1, mat):
    """para-lama: arco de a0 a a1 (rad, 0 = frente) com aba lateral"""
    A = np.linspace(a0, a1, max(6, int((a1 - a0) * 12))); prof = [(r, y0), (r + .004, y1 - .02), (r - .002, y1 - .004), (r - .012, y1), (r - .055, y1), (r - .055, y1 - .012), (r - .016, y1 - .014), (r - .010, y0)]
    V = [(x + p * math.cos(a), y, z + p * math.sin(a)) for a in A for p, y in prof]; n = len(prof); F = []
    for i in range(len(A) - 1):
        for j in range(n): F.append([i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j])
    F += [list(range(n)), [(len(A) - 1) * n + j for j in range(n)]]
    o = recalc(obj(name, V, F, mat, 35)); mirror(o)

def lathe_arc(name, x, z, r, y0, y1, mat, *_):
    A = np.linspace(-.1, math.pi + .1, 24); V = [(x + r * math.cos(a), y, z + r * math.sin(a)) for a in A for y in (y0, y1)]
    F = [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(len(A) - 1)]; o = obj(name, V, F, mat, 40); mirror(o)

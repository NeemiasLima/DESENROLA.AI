"""Objetos de cena próprios: mechas, ondas de creme, respingos, cerejas, globos, bobes, pente, nuvens."""
import bpy, math, random
from mathutils import Vector, Quaternion
from pote import material, hexlin

def _obj(nome, v, f, mat, liso=True):
    me = bpy.data.meshes.new(nome); me.from_pydata(v, [], f)
    if liso: me.shade_smooth()
    me.materials.append(mat); o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o); return o

def mecha(fn, largura, mat, n=260, sulcos=20, esp=.26, prof=.075, ponta=(.08, .12), giro=None):
    """Varre uma seção achatada com sulcos (fios) por uma curva. fn(t)->Vector"""
    m = sulcos * 6; v, f = [], []
    pts = [fn(i / n) for i in range(n + 1)]
    ref = None
    for i, p in enumerate(pts):
        t = i / n; tg = (pts[min(n, i+1)] - pts[max(0, i-1)]).normalized()
        if ref is None: ref = tg.orthogonal().normalized()
        ref = (ref - tg * ref.dot(tg)).normalized(); nn = giro(t, p) if giro else ref
        nn = (nn - tg * nn.dot(tg)).normalized(); bi = tg.cross(nn)
        k = min(1, t / ponta[0]) ** .6 if ponta[0] else 1; k *= min(1, (1 - t) / ponta[1]) ** .6 if ponta[1] else 1; k = max(k, .01)
        for j in range(m):
            a = j / m * 2 * math.pi; s = 1 + prof * math.cos(a * sulcos) * (.6 + .4 * math.sin(a * 3 + 1)) + .05 * math.cos(a * 7 + 2)
            v.append(p + bi * (math.cos(a) * largura * s * k) + nn * (math.sin(a) * largura * esp * s * k))
    for i in range(n):
        for j in range(m):
            q = (j + 1) % m; f.append((i*m+j, i*m+q, (i+1)*m+q, (i+1)*m+j))
    return _obj('mecha', v, f, mat)

def cacho(pos, comp, raio, voltas, larg, mat, eixo=(0, 0, -1), fase=0, abre=0, **k):
    """Cacho em mola: a face larga da mecha fica voltada para fora."""
    q = Vector((0, 0, 1)).rotation_difference(Vector(eixo).normalized()); pos = Vector(pos)
    def fn(t):
        a = t * voltas * 2 * math.pi + fase; r = raio * (1 + abre * (t - .5))
        return pos + q @ Vector((r * math.cos(a), r * math.sin(a), t * comp))
    def giro(t, p):
        a = t * voltas * 2 * math.pi + fase; return q @ Vector((math.cos(a), math.sin(a), 0))
    return mecha(fn, larg, mat, n=max(120, int(voltas * 64)), giro=giro, **k)

def onda(mat, z=0, larg=30, prof=9, y0=-3, amp=.5, seed=0, nx=260, ny=110, sobe=.0):
    v, f = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x = (i / nx - .5) * larg; w = j / ny; y = y0 + w * prof
            q = x * .55 + 1.3 * math.sin(y * .5 + seed) + .5 * math.sin(x * .9 + seed * 2)
            h = math.sin(q + seed) * .55 + math.sin(q * 1.8 + y * .8 + seed * 3) * .26 + math.exp(-3.2 * math.sin(q * .8 + y * .35 + seed) ** 2) * .6
            v.append((x, y, z + amp * h + sobe * w * w))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; f.append((a, a+1, a+nx+2, a+nx+1))
    return _obj('onda', v, f, mat)

def esfera(pos, r, mat, esc=(1, 1, 1), seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=pos); o = bpy.context.object
    o.scale = esc; o.data.shade_smooth(); o.data.materials.append(mat); return o

def cilindro(pos, r, h, mat, chanfro=.06, rot=(0, 0, 0), seg=128):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=h, location=pos, rotation=rot); o = bpy.context.object
    b = o.modifiers.new('b', 'BEVEL'); b.width = chanfro; b.segments = 5; b.limit_method = 'ANGLE'
    o.data.shade_smooth(); o.data.materials.append(mat); s = o.modifiers.new('w', 'WEIGHTED_NORMAL'); return o

def caixa(pos, tam, mat, chanfro=.05, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos, rotation=rot); o = bpy.context.object; o.scale = tam
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('b', 'BEVEL'); b.width = chanfro; b.segments = 5; o.data.shade_smooth(); o.data.materials.append(mat); o.modifiers.new('w', 'WEIGHTED_NORMAL'); return o

def tubo(pts, r, mat, afina=None):
    c = bpy.data.curves.new('tubo', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True
    s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.resolution_u = 24
    for i, (b, p) in enumerate(zip(s.bezier_points, pts)):
        b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'; b.radius = afina[i] if afina else 1
    c.materials.append(mat); o = bpy.data.objects.new('tubo', c); bpy.context.scene.collection.objects.link(o); return o

def respingo(pos, esc, mat, seed=0, dir=1):
    """Línguas de creme afinando com gota na ponta, como as que saem de trás dos potes no conceito."""
    rnd = random.Random(seed); x0, y0, z0 = pos; g = []
    for ang, comp, cur, r in ((.05, 3.3, 2.9, .56), (1.25, 3.0, -2.1, .34)):
        a = ang + rnd.uniform(-.12, .12); x = z = 0; pts = [(x0 - .8 * dir * esc, y0, z0 - .3 * esc)]; rs = [1.5]; n = 7
        for i in range(n):
            t = i / (n - 1); pts.append((x0 + x * dir * esc, y0 + (.25 * math.sin(t * 4 + seed) - .5 * t) * esc, z0 + z * esc)); rs.append((1 - t) ** .8 * .95 + .13)
            a += cur / n; x += math.cos(a) * comp / n; z += math.sin(a) * comp / n
        rs[-1] = .34; g.append(tubo(pts, r * esc, mat, rs)); p = pts[-1]
        g.append(esfera(p, r * esc * .52, mat, (1, 1, 1.12)))
        q = (p[0] + math.cos(a) * .62 * dir * esc, p[1], p[2] + math.sin(a) * .62 * esc); g.append(esfera(q, r * esc * .3, mat, (1, 1, 1.15)))
    return g

def cerejas(pos, r, mc, mh, mf=None, rot=0):
    g = []; x, y, z = pos
    for dx, dz, k in ((-1.05, 0, 1), (1.0, -.35, .94)):
        v, f = [], []; S, A = 64, 40
        for i in range(A + 1):
            ph = i / A * math.pi
            for j in range(S):
                a = j / S * 2 * math.pi; rr = math.sin(ph) * (1 + .03 * math.cos(a)); h = math.cos(ph)
                h -= .34 * math.exp(-(ph / .42) ** 2)
                v.append((x + (dx + rr * math.cos(a)) * r * k, y + rr * math.sin(a) * r * k, z + (dz + h * .95) * r * k))
        for i in range(A):
            for j in range(S): q = (j+1) % S; f.append((i*S+j, (i+1)*S+j, (i+1)*S+q, i*S+q))
        g.append(_obj('cereja', v, f, mc))
        g.append(tubo([(x+dx*r*k, y, z+(dz+.62)*r*k), (x+dx*r*.75, y+.05, z+r*1.7), (x+.25*r, y, z+r*2.9)], .055 * r, mh, [1, .8, 1.3]))
    if mf:
        v, f = [], []; n = 24
        for i in range(n + 1):
            t = i / n; w = math.sin(math.pi * t ** .8) * .55 * r
            for s in (-1, -.5, 0, .5, 1): v.append((x + .25*r + t * 1.9 * r, y - .1 + s * w * .7, z + 2.9*r + s * w * .8 + math.sin(t * 2.6) * .35 * r - abs(s) * -.08 * r))
        for i in range(n):
            for j in range(4): a = i*5+j; f.append((a, a+1, a+6, a+5))
        g.append(_obj('folha', v, f, mf))
    p = bpy.data.objects.new('cerejas', None); p.location = pos; bpy.context.scene.collection.objects.link(p); bpy.context.view_layer.update()
    for o in g: o.parent = p; o.matrix_parent_inverse = p.matrix_world.inverted()
    p.rotation_euler = (0, rot, 0); return p

def globo(pos, r, mat, rot=.3):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=34, ring_count=18, radius=r, location=pos, rotation=(rot, .2, .4)); o = bpy.context.object
    o.data.materials.append(mat); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.inset(thickness=r*.008, depth=-r*.01, use_individual=True); bpy.ops.object.mode_set(mode='OBJECT'); return o

def estrela(pos, r, mat, rot=(math.pi/2, 0, 0), pontas=5, dentro=.52, esp=.3):
    n = pontas * 2; v = [(math.sin(i/n*2*math.pi)*r*(1 if i % 2 == 0 else dentro), math.cos(i/n*2*math.pi)*r*(1 if i % 2 == 0 else dentro), 0) for i in range(n)]
    o = _obj('estrela', v, [tuple(range(n))], mat); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = r*esp; s.offset = 0
    b = o.modifiers.new('b', 'BEVEL'); b.width = r*.12; b.segments = 6; o.location = pos; o.rotation_euler = rot; return o

def bobe(pos, r, h, mat, rot=(0, math.pi/2, 0)):
    """Bobe de cabelo: cilindro de grade, com aros."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=r, depth=h, end_fill_type='NOTHING', location=pos, rotation=rot); o = bpy.context.object
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.subdivide(number_cuts=0)
    bpy.ops.object.mode_set(mode='OBJECT')
    import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); L = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > .01]
    bmesh.ops.subdivide_edges(bm, edges=L, cuts=9, use_grid_fill=True); bm.to_mesh(o.data); bm.free()
    w = o.modifiers.new('w', 'WIREFRAME'); w.thickness = r*.085; w.use_even_offset = False; s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
    o.data.materials.append(mat)
    for z in (-h/2, h/2):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=r*.08, major_segments=64); t = bpy.context.object
        t.data.shade_smooth(); t.data.materials.append(mat); t.parent = o; t.location = (0, 0, z)
    return o

def pente(pos, k, mat, rot=(0, 0, 0)):
    g = [caixa((0, 0, 0), (.42, .16, 3.2), mat, .08)]
    for i in range(13): g.append(caixa((.62, 0, -1.45 + i*.24), (.95, .1, .11), mat, .045))
    p = bpy.data.objects.new('pente', None); bpy.context.scene.collection.objects.link(p)
    for o in g: o.parent = p
    p.location = pos; p.scale = (k,)*3; p.rotation_euler = rot; return p

def nuvem(pos, k, mat, seed=0, n=16):
    rnd = random.Random(seed); g = []
    for i in range(n):
        a = rnd.uniform(-1, 1); r = (1 - abs(a)**1.6 * .55) * rnd.uniform(.75, 1.1)
        g.append(esfera((pos[0] + a*2.9*k, pos[1] + rnd.uniform(-.6, .6)*k, pos[2] + rnd.uniform(-.1, .55)*k*(1-abs(a))), r*k, mat))
    return g

def gota(pos, r, mat, alonga=1.5, rot=(0, 0, 0)):
    v, f = [], []; S, A = 40, 30
    for i in range(A + 1):
        ph = i / A * math.pi; rr = math.sin(ph) * (math.sin(ph / 2) ** 1.2); h = math.cos(ph) * alonga
        for j in range(S): a = j/S*2*math.pi; v.append((rr*math.cos(a)*r*1.15, rr*math.sin(a)*r*1.15, h*r))
    for i in range(A):
        for j in range(S): q = (j+1) % S; f.append((i*S+j, (i+1)*S+j, (i+1)*S+q, i*S+q))
    o = _obj('gota', v, f, mat); o.location = pos; o.rotation_euler = rot; return o

def morango(pos, r, mv, ms, mf, rot=(0, 0, 0)):
    """Morango com covinhas, sementes e coroa de folhas."""
    p = bpy.data.objects.new('morango', None); bpy.context.scene.collection.objects.link(p)
    def raio(t): return math.sin(math.pi * t ** .62) ** .78 * (.98 - .20 * t)      # t: 0 topo, 1 ponta
    def ponto(t, a, k=1): q = raio(t) * k; return Vector((q * math.cos(a), q * math.sin(a), .95 - 2.15 * t))
    sem = []
    for i in range(11):
        t = .11 + .80 * i / 10; n = max(4, round(raio(t) * 13))
        for j in range(n): sem.append((t, (j + .5 * (i % 2)) / n * 2 * math.pi))
    pos_s = [ponto(*q) for q in sem]
    S, A = 150, 110; v, f = [], []
    for i in range(A + 1):
        t = .002 + .996 * i / A
        for j in range(S):
            c = ponto(t, j / S * 2 * math.pi); d = min((c - q).length_squared for q in pos_s)
            v.append(c * (1 - .055 * math.exp(-d / .0052)))
    for i in range(A):
        for j in range(S): q = (j + 1) % S; f.append((i*S+j, (i+1)*S+j, (i+1)*S+q, i*S+q))
    g = [_obj('polpa', v, f, mv)]
    base = esfera((0, 0, 0), .042, ms, seg=12); base.scale = (.72, .5, 1.25); me = base.data
    for (t, a), q in zip(sem, pos_s):
        o = bpy.data.objects.new('semente', me); bpy.context.scene.collection.objects.link(o); o.location = q * .972
        n = Vector((math.cos(a), math.sin(a), .35 - .5 * t)); o.rotation_euler = n.to_track_quat('Y', 'Z').to_euler(); o.scale = (.72, .5, 1.25); g.append(o)
    bpy.data.objects.remove(base)
    for k in range(8):
        a = k / 8 * 2 * math.pi + .2; vv, ff = [], []; n = 16; comp = .95 if k % 2 else .78
        for i in range(n + 1):
            t = i / n; w = .27 * math.sin(math.pi * min(1, t * .86 + .10)) ** .9 * (1 - t ** 5); d = .06 + t * comp
            for s in (-1, -.5, 0, .5, 1): vv.append((d * math.cos(a) - s * w * math.sin(a), d * math.sin(a) + s * w * math.cos(a), .97 + .16 * math.sin(t * 2.4) - .30 * t * t + .05 * abs(s) + (.12 * t if k % 2 else 0)))
        for i in range(n):
            for j in range(4): b = i*5+j; ff.append((b, b+1, b+6, b+5))
        o = _obj('folha', vv, ff, mf); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .03; g.append(o)
    g.append(tubo([(0, 0, .95), (.05, 0, 1.25), (.18, 0, 1.5)], .07, mf, [1, .8, .95]))
    for o in g: o.parent = p
    p.location = pos; p.scale = (r,) * 3; p.rotation_euler = rot; return p

def barra(pos, k, mat, cols=2, lins=3, rot=(0, 0, 0)):
    """Barra de chocolate com gomos chanfrados."""
    p = bpy.data.objects.new('barra', None); bpy.context.scene.collection.objects.link(p)
    g = [caixa((0, .08, 0), (cols + .06, .30, lins * .8 + .06), mat, .05)]
    for i in range(cols):
        for j in range(lins):
            x, z = i - (cols - 1) / 2, (j - (lins - 1) / 2) * .8; v = []
            for y, sx, sz in ((-.04, .47, .37), (-.24, .36, .26)): v += [(x-sx, y, z-sz), (x+sx, y, z-sz), (x+sx, y, z+sz), (x-sx, y, z+sz)]
            o = _obj('gomo', v, [(0,1,5,4), (1,2,6,5), (2,3,7,6), (3,0,4,7), (4,5,6,7)], mat, False)
            b = o.modifiers.new('b', 'BEVEL'); b.width = .035; b.segments = 4; o.data.shade_smooth(); o.modifiers.new('w', 'WEIGHTED_NORMAL'); g.append(o)
    for o in g: o.parent = p
    p.location = pos; p.scale = (k,) * 3; p.rotation_euler = rot; return p

def _grupo(nome, g, pos, k, rot):
    p = bpy.data.objects.new(nome, None); bpy.context.scene.collection.objects.link(p)
    for o in g: o.parent = p
    p.location = pos; p.scale = (k,) * 3; p.rotation_euler = rot; return p

def presilha(pos, k, mat, rot=(0, 0, 0), leve=False):
    """Presilha piranha: duas conchas curvas com dentes e pegadores no topo."""
    g = []; esp = 7 if not leve else 5
    for lado in (-1, 1):
        v, f = [], []; nu, nv = (28, 14) if not leve else (16, 8)
        for i in range(nu + 1):
            u = i / nu * 2 - 1
            for j in range(nv + 1):
                t = j / nv; larg = 1.25 - .10 * t; a = .25 + t * 1.45
                v.append((u * larg, lado * (.10 + .74 * math.sin(a)), .62 - 1.15 * t * (1 - .10 * u * u) + .10 * math.cos(a)))
        for i in range(nu):
            for j in range(nv): a = i*(nv+1)+j; f.append((a, a+1, a+nv+2, a+nv+1))
        o = _obj('concha', v, f, mat); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .11; s.offset = 0
        b = o.modifiers.new('b', 'BEVEL'); b.width = .04; b.segments = 2 if leve else 3; b.limit_method = 'ANGLE'; g.append(o)
        for i in range(esp):
            u = (i / (esp - 1) * 2 - 1) * 1.06; z0 = -.44 + .10 * u * u
            g.append(tubo([(u, lado * .82, z0 + .12), (u, lado * .74, z0 - .28), (u * .98, lado * .34, z0 - .62), (u * .96, lado * .02, z0 - .70)], .105, mat, [1.05, 1, .8, .45]))
        g.append(tubo([(0, lado * .16, .55), (0, lado * .34, .92), (0, lado * .78, 1.22)],   .26, mat, [.8, 1.1, 1.0])); g.append(esfera((0, lado * .78, 1.22), .26, mat, seg=16 if leve else 40))
    g.append(cilindro((0, 0, .60), .13, 1.5, mat, .03, (0, math.pi / 2, 0), 32))
    if leve:
        for o in g:
            if o.type == 'CURVE': o.data.bevel_resolution = 2; o.data.splines[0].resolution_u = 5
    return _grupo('presilha', g, pos, k, rot)

def escova(pos, k, mat, mb, mp, rot=(0, 0, 0)):
    """Escova raquete com almofada e pinos."""
    g = []; v, f = [], []; n = 72
    def cont(t, e=1):   # contorno: raquete arredondada
        a = t * 2 * math.pi; return .92 * e * math.copysign(abs(math.cos(a)) ** .75, math.cos(a)), 1.25 * e * math.copysign(abs(math.sin(a)) ** .75, math.sin(a))
    base = _obj('raquete', [(*(lambda q: (q[0], 0, q[1]))(cont(i / n)),) for i in range(n)], [tuple(range(n))], mat); s = base.modifiers.new('s', 'SOLIDIFY'); s.thickness = .30; s.offset = 0
    b = base.modifiers.new('b', 'BEVEL'); b.width = .13; b.segments = 6; g.append(base)
    g.append(esfera((0, -.12, 0), 1, mb, (.74, .22, 1.04)))
    g.append(tubo([(0, 0, -1.1), (0, 0, -1.7), (0, 0, -2.6), (0, 0, -3.3)], .24, mat, [1.0, .78, 1.12, .95])); g.append(esfera((0, 0, -3.3), .228, mat))
    for i in range(-4, 5):
        for j in range(-6, 7):
            x, z = i * .145 + (.07 if j % 2 else 0), j * .15
            if (x / .66) ** 2 + (z / .95) ** 2 < 1:
                g.append(tubo([(x, -.25, z), (x * 1.08, -.72, z * 1.04)], .014, mp)); g.append(esfera((x * 1.08, -.73, z * 1.04), .032, mp, seg=12))
    return _grupo('escova', g, pos, k, rot)

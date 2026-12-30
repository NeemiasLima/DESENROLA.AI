"""Ferramentas de modelagem: painéis de carroceria recortados em 2D e mapeados sobre uma superfície curva."""
import math, bpy, bmesh, numpy as np, triangle
from mathutils import Matrix, Vector
from shapely.geometry import Polygon, box as sbox, Point
from shapely import affinity

PARTS = []  # objetos criados

def obj(name, verts, faces, mat, smooth=32, normals=None, uvs=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(int(i) for i in f) for f in faces])
    if normals is None: me.validate()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(mat)
    if normals is not None:
        me.shade_smooth(); me.normals_split_custom_set_from_vertices([tuple(k) for k in normals])
        at = me.attributes.new('pan', 'INT', 'FACE'); at.data.foreach_set('value', [1] * len(me.polygons)); ul = me.uv_layers.new(name='UVMap')
        for l in me.loops: ul.data[l.index].uv = uvs[l.vertex_index]
        PARTS.append(o); return o
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(me); bm.free()
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(smooth))
    PARTS.append(o)
    return o

def recalc(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o

def mirror(o):
    me = o.data.copy(); 
    cn = None
    if me.has_custom_normals:
        cn = np.zeros(len(me.vertices) * 3); acc = np.zeros((len(me.vertices), 3))
        for l, k in zip(me.loops, me.corner_normals): acc[l.vertex_index] = k.vector
        acc[:, 1] *= -1; me.free_normals_split() if hasattr(me, 'free_normals_split') else me.attributes.remove(me.attributes['custom_normal']) if 'custom_normal' in me.attributes else None
    me.transform(Matrix.Diagonal((1, -1, 1, 1))); me.flip_normals()
    if cn is not None: me.normals_split_custom_set_from_vertices([tuple(k) for k in acc])
    n = bpy.data.objects.new(o.name + '_m', me); bpy.context.scene.collection.objects.link(n); n.matrix_world = o.matrix_world
    PARTS.append(n); return n

def fillet(p, r):
    q = p.buffer(-r, quad_segs=6).buffer(r, quad_segs=6)
    return q.buffer(r * .6, quad_segs=5).buffer(-r * .6, quad_segs=5)
def poly(*pts, r=0.0):
    p = Polygon(pts)
    return fillet(p, r) if r else p
def rect(x0, y0, x1, y1, r=0.0): return poly((x0, y0), (x1, y0), (x1, y1), (x0, y1), r=r)

def polys(p):
    if p.is_empty: return []
    return [g for g in (p.geoms if hasattr(p, 'geoms') else [p]) if g.geom_type == 'Polygon' and g.area > 1e-6]

def _ring(c, step):
    c = np.array(c.coords)[:-1]; out = []
    for i in range(len(c)):
        a, b = c[i], c[(i + 1) % len(c)]; n = max(1, int(np.ceil(np.linalg.norm(b - a) / step)))
        out += [a + (b - a) * k / n for k in range(n)]
    return np.array(out)

def tri2d(p, rings=(), step=.06, area=.004):
    """malha de qualidade: contorno + anéis internos (para arredondar bordas)"""
    V, S, H = [], [], []
    def add(c):
        r = _ring(c, step); n = len(V); V.extend(r.tolist()); S.extend([[n + i, n + (i + 1) % len(r)] for i in range(len(r))])
    q = p.simplify(4e-4)
    add(q.exterior)
    for h in q.interiors: add(h); H.append(list(Polygon(h).representative_point().coords[0]))
    for d in rings:
        for g in polys(p.buffer(-d, quad_segs=4).simplify(4e-4)):
            add(g.exterior)
            for h in g.interiors: add(h)
    dct = dict(vertices=np.array(V), segments=np.array(S))
    if H: dct['holes'] = np.array(H)
    t = triangle.triangulate(dct, f'pq14a{area:.6f}Y')
    return t['vertices'], t['triangles'], q

def panel(name, p, mp, mat, off=0.0, r=.007, depth=.03, step=.10, area=.02, smooth=38, both=True, back=False):
    """chapa: contorno 2D → superfície mp(u,v,desloc) com borda arredondada e dobra para dentro"""
    out = []
    for g in polys(p):
        rr = [r * .4, r] if r > .005 else [r] if r > 0 else []
        v, f, q = tri2d(g, rr, step, area)
        if r > 0:
            b = q.boundary
            d = np.array([b.distance(Point(*k)) for k in v]); k = np.clip(d / r, 0, 1)
            drop = r * (1 - np.sqrt(np.clip(1 - (1 - k) ** 2, 0, 1)))
        else: drop = np.zeros(len(v)); d = np.array([q.boundary.distance(Point(*k)) for k in v])
        P = [mp(u, w, off - e) for (u, w), e in zip(v, drop)]
        F = [list(t) for t in f]
        a, b_, c = (np.array(P[i]) for i in F[0]); n = np.cross(b_ - a, c - a); o0 = np.array(mp(*v[F[0][0]], 1.0)) - np.array(mp(*v[F[0][0]], 0.0))
        if n @ o0 < 0: F = [t[::-1] for t in F]
        # normais exatas da superfície, inclinadas na borda: reflexo contínuo mesmo com malha leve
        Np, Ed = [], []
        for (u, w), e in zip(v, d):
            nn = np.array(mp(u, w, 1.0)) - np.array(mp(u, w, 0.0)); nn /= np.linalg.norm(nn)
            if e < max(r, 1e-4) * 1.05:
                q0 = q.boundary.interpolate(q.boundary.project(Point(u, w))); g2 = np.array([q0.x - u, q0.y - w])
                if np.linalg.norm(g2) < 1e-7:  # sobre a borda: direção para fora
                    pj = q.boundary.project(Point(u, w)); A_, B_ = q.boundary.interpolate(max(0, pj - 1e-3)), q.boundary.interpolate(min(q.boundary.length, pj + 1e-3)); t2 = np.array([B_.x - A_.x, B_.y - A_.y]); g2 = np.array([t2[1], -t2[0]]); g2 = g2 / (np.linalg.norm(g2) + 1e-12)
                    if q.contains(Point(u + g2[0] * 2e-3, w + g2[1] * 2e-3)): g2 = -g2
                g2 = g2 / (np.linalg.norm(g2) + 1e-12); ed = np.array(mp(u + g2[0] * 4e-3, w + g2[1] * 4e-3, 0.0)) - np.array(mp(u, w, 0.0)); ed /= np.linalg.norm(ed) + 1e-12
                s_ = min(.93, max(0, 1 - e / r)) if r > 0 else 0; nn2 = nn * math.sqrt(1 - s_ * s_) + ed * s_; Np.append(nn2); Ed.append(ed)
            else: Np.append(nn); Ed.append(nn)
        UV = [tuple(k) for k in v]
        if depth > 0:
            from collections import Counter
            ec = Counter((t[i], t[(i + 1) % 3]) for t in F for i in range(3)); idx = {}; bnd = q.boundary
            for (i, j) in list(ec):
                if (j, i) in ec: continue
                for k_ in (i, j):
                    if k_ not in idx:
                        idx[k_] = len(P); P += [P[k_], mp(*v[k_], off - r - depth)]; Np += [Ed[k_], Ed[k_]]; pr = bnd.project(Point(*v[k_])); UV += [(pr + 50, 50), (pr + 50, 50 + r + depth)]
                F.append([idx[j], idx[i], idx[i] + 1, idx[j] + 1])
        o = obj(name, P, F, mat, smooth, Np, UV); out.append(o)
        if both: out.append(mirror(o))
    return out

def rbox(name, c, s, mat, b=.01, seg=2, both=False, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=s, verts=bm.verts)
    if b: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(b, min(s) * .45), segments=seg, profile=.5, affect='EDGES')
    if rot: bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=rot, verts=bm.verts)
    bmesh.ops.translate(bm, vec=c, verts=bm.verts)
    return _fin(name, bm, mat, both)

def _fin(name, bm, mat, both, smooth=32):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat)
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(smooth)); PARTS.append(o)
    if both: mirror(o)
    return o

def prism(name, p, y0, y1, mat, b=.006, both=False, plane='xz', seg=2):
    """extrusão de um contorno 2D (x,z) entre y0 e y1, com chanfro"""
    outs = []
    for g in polys(p):
        v, f, q = tri2d(g, (), 9, 9)
        n = len(v); P = [(x, y0, z) for x, z in v] + [(x, y1, z) for x, z in v]
        F = [list(t) for t in f] + [[i + n for i in t[::-1]] for t in f]
        from collections import Counter
        e = Counter((t[i], t[(i + 1) % 3]) for t in f for i in range(3))
        F += [[j, i, i + n, j + n] for (i, j) in e if (j, i) not in e]
        if plane == 'xy': P = [(x, z, y) for x, y, z in P]
        if plane == 'yz': P = [(y, x, z) for x, y, z in P]
        bm = bmesh.new(); vs = [bm.verts.new(k) for k in P]
        for t in F: bm.faces.new([vs[int(i)] for i in t])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts, edges=bm.edges)
        if b:
            E = [k for k in bm.edges if len(k.link_faces) == 2 and k.calc_face_angle(0) > .7]
            bmesh.ops.bevel(bm, geom=E, offset=b, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
        bmesh.ops.triangulate(bm, faces=[k for k in bm.faces if len(k.verts) > 4])
        outs.append(_fin(name, bm, mat, both))
    return outs

def lathe(name, prof, mat, n=48, axis='y', c=(0, 0, 0), smooth=30, both=False, mod=None):
    """revolução de [(raio, deslocamento no eixo)]"""
    P, F = [], []
    for i in range(n):
        t = 2 * math.pi * i / n
        for j, (r, a) in enumerate(prof):
            if mod: r, a = mod(r, a, t, j)
            x, z = r * math.cos(t), r * math.sin(t)
            P.append({'y': (x + c[0], a + c[1], z + c[2]), 'x': (a + c[0], x + c[1], z + c[2]), 'z': (x + c[0], z + c[1], a + c[2])}[axis])
    m = len(prof)
    for i in range(n):
        for j in range(m - 1):
            a, b, c_, d = i * m + j, i * m + j + 1, ((i + 1) % n) * m + j + 1, ((i + 1) % n) * m + j
            F.append([a, b, c_, d])
    o = recalc(obj(name, P, F, mat, smooth))
    if both: mirror(o)
    return o

def cyl(name, c, r, l, mat, axis='y', n=24, b=.006, both=False):
    h = l / 2; b = min(b, r * .4, h * .8)
    return lathe(name, [(0, -h), (r - b, -h), (r, -h + b), (r, h - b), (r - b, h), (0, h)], mat, n, axis, c, both=both)

def tube(name, pts, r, mat, n=8, both=False, res=6, closed=False):
    """tubo por uma curva suave (Catmull-Rom)"""
    p = [Vector(k) for k in pts]; Q = []
    if len(p) == 2: Q = p
    else:
        for i in range(len(p) - 1):
            a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
            for k in range(res):
                t = k / res; Q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        Q.append(p[-1])
    V, F = [], []; up = Vector((0, 0, 1)); prev = None
    for i, q in enumerate(Q):
        t = (Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]).normalized()
        if prev is None: s = t.cross(up if abs(t.z) < .9 else Vector((1, 0, 0))).normalized()
        else: s = (prev - t * prev.dot(t)).normalized()
        prev = s; w = t.cross(s)
        for k in range(n): a = 2 * math.pi * k / n; V.append(q + (s * math.cos(a) + w * math.sin(a)) * r)
    for i in range(len(Q) - 1):
        for k in range(n): F.append([i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k])
    F.append(list(range(n))[::-1]); F.append([(len(Q) - 1) * n + k for k in range(n)])
    o = recalc(obj(name, V, F, mat, 40))
    if both: mirror(o)
    return o

def pchip(xs, ys):
    xs, ys = np.array(xs, float), np.array(ys, float); h = np.diff(xs); d = np.diff(ys) / h; m = np.zeros(len(xs)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(xs) - 1):
        if d[i - 1] * d[i] > 0: w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    def f(x):
        x = min(max(x, xs[0]), xs[-1]); i = min(max(int(np.searchsorted(xs, x)) - 1, 0), len(h) - 1); t = (x - xs[i]) / h[i]
        return float((2 * t ** 3 - 3 * t * t + 1) * ys[i] + (t ** 3 - 2 * t * t + t) * h[i] * m[i] + (3 * t * t - 2 * t ** 3) * ys[i + 1] + (t ** 3 - t * t) * h[i] * m[i + 1])
    return f

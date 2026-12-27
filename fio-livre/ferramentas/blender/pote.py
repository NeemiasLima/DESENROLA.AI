"""Modelo próprio do pote Fio Livre (Blender 5.x / bpy). Unidades: raio do corpo = 1.
Nós: corpo, tampa, rotulo, creme  -> os mesmos nomes chegam ao GLB e o site os usa."""
import bpy, math
from mathutils import Vector

CORES = {  # corpo, tampa, creme (sRGB); o creme tem a cor do pote
    'power':     ('#e4006d', '#f0107d', '#e4006d'),
    'nutricao':  ('#ffb800', '#ffb300', '#ffb800'),
    'brilho':    ('#6a1fc4', '#7427d2', '#6a1fc4'),
    'definicao': ('#cf0b2f', '#d80e34', '#cf0b2f'),
    'chocolate': ('#5b2a17', '#66301b', '#5b2a17'),
    'morango':   ('#ff8fab', '#ff86a5', '#ff8fab'),
    'coco':      ('#fdf6ea', '#fffaf2', '#fdf6ea'),
    'abacate':   ('#579824', '#5fa329', '#579824'),
}
ROT_Z0, ROT_Z1, ROT_R = .27, 2.22, 1.006   # faixa do rótulo

def hexlin(h, a=1):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return tuple(((x / 12.92) if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (a,)

def material(nome, cor=None, rug=.25, verniz=.6, metal=0, sss=0, img=None, transm=0, ior=1.45, emis=0):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']; I = p.inputs
    if cor: I['Base Color'].default_value = hexlin(cor) if isinstance(cor, str) else cor
    I['Roughness'].default_value = rug; I['Metallic'].default_value = metal
    I['Coat Weight'].default_value = verniz; I['Coat Roughness'].default_value = .06
    I['Transmission Weight'].default_value = transm; I['IOR'].default_value = ior
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.35, .18, .14); I['Subsurface Scale'].default_value = .25
    if emis: I['Emission Color'].default_value = I['Base Color'].default_value; I['Emission Strength'].default_value = emis
    if img:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img, check_existing=True)
        m.node_tree.links.new(t.outputs['Color'], I['Base Color'])
    return m

def curva_perfil(pts, passos=6):
    """pts: (r, z, raio_do_canto). Arredonda cada canto com arco quadrático."""
    out = []
    for i, (r, z, c) in enumerate(pts):
        if c == 0 or i in (0, len(pts) - 1): out.append((r, z)); continue
        a, b = Vector(pts[i-1][:2]), Vector(pts[i+1][:2]); p = Vector((r, z))
        da = min(c, (a-p).length * .5); db = min(c, (b-p).length * .5)
        s, e = p + (a-p).normalized() * da, p + (b-p).normalized() * db
        for k in range(passos + 1):
            t = k / passos; q = s.lerp(p, t).lerp(p.lerp(e, t), t); out.append((q.x, q.y))
    return out

def torno(nome, perfil, seg=96, uv=False, mat=None):
    v, f = [], []
    n = len(perfil); col = seg + 1 if uv else seg
    for r, z in perfil:
        for j in range(col):
            a = -math.pi / 2 + (j / seg - .5) * 2 * math.pi     # u=.5 olha para -Y (frente)
            v.append((max(r, 1e-5) * math.cos(a), max(r, 1e-5) * math.sin(a), z))
    for i in range(n - 1):
        for j in range(seg):
            k = j + 1 if uv else (j + 1) % seg
            f.append((i*col+j, i*col+k, (i+1)*col+k, (i+1)*col+j))
    me = bpy.data.meshes.new(nome); me.from_pydata(v, [], f)
    if uv:
        l = me.uv_layers.new(name='UVMap'); z0, z1 = perfil[0][1], perfil[-1][1]
        for p in me.polygons:
            for li, vi in zip(p.loop_indices, p.vertices):
                l.data[li].uv = ((vi % col) / seg, (perfil[vi // col][1] - z0) / (z1 - z0))
    me.shade_smooth(); me.update()
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    if mat: me.materials.append(mat)
    return o

def nervuras(o, z0=2.655, z1=2.965, prof=.0085):
    """Relevo da tampa: nervuras verticais finas na faixa de pega."""
    for v in o.data.vertices:
        x, y, z = v.co; r = math.hypot(x, y)
        if r > .94 and z0 < z < z1:
            a = math.atan2(y, x); k = 1 - prof * (1 - math.cos(a * 48)); v.co.x, v.co.y = x * k, y * k
    return o

def espiral_creme(mat, r=.80, z=2.50, alt=.62, seg=168, an=44):
    """Bico de creme: superfície com sulcos torcidos, como na manga de confeiteiro."""
    v, f = [], []
    for i in range(an + 1):
        t = i / an
        base = r * (1 - t) ** .72 * (1 - .05 * math.sin(t * 16)) + .012
        for j in range(seg):
            a = j / seg * 2 * math.pi
            g = 1 + .11 * (1 - t * .5) * math.sin(6 * a + t * 9.5) * min(1, t * 5 + .1)
            rr = base * g; bx = .10 * t * t * math.sin(t * 3)
            v.append((rr * math.cos(a) + bx, rr * math.sin(a), z + alt * (t ** 1.15)))
    for i in range(an):
        for j in range(seg):
            k = (j + 1) % seg; f.append((i*seg+j, i*seg+k, (i+1)*seg+k, (i+1)*seg+j))
    me = bpy.data.meshes.new('creme'); me.from_pydata(v, [], f); me.shade_smooth(); me.materials.append(mat)
    o = bpy.data.objects.new('creme', me); bpy.context.scene.collection.objects.link(o); return o

def criar_pote(linha, rotulo_png, aberto=False, seg=96):
    corpo, tampa, creme = CORES[linha]
    mc = material('corpo_' + linha, corpo, .24, .7); mt = material('tampa_' + linha, tampa, .22, .8)
    mr = material('rotulo_' + linha, None, .34, .45, img=rotulo_png); mk = material('creme_' + linha, creme, .30, .5, sss=.25)
    q = 6 if seg > 96 else 3
    pc = curva_perfil([(0, .05, 0), (.80, .05, .05), (.86, 0, .04), (.965, 0, .14), (1, .20, .10), (1, 2.27, .10), (.985, 2.40, .16), (.90, 2.475, .05),
                       (.885, 2.50, .02), (.885, 2.80, .03), (.835, 2.80, .03), (.82, 2.40, .05), (0, 2.38, 0)], q)
    pt = curva_perfil([(0, 2.90, 0), (.86, 2.90, .02), (.86, 2.50, .02), (.955, 2.495, .025), (.962, 2.60, .012), (.945, 2.612, .008), (.945, 2.628, .008),
                       (.962, 2.64, .012), (.962, 2.66, 0), (.961, 2.80, 0), (.959, 2.955, 0), (.955, 3.02, .055), (.80, 3.045, .04), (.775, 3.018, .03), (0, 3.02, 0)], q)
    pr = [(ROT_R, ROT_Z0 + (ROT_Z1 - ROT_Z0) * i / 4) for i in range(5)]
    pai = bpy.data.objects.new('pote_' + linha, None); bpy.context.scene.collection.objects.link(pai)
    objs = [torno('corpo', pc, seg, mat=mc), nervuras(torno('tampa', pt, 384 if seg > 96 else 192, mat=mt)), torno('rotulo', pr, seg, True, mr), espiral_creme(mk, .78, 2.50, .50, *((168, 44) if seg > 96 else (96, 26)))]
    for o in objs: o.parent = pai
    if aberto: objs[1].location = (1.35, -.5, -1.98); objs[1].rotation_euler = (math.radians(-62), math.radians(12), 0)
    return pai, objs

"""Modela os frascos VÉRÉLLE a partir de src/dados/frascos.json.

Espaço do JSON: x direita, y cima, z frente. Blender: (x, -z, y).
O exportador glTF desfaz a conversão, então site e estúdio usam os mesmos números.
"""
import json, math, os
import bpy, bmesh
from mathutils import Vector

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPEC = json.load(open(os.path.join(RAIZ, "src/dados/frascos.json"), encoding="utf8"))
FONTES = os.path.join(RAIZ, "estudio/fontes")

METAIS = {
    "ouro": ((0.83, 0.55, 0.20), 0.17),
    "rose": ((0.86, 0.50, 0.38), 0.18),
    "preto": ((0.012, 0.012, 0.014), 0.16),
}
# V da marca: haste esquerda cheia, direita em fio
V_MARCA = [(0, 1), (0.19, 1), (0.545, 0.17), (0.865, 1), (0.915, 1), (0.50, -0.06)]


def hexlin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c)


def b(v):
    return Vector((v[0], -v[2], v[1]))


def objeto(nome, bm, mat=None, col=None):
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(nome, me)
    (col or bpy.context.scene.collection).objects.link(ob)
    if mat:
        me.materials.append(mat)
    return ob


# ---------- materiais ----------
def material(nome):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    return m, nt, out


def mat_principled(nome, cor, rough=0.5, metal=0.0, **kw):
    m, nt, out = material(nome)
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    p.inputs["Base Color"].default_value = (*cor, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    for k, v in kw.items():
        p.inputs[k.replace("_", " ")].default_value = v
    nt.links.new(p.outputs[0], out.inputs[0])
    m["p"] = p.name
    return m


def mat_madeira():
    m = mat_principled("madeira", (0.16, 0.07, 0.03), 0.42)
    nt = m.node_tree
    p = nt.nodes[m["p"]]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.3, 9, 9)
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value, n.inputs["Detail"].default_value, n.inputs["Distortion"].default_value = 2.4, 9, 0.7
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = 0.34, (0.055, 0.021, 0.009, 1)
    r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = 0.68, (0.36, 0.17, 0.075, 1)
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = 0.25, 0.004
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    nt.links.new(mp.outputs[0], n.inputs["Vector"])
    nt.links.new(n.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], p.inputs["Base Color"])
    nt.links.new(n.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], p.inputs["Normal"])
    p.inputs["Coat Weight"].default_value, p.inputs["Coat Roughness"].default_value = 0.35, 0.25
    return m


def mat_metal(nome):
    if nome == "madeira":
        return mat_madeira()
    if nome == "perola":
        m = mat_principled("perola", (0.90, 0.80, 0.75), 0.20, 0, Coat_Weight=1.0, Coat_Roughness=0.05)
        p = m.node_tree.nodes[m["p"]]
        p.inputs["Subsurface Weight"].default_value = 0.25
        p.inputs["Subsurface Radius"].default_value = (0.06, 0.03, 0.03)
        p.inputs["Thin Film Thickness"].default_value, p.inputs["Thin Film IOR"].default_value = 420, 1.45
        return m
    cor, r = METAIS[nome]
    m = mat_principled("metal-" + nome, cor, r, 0.0 if nome == "preto" else 1.0)
    nt = m.node_tree
    p = nt.nodes[m["p"]]
    if nome == "preto":
        p.inputs["Coat Weight"].default_value = 1
        p.inputs["Coat Roughness"].default_value = 0.04
        return m
    # escovado vertical finíssimo
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (260, 260, 2.5)
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 1
    n.inputs["Detail"].default_value = 3
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.06
    bp.inputs["Distance"].default_value = 0.002
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    nt.links.new(mp.outputs[0], n.inputs["Vector"])
    nt.links.new(n.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], p.inputs["Normal"])
    return m


def mat_vidro(nome, ior, absorcao=None):
    m, nt, out = material(nome)
    g = nt.nodes.new("ShaderNodeBsdfGlass")
    g.inputs["Roughness"].default_value = 0
    g.inputs["IOR"].default_value = ior
    nt.links.new(g.outputs[0], out.inputs["Surface"])
    if absorcao:
        # a absorção do Cycles é (1-cor)*densidade
        dens = max(max(absorcao), 1e-3)
        v = nt.nodes.new("ShaderNodeVolumeAbsorption")
        v.inputs["Color"].default_value = (*[1 - a / dens for a in absorcao], 1)
        v.inputs["Density"].default_value = dens
        nt.links.new(v.outputs[0], out.inputs["Volume"])
    return m


def mat_papel(cor):
    m = mat_principled("rotulo", cor, 0.78)
    nt = m.node_tree
    p = nt.nodes[m["p"]]
    p.inputs["Sheen Weight"].default_value = 0.15
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 70
    n.inputs["Detail"].default_value = 8
    n.inputs["Roughness"].default_value = 0.7
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.35
    bp.inputs["Distance"].default_value = 0.004
    nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    nt.links.new(n.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], p.inputs["Normal"])
    return m


# ---------- sólidos ----------
def solido(planos, raio=None, seg=128, prof=1.0):
    bm = bmesh.new()
    if raio:
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=raio, radius2=raio, depth=prof * 2)
        # eixo z do cone -> eixo y do Blender (profundidade)
        for v in bm.verts:
            v.co = Vector((v.co.x, v.co.z, v.co.y))
    else:
        bmesh.ops.create_cube(bm, size=4)
    for pl in planos:
        n = b(pl)
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=n * pl[3], plane_no=n, clear_outer=True)
        bordas = [e for e in bm.edges if e.is_boundary]
        if bordas:
            bmesh.ops.holes_fill(bm, edges=bordas)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.dissolve_limit(bm, angle_limit=0.001, verts=bm.verts[:], edges=bm.edges[:])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def bisel(ob, larg, seg=4):
    md = ob.modifiers.new("bisel", "BEVEL")
    md.width = larg
    md.segments = seg
    md.limit_method = "ANGLE"
    md.angle_limit = math.radians(20)
    md.harden_normals = True
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def caixa(nome, w, h, d, y0, mat, r=0.02, seg=4):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2)
    for v in bm.verts:
        v.co = Vector((v.co.x * w, v.co.y * d, y0 + (v.co.z * 0.5 + 0.5) * h))
    return bisel(objeto(nome, bm, mat), r, seg)


def cilindro(nome, r, h, y0, mat, seg=96, r2=None, bis=0.008, bseg=3):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r2 or r, depth=h)
    for v in bm.verts:
        v.co.z += y0 + h / 2
    ob = objeto(nome, bm, mat)
    return bisel(ob, bis, bseg) if bis else ob


def poli_plano(nome, pts, escala, cx, cy, z, mat, esp=0.004):
    bm = bmesh.new()
    vs = [bm.verts.new((cx + p[0] * escala, -z, cy + p[1] * escala)) for p in pts]
    f = bm.faces.new(vs)
    bmesh.ops.recalc_face_normals(bm, faces=[f])
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)]:
        v.co.y -= esp
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return objeto(nome, bm, mat)


_fontes = {}


def fonte(arq):
    if arq not in _fontes:
        _fontes[arq] = bpy.data.fonts.load(os.path.join(FONTES, arq))
    return _fontes[arq]


def texto(nome, corpo, arq, tam, cx, cy, z, mat, espac=1.0, esp=0.0022, larg=None, res=3):
    cu = bpy.data.curves.new(nome, "FONT")
    cu.body = corpo
    cu.font = fonte(arq)
    cu.size = tam
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    cu.space_character = espac
    cu.extrude = esp
    cu.resolution_u = res
    ob = bpy.data.objects.new(nome, cu)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.update()
    if larg:
        cu.size *= larg / ob.dimensions.x
        bpy.context.view_layer.update()
    # converte em malha
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    o2 = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(o2)
    xs = [v.co.x for v in me.vertices]
    ys = [v.co.y for v in me.vertices]
    mx, my = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    for v in me.vertices:
        x, y, e = v.co
        v.co = (x - mx + cx, -z - e, y - my + cy)
    me.materials.clear()
    me.materials.append(mat)
    return o2


# ---------- frasco ----------
def frasco(id, pai=True, realtime=False):
    """Monta um frasco com a base em z=0. realtime=True gera só a casca que vai ao GLB."""
    a = SPEC["acabamentos"][id]
    m = SPEC["moldes"][a["molde"]]
    w, h, d = m["corpo"]
    antes = set(bpy.data.objects)
    disco = m["forma"] == "disco"

    vidro = mat_vidro("vidro", 1.5, None if realtime else a["vidro"])
    corpo = objeto("vidro", solido(m["externo"], m.get("raio"), prof=1), vidro)
    bisel(corpo, m["bisel"], 5 if realtime else 8)

    if not realtime:
        nivel = m["nivel"]
        # líquido
        ml = mat_vidro("liquido", 1.36 / 1.5, a["liquido"])
        mt = mat_vidro("superficie", 1.36, a["liquido"])
        bm = solido(m["cavidade"] + [[0, 1, 0, nivel]], m.get("raioCavidade"))
        liq = objeto("liquido", bm, ml)
        liq.data.materials.append(mt)
        for p in liq.data.polygons:
            if p.normal.z > 0.9 and p.center.z > nivel - 1e-3:
                p.material_index = 1
        # ar acima do líquido: parede com normal invertida, sem a face do nível
        bm = solido(m["cavidade"] + [[0, -1, 0, -nivel]], m.get("raioCavidade"))
        fundo = [f for f in bm.faces if f.normal.z < -0.9 and f.calc_center_median().z < nivel + 1e-3]
        bmesh.ops.delete(bm, geom=fundo, context="FACES")
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
        objeto("ar", bm, mat_vidro("ar", 1.5))
        # tubo
        mtubo = mat_principled("tubo", (0.75, 0.75, 0.75), 0.15, 0, Transmission_Weight=0.85, IOR=1.40)
        cu = bpy.data.curves.new("tubo", "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = 0.012
        cu.bevel_resolution = 6
        sp = cu.splines.new("BEZIER")
        sp.bezier_points.add(1)
        vy = -min(pl[3] / -pl[1] for pl in m["cavidade"] if pl[1] < -0.3) + 0.06
        for bp, co in zip(sp.bezier_points, [(0, 0, h - 0.05), (0.05, 0.02, vy)]):
            bp.co = co
        sp.bezier_points[0].handle_left = (0, 0, h)
        sp.bezier_points[0].handle_right = (0, 0, h - 0.5)
        sp.bezier_points[1].handle_left = (0.09, 0.03, vy + 0.4)
        sp.bezier_points[1].handle_right = (0.05, 0.02, vy - 0.1)
        ob = bpy.data.objects.new("tubo", cu)
        bpy.context.scene.collection.objects.link(ob)
        cu.materials.append(mtubo)

    ouro = mat_metal(a["metal"])
    tampa = mat_metal(a["tampa"])
    t = {**m["tampa"], **a.get("tampaForma", {})}
    y = h if not disco else math.sqrt(m["raio"] ** 2 - 0.13 ** 2)
    if not realtime:
        cilindro("bomba", 0.07, 0.20, y - 0.21, ouro)
    if t["tipo"] == "coluna":
        caixa("aro", w * 0.90, 0.035, d * 0.86, y, ouro, 0.006)
        caixa("filete", w, 0.022, d, y + 0.035, ouro, 0.005)
        caixa("tampa", w, t["h"], d, y + 0.060, tampa, m["bisel"])
    elif t["tipo"] == "bloco":
        cilindro("aro", 0.17, 0.05, y, ouro)
        caixa("filete", t["w"], 0.03, t["d"], y + 0.05, ouro, 0.006)
        caixa("tampa", t["w"], t["h"], t["d"], y + 0.088, tampa, 0.022, 5)
    elif t["tipo"] == "canelada":
        cilindro("aro", 0.17, 0.05, y, ouro)
        cilindro("filete", t["w"] * 1.03, 0.03, y + 0.05, ouro, bis=0.005)
        bm = bmesh.new()
        N, K = 30, 8
        def anel(z, k):
            vs = []
            for i in range(N * K):
                a_ = 2 * math.pi * i / (N * K)
                r_ = t["w"] * k * (1 - 0.052 * abs(math.sin(a_ * N / 2)) ** 0.7)
                vs.append(bm.verts.new((r_ * math.cos(a_), r_ * math.sin(a_), z)))
            return vs
        z0 = y + 0.088
        an = [anel(z0, 1), anel(z0 + t["h"] - 0.018, 1), anel(z0 + t["h"] - 0.004, 0.975), anel(z0 + t["h"], 0.93)]
        for p_, q_ in zip(an, an[1:]):
            for i in range(N * K):
                bm.faces.new((p_[i], p_[(i + 1) % (N * K)], q_[(i + 1) % (N * K)], q_[i]))
        bm.faces.new(an[-1])
        bm.faces.new(an[0][::-1])
        ob = objeto("tampa", bm, tampa)
        for p in ob.data.polygons:
            p.use_smooth = len(p.vertices) == 4
    elif t["tipo"] == "esfera":
        cilindro("gola", 0.165, 0.07, y - 0.012, ouro, bis=0.012)
        cilindro("aro", 0.12, 0.06, y + 0.055, ouro)
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=72 if realtime else 128, v_segments=40 if realtime else 64, radius=t["w"])
        for v in bm.verts:
            v.co.z = max(v.co.z, -t["w"] * 0.86) + y + 0.10 + t["w"] * 0.86
        ob = objeto("tampa", bm, tampa)
        for p in ob.data.polygons:
            p.use_smooth = True
    else:
        cilindro("aro", 0.17, 0.05, y, ouro)
        cilindro("filete", t["w"] * 0.98, 0.03, y + 0.05, ouro, seg=8, bis=0.005)
        bm = bmesh.new()
        r = t["w"]
        aneis = [(r, 0), (r, t["h"] * 0.62), (r * 0.62, t["h"])]
        vs = [[bm.verts.new((rr * math.cos(math.pi / 8 + k * math.pi / 4), rr * math.sin(math.pi / 8 + k * math.pi / 4), y + 0.088 + zz)) for k in range(8)] for rr, zz in aneis]
        for i in range(2):
            for k in range(8):
                bm.faces.new((vs[i][k], vs[i][(k + 1) % 8], vs[i + 1][(k + 1) % 8], vs[i + 1][k]))
        bm.faces.new(vs[0][::-1])
        bm.faces.new(vs[2])
        ob = objeto("tampa", bm, tampa)
        bisel(ob, 0.006, 3)
        for nome in ("filete",):
            for o in set(bpy.data.objects) - antes:
                if o.name.startswith(nome):
                    o.rotation_euler.z = math.pi / 8

    # rótulo
    r = {**m["rotulo"], **a.get("rotuloForma", {})}
    papel = mat_papel(hexlin(a["rotulo"]))
    foil = mat_principled("foil", hexlin(a["foil"]), 0.24, 1.0)
    esp = 0.006
    if r["tipo"] == "disco":
        bm = bmesh.new()
        bmesh.ops.create_circle(bm, cap_ends=True, segments=96, radius=r["w"] / 2)
        for v in bm.verts:
            v.co = Vector((v.co.x, -d - esp, v.co.y + r["y"]))
        e = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
        for v in [g for g in e["geom"] if isinstance(g, bmesh.types.BMVert)]:
            v.co.y = -d + 0.001
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        objeto("rotulo", bm, papel)
    else:
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            v.co = Vector((v.co.x * r["w"], -d - esp / 2 + v.co.y * esp, v.co.z * r["h"] + r["y"]))
        objeto("rotulo", bm, papel)
    z = d + esp
    L, H, Y = r["w"], r["h"], r["y"]
    ev = H * (0.20 if r["tipo"] == "ret" and H > L else 0.24)
    res = 2 if realtime else 4
    yv = Y + H * 0.16
    faixa = L / H > 2  # rótulo deitado: só o nome, em uma faixa
    if not faixa:
        poli_plano("foil", V_MARCA, ev, -ev * 0.4575, yv, z, foil, 0.003)
    ym = Y + H * 0.13 if faixa else Y - H * 0.03
    texto("foil", "VÉRÉLLE", "cormorant-500.ttf", 0.1, 0, ym, z, foil, 1.28, 0.0025, L * (0.62 if faixa else 0.70), res)
    texto("foil", a["nome"], "cormorant-500i.ttf", H * 0.24 if faixa else max(L * 0.092, 0.046), 0, Y - H * 0.27 if faixa else ym - max(L * 0.17, 0.075), z, foil, 1.0, 0.0018, None, res)

    novos = [o for o in bpy.data.objects if o not in antes]
    raiz = bpy.data.objects.new(id, None)
    bpy.context.scene.collection.objects.link(raiz)
    base = m["externo"][0][3] if disco else h
    for o in novos:
        o.parent = raiz
    raiz.location.z = 0 if realtime else base
    return raiz


def limpar():
    _fontes.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)

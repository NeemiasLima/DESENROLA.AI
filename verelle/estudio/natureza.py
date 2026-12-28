"""Matéria da campanha: flores, pedras, seda, água, resina, madeira, cítricos e especiarias."""
import math, random
import bpy, bmesh
from mathutils import Vector, noise, Euler, Matrix
from frasco import objeto, mat_principled, material, mat_vidro, bisel


def _no(nt, tipo, **kw):
    n = nt.nodes.new(tipo)
    for k, v in kw.items():
        if k.startswith("_"):
            setattr(n, k[1:], v)
        else:
            n.inputs[k].default_value = v
    return n


def suave(ob):
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def malha_grade(fn, nu, nv, nome, mat, uv=True):
    vs, fs = [], []
    for i in range(nu + 1):
        for j in range(nv + 1):
            vs.append(fn(i / nu, j / nv))
    for i in range(nu):
        for j in range(nv):
            a = i * (nv + 1) + j
            fs.append((a, a + 1, a + nv + 2, a + nv + 1))
    me = bpy.data.meshes.new(nome)
    me.from_pydata(vs, [], fs)
    if uv:
        ul = me.uv_layers.new(name="uv")
        for l in me.loops:
            i, j = divmod(l.vertex_index, nv + 1)
            ul.data[l.index].uv = (i / nu, j / nv)
    me.materials.append(mat)
    ob = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(ob)
    return suave(ob)


# ---------- flores ----------
def mat_petala(nome, base, ponta, transl=0.45, brilho=0.42):
    m, nt, out = material(nome)
    uv = _no(nt, "ShaderNodeUVMap")
    sep = _no(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(uv.outputs[0], sep.inputs[0])
    rampa = _no(nt, "ShaderNodeValToRGB")
    cr = rampa.color_ramp
    cr.elements[0].position, cr.elements[0].color = 0.05, (*[c * 0.35 for c in base], 1)
    cr.elements[1].position, cr.elements[1].color = 0.98, (*ponta, 1)
    e = cr.elements.new(0.45)
    e.color = (*base, 1)
    nt.links.new(sep.outputs[0], rampa.inputs[0])
    # nervuras ao longo da pétala
    mp = _no(nt, "ShaderNodeMapping", Scale=(1.6, 34, 1))
    ns = _no(nt, "ShaderNodeTexNoise", Scale=2.2, Detail=5, Roughness=0.6)
    nt.links.new(uv.outputs[0], mp.inputs[0])
    nt.links.new(mp.outputs[0], ns.inputs["Vector"])
    bp = _no(nt, "ShaderNodeBump", Strength=0.28, Distance=0.012)
    nt.links.new(ns.outputs[0], bp.inputs["Height"])
    mix = _no(nt, "ShaderNodeMixRGB", _blend_type="MULTIPLY", Fac=0.55)
    rv = _no(nt, "ShaderNodeValToRGB")
    rv.color_ramp.elements[0].position, rv.color_ramp.elements[0].color = 0.32, (0.42, 0.36, 0.40, 1)
    rv.color_ramp.elements[1].position = 0.62
    nt.links.new(ns.outputs[0], rv.inputs[0])
    nt.links.new(rampa.outputs[0], mix.inputs[1])
    nt.links.new(rv.outputs[0], mix.inputs[2])
    p = _no(nt, "ShaderNodeBsdfPrincipled", Roughness=brilho)
    p.inputs["Sheen Weight"].default_value = 0.25
    nt.links.new(mix.outputs[0], p.inputs["Base Color"])
    nt.links.new(bp.outputs[0], p.inputs["Normal"])
    t = _no(nt, "ShaderNodeBsdfTranslucent")
    nt.links.new(mix.outputs[0], t.inputs[0])
    nt.links.new(bp.outputs[0], t.inputs["Normal"])
    ms = _no(nt, "ShaderNodeMixShader", Fac=transl)
    nt.links.new(p.outputs[0], ms.inputs[1])
    nt.links.new(t.outputs[0], ms.inputs[2])
    nt.links.new(ms.outputs[0], out.inputs[0])
    return m


def petala(mat, comp, larg, inicio, curva, concha, babado, sem, nu=26, nv=22):
    """Malha local: nasce na origem, cresce em +x e sobe em +z."""
    passos = 60
    eixo = [(0.0, 0.0, inicio)]
    for i in range(passos):
        x, z, a = eixo[-1]
        a2 = inicio + curva * ((i + 1) / passos) ** 1.35
        eixo.append((x + math.cos(a2) * comp / passos, z + math.sin(a2) * comp / passos, a2))

    def fn(u, v):
        s = v * 2 - 1
        # contorno: garganta estreita, ponta larga levemente entalhada
        perfil = (u ** 0.62) * (1 - max(0, (u - 0.72) / 0.28) ** 2.6 * 0.62)
        entalhe = 1 - 0.07 * math.exp(-(s * 3.2) ** 2) - 0.10 * abs(s) ** 2.4
        uu = min(1, u * (1 if u < 0.6 else 1 + (entalhe - 1) * (u - 0.6) / 0.4))
        k = uu * passos
        i = min(passos - 1, int(k))
        f = k - i
        x = eixo[i][0] * (1 - f) + eixo[i + 1][0] * f
        z = eixo[i][1] * (1 - f) + eixo[i + 1][1] * f
        a = eixo[i][2]
        y = s * larg * (0.10 + 0.90 * perfil)
        alt = concha * larg * (s * s) * (0.35 + 0.65 * u)
        n1 = noise.noise(Vector((u * 2.6 + sem * 7.1, s * 2.3 + sem, sem * 3.3)))
        n2 = noise.noise(Vector((u * 7 + sem, s * 7.5 + sem * 2.2, sem)))
        r = babado * (u ** 2.2) * (n1 * 1.0 + n2 * 0.42 * (0.4 + abs(s)))
        alt += r
        return (x - math.sin(a) * alt, y, z + math.cos(a) * alt)

    return malha_grade(fn, nu, nv, "petala", mat)


def peonia(mat, raio=1.0, n=62, sem=1, abertura=1.0, miolo=None, folhas=None):
    rnd = random.Random(sem)
    raiz = bpy.data.objects.new("peonia", None)
    bpy.context.scene.collection.objects.link(raiz)
    for i in range(n):
        t = i / (n - 1)
        ang = i * 2.39996 + rnd.uniform(-0.25, 0.25)
        comp = raio * (0.42 + 0.62 * t ** 0.8) * rnd.uniform(0.9, 1.08)
        larg = raio * (0.17 + 0.30 * t ** 0.9) * rnd.uniform(0.88, 1.15)
        elev = math.radians(96 - 92 * (t ** 1.05) * abertura) + rnd.uniform(-0.09, 0.09)
        curva = math.radians(-18 + (62 if t < 0.72 else 22) * (1 - t * 0.5)) * rnd.uniform(0.7, 1.2)
        ob = petala(mat, comp, larg, elev, curva, 0.42 - 0.18 * t, raio * (0.075 + 0.045 * t), sem * 31 + i)
        ob.parent = raiz
        ob.rotation_euler.z = ang
        ob.location = (math.cos(ang) * raio * 0.05 * t, math.sin(ang) * raio * 0.05 * t, raio * 0.10 * (1 - t))
    if miolo:
        for i in range(70):
            a, r = rnd.uniform(0, 6.283), raio * 0.11 * math.sqrt(rnd.random())
            bm = bmesh.new()
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=raio * 0.016)
            for v in bm.verts:
                v.co.z *= 2.1
            o = suave(objeto("antera", bm, miolo))
            o.location = (math.cos(a) * r, math.sin(a) * r, raio * rnd.uniform(0.36, 0.48))
            o.rotation_euler = (rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0)
            o.parent = raiz
    return raiz


def petala_solta(mat, tam, loc, rot, sem):
    o = petala(mat, tam, tam * 0.48, 0.15, 0.9, 0.5, tam * 0.10, sem)
    o.location, o.rotation_euler = loc, rot
    return o


# ---------- pedra ----------
def mat_pedra(cor=(0.012, 0.012, 0.014), rough=0.5, molhada=0.0, veio=None, escala=3.0):
    m = mat_principled("pedra", cor, rough)
    nt = m.node_tree
    p = nt.nodes[m["p"]]
    tc = _no(nt, "ShaderNodeTexCoord")
    n = _no(nt, "ShaderNodeTexNoise", Scale=escala, Detail=12, Roughness=0.68)
    nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    bp = _no(nt, "ShaderNodeBump", Strength=0.55, Distance=0.03)
    nt.links.new(n.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], p.inputs["Normal"])
    r = _no(nt, "ShaderNodeValToRGB")
    r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = 0.35, (*[c * 0.5 for c in cor], 1)
    r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = 0.75, (*[min(1, c * 2.4) for c in cor], 1)
    nt.links.new(n.outputs[0], r.inputs[0])
    saida = r.outputs[0]
    if veio:
        w = _no(nt, "ShaderNodeTexNoise", Scale=1.1, Detail=7, Roughness=0.55, Distortion=1.6)
        nt.links.new(tc.outputs["Object"], w.inputs["Vector"])
        rv = _no(nt, "ShaderNodeValToRGB")
        e = rv.color_ramp.elements
        e[0].position, e[0].color = 0.492, (0, 0, 0, 1)
        e[1].position, e[1].color = 0.508, (0, 0, 0, 1)
        c = e.new(0.50)
        c.color = (1, 1, 1, 1)
        nt.links.new(w.outputs[0], rv.inputs[0])
        mx = _no(nt, "ShaderNodeMixRGB")
        nt.links.new(rv.outputs[0], mx.inputs[0])
        nt.links.new(saida, mx.inputs[1])
        mx.inputs[2].default_value = (*veio, 1)
        saida = mx.outputs[0]
        nt.links.new(rv.outputs[0], p.inputs["Metallic"])
    nt.links.new(saida, p.inputs["Base Color"])
    if molhada:
        p.inputs["Coat Weight"].default_value = molhada
        p.inputs["Coat Roughness"].default_value = 0.05
    return m


def pedra(mat, raio, loc, sem, achat=(1, 1, 0.7), rug=0.35, sub=5, facetas=False):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    o = Vector((sem * 5.3, sem * 1.7, sem * 9.1))
    for v in bm.verts:
        d = v.co.normalized()
        k = 1 + rug * noise.noise(d * 1.1 + o) + rug * 0.42 * noise.noise(d * 2.7 + o)
        if facetas:
            c = noise.cell_vector(d * 1.9 + o)
            k += rug * 0.35 * (c.x - 0.5)
            k += rug * 0.10 * noise.noise(d * 9 + o)
        k += 0.02 * noise.noise(d * 14 + o)
        v.co = Vector((d.x * k * achat[0], d.y * k * achat[1], d.z * k * achat[2])) * raio
    ob = suave(objeto("pedra", bm, mat))
    ob.location = loc
    return ob


def laje(mat, w, d, h, loc, rot=0, sem=0):
    """Laje bruta: topo plano, bordas lascadas."""
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=90, y_segments=70, size=1)
    topo = bm.faces[:]
    e = bmesh.ops.extrude_face_region(bm, geom=topo)
    novos = {g for g in e["geom"] if isinstance(g, bmesh.types.BMVert)}
    for v in bm.verts:
        x, y = v.co.x, v.co.y
        borda = max(abs(x), abs(y))
        lasca = 0.05 * noise.noise(Vector((x * 4 + sem, y * 4, sem))) + 0.02 * noise.noise(Vector((x * 15, y * 15 + sem, 1)))
        k = 1 + lasca * (borda ** 8)
        z = 0 if v not in novos else -h * (1 + 0.15 * noise.noise(Vector((x * 3, y * 3, sem + 5))))
        if v in novos:
            k *= 1.03
        else:
            z += 0.006 * noise.noise(Vector((x * 6 + sem, y * 6, 3))) - 0.03 * max(0, borda - 0.965) / 0.035
        v.co = Vector((x * w * k, y * d * k, z))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    ob = suave(objeto("laje", bm, mat))
    ob.location, ob.rotation_euler.z = loc, rot
    return ob


# ---------- tecido ----------
def mat_seda(cor, brilho=0.30):
    m = mat_principled("seda", cor, brilho, 0.0)
    p = m.node_tree.nodes[m["p"]]
    p.inputs["Sheen Weight"].default_value = 0.5
    p.inputs["Sheen Tint"].default_value = (*[min(1, c * 3 + 0.15) for c in cor], 1)
    p.inputs["Anisotropic"].default_value = 0.6
    p.inputs["Specular IOR Level"].default_value = 0.75
    return m


def seda(mat, w, d, loc, rot=(0, 0, 0), amp=0.22, dobras=2.4, sem=0, plano=None, n=260):
    """Drapeado por soma de dobras com domínio deformado. plano=(x,y,r) achata onde o frasco pousa."""
    def fn(u, v):
        x, y = (u - 0.5) * w, (v - 0.5) * d
        q = Vector((x * 0.55 + sem, y * 0.55, sem * 1.3))
        wx = x + 0.75 * noise.noise(q) + 0.25 * noise.noise(q * 2.3)
        wy = y + 0.75 * noise.noise(q + Vector((5.2, 1.3, 0)))
        f1 = math.sin((wx * 0.95 + wy * 0.62) * dobras)
        f2 = math.sin((wx * 0.35 - wy * 1.05) * dobras * 1.35 + 1.2)
        crista = lambda s: 1 - math.sqrt(s * s + 0.09)
        z = amp * (1.0 * crista(f1) + 0.55 * crista(f2)) + amp * 0.35 * noise.noise(q * 1.7)
        if plano:
            r = math.hypot(x - plano[0], y - plano[1])
            k = max(0, min(1, (r - plano[2]) / (plano[2] * 0.9)))
            z *= k * k * (3 - 2 * k)
        return (x, y, z)
    ob = malha_grade(fn, n, n, "seda", mat)
    ob.location, ob.rotation_euler = loc, rot
    return ob


# ---------- água / líquido ----------
def agua(mat, w, d, loc, fn_z, n=420):
    ob = malha_grade(lambda u, v: ((u - 0.5) * w, (v - 0.5) * d, fn_z((u - 0.5) * w, (v - 0.5) * d)), n, n, "agua", mat)
    ob.location = loc
    return ob


def gotas(mat, n, area, z, rmin, rmax, sem=0, evita=None, achat=0.55):
    rnd = random.Random(sem)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=1)
    base = suave(objeto("gota", bm, mat))
    for i in range(n):
        r = rmin + (rmax - rmin) * rnd.random() ** 4
        x, y = rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3])
        if evita and math.hypot(x - evita[0], y - evita[1]) < evita[2]:
            continue
        o = bpy.data.objects.new("gota", base.data)
        bpy.context.scene.collection.objects.link(o)
        o.location = (x, y, z + r * achat * 0.45)
        o.scale = (r * rnd.uniform(0.9, 1.25), r, r * achat)
        o.rotation_euler.z = rnd.uniform(0, 3)
    base.location = (0, 0, -90)


def poeira(cor, n, caixa, rmin, rmax, forca=20, sem=0):
    rnd = random.Random(sem)
    m, nt, out = material("poeira")
    e = _no(nt, "ShaderNodeEmission", Strength=forca * 0.5)
    e.inputs[0].default_value = (*cor, 1)
    nt.links.new(e.outputs[0], out.inputs[0])
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
    base = objeto("poeira", bm, m)
    base.location = (0, 0, -90)
    for i in range(n):
        o = bpy.data.objects.new("po", base.data)
        bpy.context.scene.collection.objects.link(o)
        o.location = [rnd.uniform(caixa[k][0], caixa[k][1]) for k in range(3)]
        s = 0.55 * (rmin + (rmax - rmin) * rnd.random() ** 4)
        o.scale = (s, s, s)


def fumaca(cor, loc, tam, rot=(math.pi / 2, 0, 0), forca=0.6, sem=0.0, escala=1.3, estica=(1, 0.45, 1)):
    """Véu de fumaça: plano com emissão recortada por ruído deformado."""
    m, nt, out = material("fumaca")
    tc = _no(nt, "ShaderNodeTexCoord")
    mp = _no(nt, "ShaderNodeMapping", Location=(sem, sem * 0.7, sem), Scale=estica)
    n = _no(nt, "ShaderNodeTexNoise", Scale=escala, Detail=7, Roughness=0.52, Distortion=1.4)
    r = _no(nt, "ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = 0.46
    r.color_ramp.elements[1].position = 0.86
    g = _no(nt, "ShaderNodeTexGradient", _gradient_type="SPHERICAL")
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    nt.links.new(mp.outputs[0], n.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], g.inputs[0])
    nt.links.new(n.outputs[0], r.inputs[0])
    mm = _no(nt, "ShaderNodeMath", _operation="MULTIPLY")
    nt.links.new(r.outputs[0], mm.inputs[0])
    nt.links.new(g.outputs[0], mm.inputs[1])
    e = _no(nt, "ShaderNodeEmission", Strength=forca)
    e.inputs[0].default_value = (*cor, 1)
    t = _no(nt, "ShaderNodeBsdfTransparent")
    ms = _no(nt, "ShaderNodeMixShader")
    nt.links.new(mm.outputs[0], ms.inputs[0])
    nt.links.new(t.outputs[0], ms.inputs[1])
    nt.links.new(e.outputs[0], ms.inputs[2])
    nt.links.new(ms.outputs[0], out.inputs[0])
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1)
    ob = objeto("fumaca", bm, m)
    ob.location, ob.rotation_euler, ob.scale = loc, rot, (*tam, 1)
    ob.visible_diffuse = ob.visible_glossy = ob.visible_shadow = False
    return ob


# ---------- âmbar ----------
def ambar(raio, loc, sem, absor=(0.55, 2.6, 9.5), achat=(1, 0.85, 0.8), bolhas=26):
    m = mat_vidro("ambar", 1.54, [a / raio * 0.42 for a in absor])
    nt = m.node_tree
    g = next(n for n in nt.nodes if n.type == "BSDF_GLASS")
    tc = _no(nt, "ShaderNodeTexCoord")
    ns = _no(nt, "ShaderNodeTexNoise", Scale=5 / raio, Detail=6, Roughness=0.55)
    bp = _no(nt, "ShaderNodeBump", Strength=0.22, Distance=0.03 * raio)
    nt.links.new(tc.outputs["Object"], ns.inputs["Vector"])
    nt.links.new(ns.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], g.inputs["Normal"])
    g.inputs["Roughness"].default_value = 0.03
    ob = pedra(m, raio, loc, sem, achat, 0.42, 5, True)
    ar = mat_vidro("bolha", 1 / 1.54)
    rnd = random.Random(sem)
    for i in range(bolhas):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=raio * rnd.uniform(0.008, 0.035))
        b = suave(objeto("bolha", bm, ar))
        v = Vector([rnd.gauss(0, 0.26) for _ in range(3)])
        b.location = Vector(loc) + v * raio
    return ob


# ---------- madeira ----------
def tronco(raio, comp, loc, rot, sem=0, cor=((0.105, 0.036, 0.014), (0.50, 0.275, 0.130))):
    m, nt, out = material("topo")
    tc = _no(nt, "ShaderNodeTexCoord")
    ns = _no(nt, "ShaderNodeTexNoise", Scale=1.5 / raio, Detail=4, Roughness=0.5)
    nt.links.new(tc.outputs["Object"], ns.inputs["Vector"])
    # raio deformado -> anéis
    vm = _no(nt, "ShaderNodeVectorMath", _operation="MULTIPLY")
    vm.inputs[1].default_value = (1, 1, 0)
    nt.links.new(tc.outputs["Object"], vm.inputs[0])
    ln = _no(nt, "ShaderNodeVectorMath", _operation="LENGTH")
    nt.links.new(vm.outputs[0], ln.inputs[0])
    ad = _no(nt, "ShaderNodeMath", _operation="MULTIPLY_ADD")
    ad.inputs[1].default_value = 0.17 * raio
    nt.links.new(ns.outputs[0], ad.inputs[0])
    nt.links.new(ln.outputs["Value"], ad.inputs[2])
    mu = _no(nt, "ShaderNodeMath", _operation="MULTIPLY")
    mu.inputs[1].default_value = 30 / raio
    cx = _no(nt, "ShaderNodeCombineXYZ")
    nt.links.new(ad.outputs[0], cx.inputs[0])
    irr = _no(nt, "ShaderNodeTexNoise", Scale=5.5 / raio, Detail=3, Roughness=0.7)
    nt.links.new(cx.outputs[0], irr.inputs["Vector"])
    ad2 = _no(nt, "ShaderNodeMath", _operation="MULTIPLY_ADD")
    ad2.inputs[1].default_value = 0.30 * raio
    nt.links.new(irr.outputs[0], ad2.inputs[0])
    nt.links.new(ad.outputs[0], ad2.inputs[2])
    nt.links.new(ad2.outputs[0], mu.inputs[0])
    fr = _no(nt, "ShaderNodeMath", _operation="FRACT")
    nt.links.new(mu.outputs[0], fr.inputs[0])
    rp = _no(nt, "ShaderNodeValToRGB")
    e = rp.color_ramp.elements
    e[0].position, e[0].color = 0.0, (*cor[1], 1)
    e[1].position, e[1].color = 1.0, (*cor[0], 1)
    x = e.new(0.70)
    x.color = (*[a * 0.22 + b_ * 0.78 for a, b_ in zip(*cor)], 1)
    nt.links.new(fr.outputs[0], rp.inputs[0])
    # poros e variação larga
    fino = _no(nt, "ShaderNodeTexNoise", Scale=60 / raio, Detail=3)
    nt.links.new(tc.outputs["Object"], fino.inputs["Vector"])
    larga = _no(nt, "ShaderNodeTexNoise", Scale=1.0 / raio, Detail=6)
    nt.links.new(tc.outputs["Object"], larga.inputs["Vector"])
    r2 = _no(nt, "ShaderNodeValToRGB")
    r2.color_ramp.elements[0].position, r2.color_ramp.elements[0].color = 0.3, (0.35, 0.28, 0.24, 1)
    r2.color_ramp.elements[1].position = 0.7
    nt.links.new(larga.outputs[0], r2.inputs[0])
    mx = _no(nt, "ShaderNodeMixRGB", _blend_type="MULTIPLY", Fac=0.8)
    nt.links.new(rp.outputs[0], mx.inputs[1])
    nt.links.new(r2.outputs[0], mx.inputs[2])
    # cerne mais escuro que o alburno
    cr = _no(nt, "ShaderNodeValToRGB")
    cr.color_ramp.elements[0].position, cr.color_ramp.elements[0].color = 0.30, (0.62, 0.44, 0.36, 1)
    cr.color_ramp.elements[1].position, cr.color_ramp.elements[1].color = 0.62, (1, 1, 1, 1)
    esc = _no(nt, "ShaderNodeMath", _operation="MULTIPLY")
    esc.inputs[1].default_value = 0.8 / raio
    nt.links.new(ad.outputs[0], esc.inputs[0])
    nt.links.new(esc.outputs[0], cr.inputs[0])
    m2 = _no(nt, "ShaderNodeMixRGB", _blend_type="MULTIPLY", Fac=1.0)
    nt.links.new(mx.outputs[0], m2.inputs[1])
    nt.links.new(cr.outputs[0], m2.inputs[2])
    p = _no(nt, "ShaderNodeBsdfPrincipled", Roughness=0.55)
    nt.links.new(m2.outputs[0], p.inputs["Base Color"])
    so = _no(nt, "ShaderNodeMath", _operation="MULTIPLY_ADD")
    so.inputs[1].default_value = 0.28
    nt.links.new(fr.outputs[0], so.inputs[0])
    nt.links.new(fino.outputs[0], so.inputs[2])
    bp = _no(nt, "ShaderNodeBump", Strength=0.32, Distance=0.010 * raio)
    nt.links.new(so.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], p.inputs["Normal"])
    nt.links.new(p.outputs[0], out.inputs[0])

    casca = mat_principled("casca", (0.035, 0.019, 0.012), 0.9)
    rnd = random.Random(sem)
    fendas = [(rnd.uniform(0, 6.283), rnd.uniform(0.35, 0.8), rnd.uniform(0.006, 0.02)) for _ in range(5)]
    N, R = 720, 60
    bm = bmesh.new()

    def contorno(a, z=0):
        d = Vector((math.cos(a), math.sin(a), 0))
        g = noise.noise(d * 1.2 + Vector((sem, 0, 0))) * 0.09
        c = abs(noise.noise(Vector((d.x * 9, d.y * 9, z * 1.4 / raio + sem)))) * 0.10 + abs(noise.noise(Vector((d.x * 24, d.y * 24, z * 4 / raio + sem)))) * 0.04
        return raio * (1 + g), raio * (1 + g + 0.10 - c)

    topo = []
    centro = bm.verts.new((0, 0, 0))
    for i in range(1, R + 1):
        ring = []
        for k in range(N):
            a = 2 * math.pi * k / N
            r = contorno(a)[0] * i / R
            z = 0.004 * raio * noise.noise(Vector((math.cos(a) * i / R * 5, math.sin(a) * i / R * 5, sem)))
            for fa, fi, fl in fendas:
                da = abs((a - fa + 0.035 * math.sin(i * 0.11 + fa * 3) + math.pi) % (2 * math.pi) - math.pi)
                t = max(0, (i / R - (1 - fi)) / fi)
                larg = fl * t + 1e-5
                if da < larg:
                    z -= 0.16 * raio * (1 - da / larg) * t
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z)))
        topo.append(ring)
    for k in range(N):
        bm.faces.new((centro, topo[0][k], topo[0][(k + 1) % N]))
    for i in range(R - 1):
        for k in range(N):
            bm.faces.new((topo[i][k], topo[i + 1][k], topo[i + 1][(k + 1) % N], topo[i][(k + 1) % N]))
    ant = topo[-1]
    lados = []
    L = 60
    for j in range(L + 1):
        z = -comp * j / L
        ring = []
        for k in range(N):
            a = 2 * math.pi * k / N
            r = contorno(a, z)[1]
            if j == 0:
                r *= 0.985
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z - (0.01 * raio if j == 0 else 0))))
        for k in range(N):
            lados.append(bm.faces.new((ant[k], ring[k], ring[(k + 1) % N], ant[(k + 1) % N])))
        ant = ring
    for f in lados:
        f.material_index = 1
    ob = suave(objeto("tronco", bm, m))
    ob.data.materials.append(casca)
    ob.location, ob.rotation_euler = loc, rot
    return ob


# ---------- cítrico ----------
def mat_polpa(cor=(1.0, 0.33, 0.03)):
    m, nt, out = material("polpa")
    tc = _no(nt, "ShaderNodeTexCoord")
    v = _no(nt, "ShaderNodeTexVoronoi", Scale=13, _feature="SMOOTH_F1")
    v.inputs["Smoothness"].default_value = 0.35
    gr = _no(nt, "ShaderNodeUVMap")
    mp = _no(nt, "ShaderNodeMapping", Scale=(0.27, 0.80, 1))
    nt.links.new(gr.outputs[0], mp.inputs[0])
    nt.links.new(mp.outputs[0], v.inputs["Vector"])
    bp = _no(nt, "ShaderNodeBump", Strength=1.0, Distance=0.05, _invert=True)
    nt.links.new(v.outputs["Distance"], bp.inputs["Height"])
    r = _no(nt, "ShaderNodeValToRGB")
    r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = 0.10, (1.0, 0.42, 0.05, 1)
    r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = 0.62, (0.82, 0.17, 0.012, 1)
    nt.links.new(v.outputs["Distance"], r.inputs[0])
    p = _no(nt, "ShaderNodeBsdfPrincipled", Roughness=0.12)
    p.inputs["Coat Weight"].default_value = 0.6
    nt.links.new(r.outputs[0], p.inputs["Base Color"])
    nt.links.new(bp.outputs[0], p.inputs["Normal"])
    t = _no(nt, "ShaderNodeBsdfTranslucent")
    nt.links.new(r.outputs[0], t.inputs[0])
    nt.links.new(bp.outputs[0], t.inputs["Normal"])
    ms = _no(nt, "ShaderNodeMixShader", Fac=0.62)
    nt.links.new(p.outputs[0], ms.inputs[1])
    nt.links.new(t.outputs[0], ms.inputs[2])
    nt.links.new(ms.outputs[0], out.inputs[0])
    return m


def mat_casca_citrica(cor=(0.95, 0.30, 0.02)):
    m = mat_principled("casca-citrica", cor, 0.34)
    nt = m.node_tree
    p = nt.nodes[m["p"]]
    p.inputs["Subsurface Weight"].default_value = 0.2
    p.inputs["Subsurface Radius"].default_value = (0.08, 0.03, 0.01)
    p.inputs["Coat Weight"].default_value = 0.3
    tc = _no(nt, "ShaderNodeTexCoord")
    v = _no(nt, "ShaderNodeTexVoronoi", Scale=24, _feature="SMOOTH_F1")
    nt.links.new(tc.outputs["Object"], v.inputs["Vector"])
    bp = _no(nt, "ShaderNodeBump", Strength=0.42, Distance=0.02)
    nt.links.new(v.outputs["Distance"], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], p.inputs["Normal"])
    return m


def rodela(raio, loc, rot, sem=0, gomos=11, esp=0.10):
    rnd = random.Random(sem)
    raiz = bpy.data.objects.new("rodela", None)
    bpy.context.scene.collection.objects.link(raiz)
    polpa = mat_polpa()
    albedo, nt, out = material("albedo")
    p = _no(nt, "ShaderNodeBsdfPrincipled", Roughness=0.6)
    p.inputs["Base Color"].default_value = (0.98, 0.90, 0.74, 1)
    t = _no(nt, "ShaderNodeBsdfTranslucent")
    t.inputs[0].default_value = (1, 0.86, 0.60, 1)
    ms = _no(nt, "ShaderNodeMixShader", Fac=0.5)
    nt.links.new(p.outputs[0], ms.inputs[1])
    nt.links.new(t.outputs[0], ms.inputs[2])
    nt.links.new(ms.outputs[0], out.inputs[0])
    from frasco import cilindro
    c = cilindro("albedo", raio * 0.985, esp, -esp / 2, albedo, 128, bis=0)
    c.parent = raiz
    casca = mat_casca_citrica()
    # aro externo
    def fn(u, v):
        a, b_ = u * 2 * math.pi, v * 2 * math.pi
        r = raio * 0.985 + 0.028 * raio * math.cos(b_)
        return (r * math.cos(a), r * math.sin(a), esp * 0.60 * math.sin(b_))
    malha_grade(fn, 200, 16, "aro", casca).parent = raiz
    passo = 2 * math.pi / gomos
    for g in range(gomos):
        a0 = g * passo + rnd.uniform(-0.03, 0.03)
        fol = 0.015 * raio
        rmax = raio * 0.915 * rnd.uniform(0.97, 1.01)

        def fg(u, v, a0=a0, rmax=rmax):
            # u radial, v angular; cantos arredondados
            rr = raio * 0.05 + (rmax - raio * 0.05) * u
            s = v * 2 - 1
            meia = passo / 2 - fol / rr
            canto = 1.0
            if u > 0.82:
                canto = math.sqrt(max(0.0, 1 - ((u - 0.82) / 0.18) ** 2 * 0.55))
            a = a0 + s * max(0.0, meia) * canto
            dentro = min(u * 9, (1 - u) * 12, (1 - abs(s)) * 7, 1)
            z = esp / 2 + 0.020 * raio * math.sqrt(max(0, dentro)) + 0.008 * raio * noise.noise(Vector((rr * 9 / raio, a * 6, sem)))
            return (rr * math.cos(a), rr * math.sin(a), z)
        malha_grade(fg, 40, 24, "gomo", polpa).parent = raiz
    raiz.location, raiz.rotation_euler = loc, rot
    return raiz


def citrico(raio, loc, rot=(0, 0, 0), cor=(0.95, 0.30, 0.02), sem=0):
    ob = pedra(mat_casca_citrica(cor), raio, loc, sem, (1, 1, 0.94), 0.05, 6)
    ob.rotation_euler = rot
    return ob


# ---------- especiarias ----------
def anis(raio, loc, rot, sem=0):
    rnd = random.Random(sem)
    raiz = bpy.data.objects.new("anis", None)
    bpy.context.scene.collection.objects.link(raiz)
    casca = mat_pedra((0.10, 0.034, 0.012), 0.62, 0, None, 22)
    dentro = mat_principled("anis-dentro", (0.24, 0.085, 0.025), 0.42)
    grao = mat_principled("semente", (0.16, 0.045, 0.012), 0.14, 0, Coat_Weight=1.0)
    for i in range(8):
        a = i * math.pi / 4 + rnd.uniform(-0.09, 0.09)
        comp = raio * rnd.uniform(0.82, 1.08)
        abre = rnd.uniform(0.6, 1.0)

        def fn(u, v, comp=comp, abre=abre, i=i):
            # barquinho: corte em U aberto em cima
            t = (v - 0.5) * 2
            larg = comp * 0.19 * math.sin(math.pi * min(1, u * 0.94 + 0.05)) ** 0.8
            alt = comp * 0.24 * math.sin(math.pi * min(1, u * 0.90 + 0.08)) ** 0.7
            ang = t * math.pi * 0.62
            y = math.sin(ang) * larg * (1 if abs(t) < 0.75 else 1 - (abs(t) - 0.75) * (2.4 - 1.6 * abre))
            z = -math.cos(ang) * alt * 0.75 + alt * 0.4 + 0.12 * comp * u * u
            n = noise.noise(Vector((u * 9 + i, t * 4, sem))) * 0.018 * comp
            return (comp * (0.08 + 0.95 * u), y + n, z + n)
        o = malha_grade(fn, 36, 26, "vagem", casca)
        o.data.materials.append(dentro)
        md = o.modifiers.new("esp", "SOLIDIFY")
        md.thickness = raio * 0.035
        md.offset = 1
        md.material_offset = 1
        o.rotation_euler.z = a
        o.parent = raiz
        if rnd.random() < 0.85:
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=16, radius=raio * 0.12)
            for v in bm.verts:
                v.co.x *= 1.35
                v.co.y *= 0.62
            s = suave(objeto("semente", bm, grao))
            s.location = (math.cos(a) * comp * 0.52, math.sin(a) * comp * 0.52, raio * 0.035)
            s.rotation_euler.z = a
            s.parent = raiz
    raiz.location, raiz.rotation_euler = loc, rot
    return raiz


def canela(comp, raio, loc, rot, sem=0):
    m = mat_principled("canela", (0.22, 0.072, 0.022), 0.6)
    nt = m.node_tree
    p = nt.nodes[m["p"]]
    tc = _no(nt, "ShaderNodeTexCoord")
    mp = _no(nt, "ShaderNodeMapping", Scale=(1.2, 14, 14))
    n = _no(nt, "ShaderNodeTexNoise", Scale=3, Detail=9, Roughness=0.7)
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    nt.links.new(mp.outputs[0], n.inputs["Vector"])
    r = _no(nt, "ShaderNodeValToRGB")
    r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = 0.3, (0.085, 0.026, 0.009, 1)
    r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = 0.75, (0.36, 0.135, 0.045, 1)
    nt.links.new(n.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], p.inputs["Base Color"])
    bp = _no(nt, "ShaderNodeBump", Strength=0.6, Distance=0.012)
    nt.links.new(n.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], p.inputs["Normal"])

    def fn(u, v):
        # dupla espiral de casca enrolada
        t = v * 2 - 1
        s = 1 if t >= 0 else -1
        k = abs(t)
        a = k * 2 * math.pi * 1.25
        rr = raio * (1 - 0.62 * k) * (1 + 0.04 * noise.noise(Vector((u * 5, t * 3, sem))))
        y = s * raio * 0.92 + -s * rr * math.cos(a)
        z = rr * math.sin(a) + 0.0
        y -= s * raio * 0.0
        borda = 0.03 * comp * noise.noise(Vector((t * 6, sem, u > 0.5))) * (1 if u in (0, 1) else 0)
        return ((u - 0.5) * comp + borda, y, z + raio)
    o = malha_grade(fn, 60, 150, "canela", m)
    md = o.modifiers.new("esp", "SOLIDIFY")
    md.thickness = raio * 0.10
    o.location, o.rotation_euler = loc, rot
    return o

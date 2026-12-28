"""Campanha VÉRÉLLE: python cenas.py <cena|todas> [--rapido] [--so h|v]

Cada cena é renderizada no Cycles (path tracing) a partir dos mesmos frascos
que o site carrega em GLB. Saída em estudio/saida/*.png.
"""
import math, os, sys, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, noise
import frasco as F
import natureza as N
from frasco import frasco, mat_principled, mat_vidro, material, objeto, mat_metal

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, "saida")

OURO = (1.0, 0.62, 0.26)
QUENTE = (1.0, 0.48, 0.16)
AZUL = (0.22, 0.42, 1.0)
ROSA = (1.0, 0.36, 0.46)
VIOLETA = (0.50, 0.18, 1.0)
BRANCO = (1.0, 0.93, 0.85)


def mira(ob, alvo):
    ob.rotation_euler = (Vector(alvo) - ob.location).to_track_quat("-Z", "Y").to_euler()


def luz(loc, alvo, tam, watts, cor, camera=False):
    l = bpy.data.lights.new("luz", "AREA")
    l.shape = "RECTANGLE"
    l.size, l.size_y = tam
    l.energy = watts
    l.color = cor
    o = bpy.data.objects.new("luz", l)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    mira(o, alvo)
    o.visible_camera = camera
    return o


def halo(cor, loc, raio, forca, cor2=None, exp=2.2, face=True, tam=9):
    """Fundo com clarão radial: aparece na câmera e é refratado pelo vidro."""
    m, nt, out = material("halo")
    tc = N._no(nt, "ShaderNodeTexCoord")
    mp = N._no(nt, "ShaderNodeMapping", Scale=(1 / raio[0], 1 / raio[1], 1))
    g = N._no(nt, "ShaderNodeTexGradient", _gradient_type="SPHERICAL")
    pw = N._no(nt, "ShaderNodeMath", _operation="POWER")
    pw.inputs[1].default_value = exp
    ml = N._no(nt, "ShaderNodeMath", _operation="MULTIPLY")
    ml.inputs[1].default_value = forca
    e = N._no(nt, "ShaderNodeEmission")
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    nt.links.new(mp.outputs[0], g.inputs[0])
    nt.links.new(g.outputs[0], pw.inputs[0])
    nt.links.new(pw.outputs[0], ml.inputs[0])
    nt.links.new(ml.outputs[0], e.inputs[1])
    r = N._no(nt, "ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = (*(cor2 or cor), 1)
    r.color_ramp.elements[1].color = (*cor, 1)
    nt.links.new(g.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], e.inputs[0])
    nt.links.new(e.outputs[0], out.inputs[0])
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=tam)
    o = objeto("halo", bm, m)
    o.location = loc
    o.rotation_euler = (math.pi / 2, 0, 0)
    return o


def contraluz(z, raio, forca, cor, y=1.9, x=0, tam=2.2):
    """Clarão macio atrás do frasco: só o vidro o enxerga."""
    o = halo(cor, (x, y, z), raio, forca, exp=1.5, tam=tam)
    o.visible_camera = False
    o.visible_shadow = o.visible_glossy = False
    return o


def frente(giro, watts, z=1.0, cor=(1.0, 0.86, 0.66)):
    """Rebatedor na direção em que o rótulo reflete a câmera: acende o foil."""
    a = 2 * giro
    luz((math.sin(a) * 5.2, -math.cos(a) * 5.2, z + 0.5), (0, 0, z), (2.2, 1.0), watts, cor)


def espelho(cor=(0.006, 0.006, 0.007), rough=0.06, onda=0.05, tam=30):
    m = mat_principled("espelho", cor, rough, 0, Coat_Weight=1.0, Coat_Roughness=0.02)
    nt = m.node_tree
    p = nt.nodes[m["p"]]
    p.inputs["Specular IOR Level"].default_value = 0.9
    if onda:
        tc = N._no(nt, "ShaderNodeTexCoord")
        n = N._no(nt, "ShaderNodeTexNoise", Scale=1.4, Detail=2)
        nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
        bp = N._no(nt, "ShaderNodeBump", Strength=onda, Distance=0.1)
        nt.links.new(n.outputs[0], bp.inputs["Height"])
        nt.links.new(bp.outputs[0], p.inputs["Normal"])
        nt.links.new(bp.outputs[0], p.inputs["Coat Normal"])
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=tam)
    return objeto("piso", bm, m)


CAM = {}


def camera(loc, alvo, lente, fstop=2.8, foco=None, giro=0, v=None):
    """v=(loc, alvo, lente) define o enquadramento vertical."""
    cd = bpy.data.cameras.new("cam")
    c = bpy.data.objects.new("cam", cd)
    bpy.context.scene.collection.objects.link(c)
    bpy.context.scene.camera = c
    cd.sensor_fit = "AUTO"

    def usa(l, a, le):
        c.location = l
        mira(c, a)
        if giro:
            c.rotation_euler.rotate_axis("Z", giro)
        cd.lens = le
        cd.dof.use_dof = True
        # unidades ~ 1 = 10 cm: abertura escalada para bokeh de macro
        cd.dof.aperture_fstop = fstop / 8
        cd.dof.focus_distance = (Vector(foco if foco else a) - Vector(l)).length
    CAM["h"] = lambda: usa(loc, alvo, lente)
    CAM["v"] = (lambda: usa(*v)) if v else CAM["h"]


def mundo(cor=(0.002, 0.002, 0.003), f=1):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    bg = w.node_tree.nodes.get("Background") or w.node_tree.nodes.new("ShaderNodeBackground")
    bg.inputs[0].default_value = (*cor, 1)
    bg.inputs[1].default_value = f


def mat_agua(cor=(0.02, 0.05, 0.08)):
    return mat_principled("agua", cor, 0.02, 0, IOR=1.33, Coat_Weight=1.0, Coat_Roughness=0.0, Specular_IOR_Level=1.0)


# =============== CAMPANHA ===============
def homme():
    mundo((0.002, 0.003, 0.006))
    f = frasco("minuit-dacier")
    f.rotation_euler.z = 0.42; frente(0.42, 15)
    f.location.z += 0.02
    ped = N.mat_pedra((0.016, 0.018, 0.022), 0.42, 0.5, None, 3.2)
    N.laje(ped, 1.5, 1.0, 0.35, (0.1, 0.15, 0), 0.25, 3)
    for i, (x, y, r, a) in enumerate([(2.2, 1.5, 1.0, (1, .8, 1.3)), (-1.9, 1.9, 0.9, (1.2, .8, 0.8)), (3.5, 3.0, 1.6, (1, 1, 1.4)), (-4.2, 4.2, 2.0, (1.4, 1, 0.9)), (1.55, -0.9, 0.24, (1.2, 1, .6)), (-1.5, -0.75, 0.32, (1.3, 1, .55))]):
        N.pedra(ped, r, (x, y, -0.35 + r * a[2] * 0.35), 11 + i, a, 0.55, 6, True)
    p = espelho((0.004, 0.006, 0.010), 0.04, 0.10)
    p.location.z = -0.35
    halo((0.08, 0.19, 0.55), (0.6, 8, 2.2), (5.0, 3.6), 0.5, (0.02, 0.05, 0.2))
    N.fumaca((0.20, 0.36, 0.85), (1.2, 4.5, 1.3), (5.5, 2.6), forca=0.35, sem=2.1)
    luz((-3.0, 1.9, 2.6), (0, 0, 1.0), (0.4, 3.6), 120, AZUL)
    luz((2.6, 1.4, 2.4), (0, 0, 1.1), (0.35, 3.2), 110, (0.45, 0.62, 1.0))
    luz((1.3, -3.4, 2.9), (0, 0, 1.0), (0.5, 2.6), 42, BRANCO)
    luz((-1.9, -2.5, 1.6), (0, 0, 1.0), (0.22, 2.2), 26, OURO)
    N.gotas(mat_vidro("orvalho", 1.33), 260, (-1.4, 1.6, -0.8, 1.1), 0.002, 0.006, 0.035, 4, (0, 0, 0.62))
    N.poeira((0.5, 0.65, 1.0), 70, ((-3, 3), (-1.5, 3), (0, 3)), 0.002, 0.007, 9, 3)
    camera((-0.95, -6.6, 1.15), (-0.95, 0, 1.13), 52, 2.2, (0, -0.2, 1.1), v=((0, -7.4, 1.35), (0, 0, 0.78), 56))


def femme():
    mundo((0.004, 0.002, 0.003))
    f = frasco("pivoine-de-nuit")
    f.rotation_euler.z = -0.30; frente(-0.30, 15)
    espelho((0.010, 0.003, 0.005), 0.05, 0.07)
    pet = N.mat_petala("vinho", (0.36, 0.012, 0.060), (0.80, 0.10, 0.22), 0.45)
    rosa = N.mat_petala("rosa", (0.62, 0.10, 0.17), (0.95, 0.46, 0.50), 0.5)
    ant = mat_principled("antera", (0.85, 0.45, 0.08), 0.6)
    for (x, y, z, r, rx, ry, m, s) in [
        (1.55, 0.35, 0.42, 0.98, 0.55, -0.15, rosa, 1), (2.75, 1.5, 1.35, 1.25, 0.75, -0.5, pet, 2),
        (-1.75, 1.2, 0.55, 1.05, 0.60, 0.5, pet, 3), (-3.1, 2.4, 1.7, 1.4, 0.8, 0.6, pet, 4),
        (0.7, 2.6, 0.5, 1.1, 0.7, 0, rosa, 5), (3.6, -0.5, 0.25, 0.9, 0.5, -0.4, pet, 6)]:
        o = N.peonia(m, r, 58, s, 1.0, ant)
        o.location = (x, y, z)
        o.rotation_euler = (rx, ry, s)
    for i, (x, y, r) in enumerate([(-0.85, -0.75, 0.4), (0.62, -0.95, 0.3), (-1.65, -0.35, 0.36), (1.0, -1.5, 0.34), (-0.3, -1.7, 0.26)]):
        N.petala_solta(rosa if i % 2 else pet, r, (x, y, 0.035), (0.1, -0.15, i * 1.9), 60 + i)
    halo((0.60, 0.10, 0.17), (0.3, 8, 2.4), (5.0, 3.6), 0.52, (0.16, 0.01, 0.05))
    luz((-2.8, 2.0, 3.0), (0, 0, 0.8), (1.0, 3.0), 170, ROSA)
    luz((2.4, -2.2, 3.4), (0.6, 0.2, 0.5), (1.8, 1.8), 95, (1.0, 0.72, 0.62))
    luz((-1.6, -2.9, 1.5), (0, 0, 0.8), (0.25, 2.2), 26, BRANCO)
    contraluz(0.9, (1.5, 1.5), 0.94, (1.0, 0.50, 0.42), 2.6)
    N.poeira((1, 0.65, 0.5), 90, ((-3, 3), (-1.5, 3), (0.2, 3)), 0.002, 0.008, 7, 5)
    camera((0.95, -6.4, 1.15), (0.95, 0, 0.98), 54, 1.8, (0, -0.25, 0.8), v=((0, -7.2, 1.35), (0, 0, 0.62), 58))


def essence():
    mundo((0.003, 0.001, 0.005))
    f = frasco("violette-obscure")
    f.rotation_euler.z = 0.38; frente(0.38, 15)
    espelho((0.007, 0.003, 0.012), 0.05, 0.16)
    cr = mat_vidro("cristal", 1.54, (0.9, 2.4, 0.28))
    rnd = random.Random(8)
    # drusa de ametista ao redor
    for i in range(54):
        a = rnd.uniform(-0.35, math.pi + 0.35)
        d = rnd.uniform(1.25, 3.4)
        x, y = math.cos(a) * d * 1.15, math.sin(a) * d * 0.8 + 0.15
        h = rnd.uniform(0.35, 1.15) * (0.65 + d * 0.32)
        r = h * rnd.uniform(0.13, 0.21)
        bm = bmesh.new()
        base = [bm.verts.new((r * math.cos(k * math.pi / 3), r * math.sin(k * math.pi / 3), -0.2)) for k in range(6)]
        meio = [bm.verts.new((r * math.cos(k * math.pi / 3), r * math.sin(k * math.pi / 3), h * rnd.uniform(0.66, 0.78))) for k in range(6)]
        pt = bm.verts.new((rnd.uniform(-.25, .25) * r, rnd.uniform(-.25, .25) * r, h))
        for k in range(6):
            bm.faces.new((base[k], base[(k + 1) % 6], meio[(k + 1) % 6], meio[k]))
            bm.faces.new((meio[k], meio[(k + 1) % 6], pt))
        bm.faces.new(base[::-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        o = objeto("cristal", bm, cr)
        md = o.modifiers.new("b", "BEVEL")
        md.width, md.segments = r * 0.05, 2
        o.location = (x, y, 0)
        o.rotation_euler = (rnd.uniform(-0.25, 0.25) - math.sin(a) * 0.32, math.cos(a) * 0.45 + rnd.uniform(-0.2, 0.2), rnd.uniform(0, 3))
    halo((0.26, 0.06, 0.68), (-0.4, 8, 2.2), (5.0, 3.8), 0.55, (0.07, 0.01, 0.28))
    N.fumaca((0.45, 0.20, 1.0), (-0.6, 3.6, 1.5), (5, 2.6), forca=0.38, sem=5.3)
    N.fumaca((0.40, 0.20, 0.9), (0.8, -1.3, 0.25), (3.6, 0.8), forca=0.10, sem=9.0)
    luz((-2.6, 2.0, 2.8), (0, 0, 0.9), (0.9, 3.2), 190, VIOLETA)
    luz((2.9, 1.2, 2.2), (0, 0, 0.9), (0.45, 3.0), 120, (0.85, 0.30, 0.95))
    luz((1.5, -3.0, 2.7), (0, 0, 0.9), (0.45, 2.4), 42, (1.0, 0.86, 0.92))
    luz((-1.7, -2.6, 1.4), (0, 0, 0.8), (0.18, 2.0), 22, OURO)
    contraluz(0.8, (1.5, 1.5), 0.83, (0.7, 0.35, 1.0), 2.3)
    N.poeira((0.8, 0.6, 1.0), 110, ((-3, 3), (-1.5, 3), (0.1, 3)), 0.002, 0.007, 9, 6)
    camera((-0.95, -6.6, 1.05), (-0.95, 0, 0.98), 54, 2.0, (0, -0.3, 0.9), v=((0, -7.4, 1.25), (0, 0, 0.62), 58))


def intense():
    mundo((0.004, 0.002, 0.001))
    f = frasco("or-memoire")
    f.rotation_euler.z = -0.36; frente(-0.36, 15)
    f.location.z += 0.0
    ped = N.mat_pedra((0.018, 0.012, 0.009), 0.45, 0.4, (0.75, 0.42, 0.14), 3.0)
    N.laje(ped, 1.35, 0.95, 0.30, (0, 0.15, 0), -0.15, 7)
    p = espelho((0.010, 0.005, 0.002), 0.05, 0.13)
    p.location.z = -0.30
    for i, (x, y, r) in enumerate([(1.55, 0.7, 0.62), (2.35, -0.25, 0.36), (-1.55, 0.95, 0.5), (-2.3, 0.2, 0.30), (2.6, 1.9, 0.95), (-3.0, 2.3, 0.9), (0.98, -0.62, 0.17), (-1.05, -0.55, 0.13)]):
        em = abs(x) < 1.1
        N.ambar(r, (x, y, (0 if em else -0.30) + r * 0.62), 20 + i, bolhas=22)
    halo((1.0, 0.40, 0.09), (0.5, 7, 1.7), (4.2, 3.2), 0.85, (0.42, 0.08, 0.01))
    N.fumaca((1.0, 0.50, 0.18), (0.8, 3.8, 1.4), (5, 2.4), forca=0.42, sem=3.7)
    luz((-2.6, 2.0, 2.8), (0, 0, 0.9), (0.8, 3.0), 160, QUENTE)
    luz((2.7, 1.5, 2.2), (0, 0, 0.9), (0.5, 3.0), 150, OURO)
    luz((-1.5, -3.0, 2.6), (0, 0, 0.9), (0.45, 2.4), 40, BRANCO)
    contraluz(0.9, (1.5, 1.5), 1.67, (1.0, 0.66, 0.30), 2.4)
    N.poeira((1, 0.62, 0.25), 160, ((-3, 3), (-1.6, 3), (0.0, 3)), 0.002, 0.009, 12, 7)
    camera((0.95, -6.4, 1.10), (0.95, 0, 0.95), 54, 2.0, (0, -0.3, 0.85), v=((0, -7.2, 1.25), (0, 0, 0.60), 58))


# =============== FAMÍLIAS ===============
def floral():
    mundo((0.003, 0.001, 0.002))
    pet = N.mat_petala("vinho", (0.40, 0.014, 0.075), (0.92, 0.22, 0.34), 0.42)
    ant = mat_principled("antera", (0.9, 0.48, 0.08), 0.55)
    o = N.peonia(pet, 1.5, 78, 12, 0.98, ant)
    o.rotation_euler = (0.95, 0.12, 0.4)
    o2 = N.peonia(N.mat_petala("escuro", (0.16, 0.006, 0.04), (0.42, 0.03, 0.12), 0.35), 1.4, 58, 13, 1.0, ant)
    o2.location, o2.rotation_euler = (-2.6, 1.8, 0.8), (0.9, 0.5, 0)
    o3 = N.peonia(pet, 1.1, 50, 14, 0.9, ant)
    o3.location, o3.rotation_euler = (2.5, 1.9, -0.7), (0.8, -0.5, 0)
    luz((2.4, 0.6, 2.6), (0, 0, 0.2), (1.2, 2.4), 260, (1.0, 0.62, 0.42))
    luz((-2.8, 0.8, 1.4), (0, 0, 0), (0.7, 2.6), 130, ROSA)
    luz((0.4, -3.6, 2.6), (0, 0, 0), (1.6, 1.6), 38, BRANCO)
    camera((0, -6.0, 1.2), (0, 0, 0.30), 58, 2.0, (0, -0.9, 0.4))


def amadeirado():
    mundo((0.004, 0.003, 0.002))
    N.tronco(1.75, 3, (0.35, 0, -0.35), (1.36, 0.0, 0.34), 4)
    N.tronco(1.0, 3, (-2.35, 1.0, 0.65), (1.46, 0, -0.10), 9)
    N.tronco(1.1, 3, (-1.9, 1.3, -1.45), (1.50, 0, 0.1), 21)
    luz((-3.4, -1.5, 2.4), (0.2, 0, 0), (0.35, 2.4), 260, (1.0, 0.80, 0.56))
    luz((3.4, -1.0, 1.6), (0, 0, 0), (0.4, 2.4), 60, (1.0, 0.52, 0.28))
    luz((0.8, -4, 3), (0, 0, 0), (2, 2), 42, BRANCO)
    N.poeira((1, 0.7, 0.4), 90, ((-3, 3), (-3, -0.6), (-1.6, 2.4)), 0.002, 0.008, 5, 2)
    camera((-0.9, -5.4, 0.9), (0.05, 0, 0.12), 66, 2.4, (-0.1, -0.2, 0.2))


def citrico():
    mundo((0.006, 0.004, 0.002))
    N.rodela(1.75, (0.75, 0, -0.30), (1.18, 0.30, 0.30), 2, 10)
    N.rodela(1.05, (-1.75, 1.0, 0.55), (1.30, -0.35, 0.8), 5, 10)
    N.citrico(1.1, (-1.95, 2.1, -1.15), (0.3, 0.4, 0), sem=3)
    ag = mat_vidro("gota", 1.33)
    rnd = random.Random(4)
    for i in range(38):
        r = 0.014 + 0.06 * rnd.random() ** 3
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=r)
        g = N.suave(objeto("g", bm, ag))
        g.location = (rnd.uniform(-2.4, 2.4), rnd.uniform(-1.6, -0.5), rnd.uniform(-1.3, 1.7))
    luz((1.0, 2.6, 0.6), (0.7, 0, -0.2), (3.0, 2.6), 520, (1.0, 0.84, 0.56))
    luz((-3.0, -0.4, 2.8), (0.4, 0, 0), (0.35, 2.4), 55, BRANCO)
    luz((2.2, -3.4, 3.0), (0.6, 0, 0), (0.4, 1.4), 16, BRANCO)
    halo((0.85, 0.34, 0.05), (-0.6, 7, 0.8), (6.0, 4.6), 0.5, (0.3, 0.06, 0.01))
    camera((-0.35, -5.2, 0.8), (0.18, 0, 0.02), 64, 2.2, (0.3, -0.5, 0.05))


def fresco():
    mundo((0.002, 0.004, 0.006))
    def z(x, y):
        r = math.hypot(x, y)
        o = 0.105 * math.sin(r * 9.5 - 1.2) * math.exp(-r * 0.62) * min(1, r * 2.2)
        c = 0.40 * math.exp(-(r / 0.13) ** 2) - 0.12 * math.exp(-((r - 0.34) / 0.16) ** 2)
        return o + c + 0.012 * noise.noise(Vector((x * 1.4, y * 1.4, 2)))
    ag = N.agua(mat_agua((0.004, 0.018, 0.030)), 14, 14, (0, 1.5, 0), lambda x, y: z(x, y + 1.5), 700)
    vd = mat_vidro("gota", 1.33)
    for (x, y, zz, r, e) in [(0, 0, 0.60, 0.115, 1.12), (0.02, 0, 1.12, 0.070, 1.2), (-0.02, 0, 1.62, 0.045, 1.0), (0.46, -0.2, 0.42, 0.03, 1), (-0.52, 0.1, 0.36, 0.024, 1), (0.30, 0.3, 0.72, 0.018, 1), (-0.3, -0.35, 0.62, 0.016, 1)]:
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=r)
        o = N.suave(objeto("g", bm, vd))
        o.scale.z = e
        o.location = (x, y, zz)
    halo((0.12, 0.42, 0.50), (0, 9, 1.6), (6.0, 3.2), 0.95, (0.01, 0.07, 0.10))
    luz((-2.6, 3.4, 2.6), (0, 0, 0.2), (0.6, 3.4), 170, (0.55, 0.88, 1.0))
    luz((2.8, 3.0, 2.0), (0, 0, 0.2), (0.4, 3.0), 120, (0.80, 0.96, 1.0))
    luz((0.8, -2.6, 3.2), (0, 0, 0.2), (0.8, 1.2), 26, OURO)
    camera((0, -4.3, 1.42), (0, 0, 0.42), 58, 2.2, (0, -0.05, 0.4))


def oriental():
    mundo((0.003, 0.002, 0.002))
    N.laje(N.mat_pedra((0.020, 0.012, 0.010), 0.5, 0.35, (0.70, 0.40, 0.14), 2.6), 4, 3, 0.4, (0, 0.8, 0), 0.1, 5)
    N.anis(0.80, (0.25, -0.35, 0.16), (0.10, 0.06, 0.2), 1)
    N.anis(0.58, (-1.35, -0.75, 0.13), (-0.12, 0.16, 0.9), 2)
    N.anis(0.62, (1.75, 0.35, 0.16), (0.2, -0.22, 0.4), 3)
    N.anis(0.48, (-0.75, 0.95, 0.12), (0.12, 0.1, 0.1), 4)
    for (x, y, zz, r, c) in [(-0.9, 1.55, 0.0, 0.25, 3.4), (-0.65, 2.05, 0.0, -0.10, 3.6), (-0.8, 1.8, 0.36, 0.08, 3.5)]:
        N.canela(c, 0.19, (x, y, zz), (0, 0, r), int(r * 100))
    N.ambar(0.34, (1.05, -1.05, 0.20), 41, bolhas=14)
    N.ambar(0.22, (-0.55, -1.35, 0.13), 42, bolhas=10)
    N.ambar(0.42, (1.6, 1.6, 0.27), 43, bolhas=14)
    pim = N.mat_pedra((0.05, 0.02, 0.012), 0.6, 0, None, 9)
    rnd = random.Random(5)
    for i in range(34):
        r = rnd.uniform(0.05, 0.085)
        N.pedra(pim, r, (rnd.uniform(-2.6, 2.6), rnd.uniform(-1.7, 1.6), r * 0.9), i, (1, 1, 1), 0.25, 3)
    N.fumaca((0.95, 0.50, 0.26), (0.9, 2.6, 1.2), (3.2, 2.2), forca=0.55, sem=7.7, escala=1.6)
    luz((-3.2, 1.3, 2.0), (0, 0, 0), (0.5, 1.8), 230, (1.0, 0.42, 0.15))
    luz((2.8, 2.4, 2.2), (0, 0, 0.1), (0.8, 1.4), 120, OURO)
    luz((0.6, -3.2, 3.4), (0, 0, 0), (1.4, 1.4), 32, BRANCO)
    camera((0.0, -4.8, 3.0), (0.05, 0.1, 0.10), 56, 2.4, (0.2, -0.45, 0.2))


def ambar():
    mundo((0.004, 0.002, 0.001))
    p = espelho((0.012, 0.005, 0.002), 0.05, 0.08)
    N.ambar(1.12, (0.12, 0.1, 0.84), 32, (0.42, 2.0, 7.4), (1.05, 0.8, 0.95), 60)
    N.ambar(0.56, (-1.65, 0.35, 0.40), 33, bolhas=30)
    N.ambar(0.44, (1.72, -0.25, 0.31), 34, bolhas=24)
    N.ambar(0.70, (2.35, 1.4, 0.5), 36, bolhas=20)
    N.ambar(0.20, (-0.80, -0.95, 0.14), 37, bolhas=10)
    N.ambar(0.13, (0.98, -1.15, 0.09), 38, bolhas=6)
    halo((1.0, 0.46, 0.12), (0.2, 5, 1.1), (3.2, 2.6), 1.0, (0.45, 0.08, 0.01))
    contraluz(0.9, (1.5, 1.4), 2.2, (1.0, 0.62, 0.26), 2.4)
    luz((-2.8, 0.4, 2.6), (0, 0, 0.6), (0.5, 2.4), 90, OURO)
    luz((1.8, -3.0, 2.8), (0, 0, 0.6), (0.7, 1.8), 36, BRANCO)
    N.poeira((1, 0.62, 0.25), 130, ((-3, 3), (-1.6, 3), (0.0, 2.6)), 0.002, 0.008, 12, 9)
    camera((0, -5.6, 1.15), (0.08, 0, 0.72), 56, 2.4, (0.1, -0.6, 0.8))


# =============== MATÉRIA (macros) ===============
def macro_vidro():
    mundo((0.003, 0.002, 0.001))
    f = frasco("or-memoire")
    f.rotation_euler.z = -0.32; frente(-0.32, 15)
    espelho((0.010, 0.005, 0.002), 0.04, 0.05)
    halo((1.0, 0.45, 0.12), (0.3, 5, 0.9), (2.6, 2.4), 2.0, (0.4, 0.07, 0.01))
    luz((-2.2, 1.8, 1.4), (0, 0, 0.4), (0.4, 2.4), 110, OURO)
    luz((2.2, 1.2, 1.2), (0, 0, 0.4), (0.3, 2.4), 80, QUENTE)
    luz((-1.2, -2.6, 1.8), (0, 0, 0.4), (0.3, 1.8), 24, BRANCO)
    camera((-0.75, -3.1, 0.62), (0.06, 0, 0.36), 78, 3.2, (0.0, -0.32, 0.36), 0.10)


def macro_metal():
    mundo((0.003, 0.002, 0.001))
    f = frasco("or-memoire")
    f.rotation_euler.z = 0.5; frente(0.5, 15)
    halo((0.55, 0.16, 0.16), (0.4, 5, 2.0), (3.0, 2.6), 0.7, (0.12, 0.01, 0.03))
    luz((-2.2, -0.4, 3.0), (0, 0, 1.75), (0.35, 1.8), 46, OURO)
    luz((2.4, -0.6, 2.4), (0, 0, 1.75), (0.25, 2.2), 60, BRANCO)
    luz((0.4, -2.6, 3.6), (0, 0, 1.75), (1.6, 0.4), 40, BRANCO)
    contraluz(1.0, (1.4, 1.4), 0.9, (1.0, 0.45, 0.16), 2.0)
    camera((0.50, -2.7, 2.15), (0.02, 0, 1.70), 82, 3.0, (0.0, -0.22, 1.72), -0.12)


def macro_rotulo():
    mundo((0.003, 0.001, 0.002))
    f = frasco("pivoine-de-nuit")
    f.rotation_euler.z = -0.35; frente(-0.35, 15)
    espelho((0.010, 0.003, 0.005), 0.05, 0.05)
    halo((0.75, 0.20, 0.22), (0.3, 5, 0.9), (2.8, 2.4), 0.9, (0.2, 0.02, 0.05))
    luz((-2.2, -1.1, 1.9), (0, -0.25, 0.75), (0.25, 1.8), 60, OURO)
    luz((1.9, -2.2, 1.6), (0, -0.25, 0.75), (0.5, 1.4), 20, BRANCO)
    contraluz(0.8, (1.5, 1.5), 0.55, (1.0, 0.25, 0.36), 2.0)
    luz((-0.45, -4.0, 0.95), (0, -0.25, 0.75), (1.0, 0.8), 14, (1.0, 0.84, 0.62))
    camera((-1.05, -2.25, 1.00), (0.02, -0.2, 0.76), 86, 3.4, (0.0, -0.26, 0.74), 0.16)


def macro_liquido():
    mundo((0.050, 0.020, 0.007))
    def z(x, y):
        q = Vector((x * 0.42, y * 0.42, 1.7))
        a = noise.noise(q) * 1.5
        return 0.15 * math.sin(x * 1.1 + a * 1.7) + 0.11 * math.sin(y * 1.6 - a * 1.3 + 1) + 0.010 * math.sin(x * 3.6 + y * 2.6 + a * 4)
    m = mat_principled("ouro-liquido", (0.86, 0.47, 0.15), 0.10, 1.0)
    onda = N.agua(m, 14, 14, (0, 2, 0), z, 700)
    liso = onda.modifiers.new("liso", "SMOOTH")
    liso.factor, liso.iterations = 0.5, 40
    halo((1.0, 0.45, 0.14), (0, 8, 3.0), (9, 4), 1.1, (0.30, 0.04, 0.03), 1.2)
    luz((3.6, 5.0, 3.2), (0, 0.6, 0), (0.35, 3.0), 9, BRANCO)
    camera((0.2, -3.6, 2.0), (0, 0.6, 0), 52, 7.0, (0, 0.2, 0.1), 0.14)


def macro_seda():
    mundo((0.003, 0.001, 0.002))
    N.seda(N.mat_seda((0.095, 0.004, 0.022), 0.36), 12, 10, (0, 1.4, 0), (0, 0, 0.42), 0.36, 1.9, 3.1, n=640)
    luz((-3.6, 2.2, 1.5), (0, 0.4, 0), (0.5, 3.4), 170, (1.0, 0.66, 0.46))
    luz((3.0, 3.4, 1.6), (0, 0.4, 0), (0.4, 3.0), 90, ROSA)
    luz((0.0, -2.8, 3.6), (0, 0.4, 0), (1.6, 0.8), 14, BRANCO)
    camera((0.0, -4.0, 3.6), (0, 0.6, 0), 50, 11.0, (0, 0.3, 0.2), -0.12)


# =============== PRODUTOS (4:5) ===============
def cam_produto(altura, dist=7.0, z=None, x=0):
    a = altura / 2
    camera((x, -dist, (z or a) + 0.35), (x, 0, a), 62, 2.6, (0, -0.25, a))


def p_minuit():
    mundo((0.002, 0.003, 0.006))
    f = frasco("minuit-dacier"); f.rotation_euler.z = -0.30; frente(-0.30, 24)
    N.laje(N.mat_pedra((0.014, 0.016, 0.020), 0.4, 0.8, None, 3), 2.4, 1.7, 0.3, (0, 0.3, 0), 0.05, 9)
    N.gotas(mat_vidro("orvalho", 1.33), 420, (-1.7, 1.7, -1.1, 0.9), 0.002, 0.006, 0.05, 6, (0, 0, 0.58))
    halo((0.08, 0.17, 0.50), (0, 6, 1.6), (5.6, 6.3), 0.8, (0.01, 0.03, 0.13), 4.2)
    luz((-2.4, 1.5, 2.6), (0, 0, 1.1), (0.5, 3.2), 120, AZUL)
    luz((2.5, 1.2, 2.2), (0, 0, 1.1), (0.3, 3.2), 90, (0.6, 0.75, 1.0))
    luz((-1.6, -3.1, 2.6), (0, 0, 1.1), (0.4, 2.4), 40, BRANCO)
    cam_produto(2.05, 7.3)


def p_cedre():
    mundo((0.004, 0.003, 0.002))
    f = frasco("cedre-muet"); f.rotation_euler.z = 0.32; frente(0.32, 24)
    N.tronco(1.35, 1.2, (0, 0.1, 0), (0, 0, 0.6), 31)
    N.tronco(0.8, 3, (-1.9, 1.7, 0.7), (1.45, 0, 0.2), 33)
    N.tronco(0.9, 3, (1.95, 2.1, 0.3), (1.45, 0, -0.2), 35)
    halo((0.50, 0.22, 0.07), (0, 7, 1.6), (6.0, 6.3), 0.6, (0.12, 0.03, 0.01), 4.2)
    luz((-2.6, 0.9, 2.4), (0, 0, 0.9), (0.5, 3.0), 120, (1.0, 0.60, 0.30))
    luz((2.4, 1.2, 2.0), (0, 0, 1.0), (0.3, 3.0), 80, OURO)
    luz((1.6, -3.0, 2.7), (0, 0, 0.9), (0.45, 2.4), 48, BRANCO)
    contraluz(0.9, (1.5, 1.5), 1.25, (1.0, 0.6, 0.3), 1.8)
    N.poeira((1, 0.65, 0.35), 60, ((-2, 2), (-1.5, 2), (0, 2.8)), 0.002, 0.007, 6, 3)
    cam_produto(2.05, 7.3)


def p_pivoine():
    mundo((0.004, 0.002, 0.003))
    f = frasco("pivoine-de-nuit"); f.rotation_euler.z = 0.24; frente(0.24, 24)
    espelho((0.010, 0.002, 0.005), 0.05, 0.05)
    pet = N.mat_petala("vinho", (0.36, 0.012, 0.060), (0.80, 0.10, 0.22), 0.45)
    ant = mat_principled("antera", (0.85, 0.45, 0.08), 0.6)
    for (x, y, z, r, rx, ry, s) in [(-1.35, 0.9, 0.42, 0.9, 0.6, 0.4, 41), (1.45, 1.2, 1.25, 1.0, 0.8, -0.5, 42), (1.25, -0.15, 0.18, 0.55, 0.5, -0.3, 43), (-1.7, 1.9, 1.9, 1.0, 0.9, 0.5, 44)]:
        o = N.peonia(pet, r, 54, s, 1.0, ant); o.location = (x, y, z); o.rotation_euler = (rx, ry, s)
    halo((0.70, 0.13, 0.20), (0, 6, 1.4), (5.2, 6.0), 0.8, (0.18, 0.01, 0.05), 4.2)
    luz((-2.4, 1.6, 2.6), (0, 0, 0.8), (0.7, 2.8), 130, ROSA)
    luz((2.2, -2.0, 3.0), (0, 0, 0.7), (1.2, 1.6), 60, (1.0, 0.78, 0.66))
    contraluz(0.8, (1.5, 1.5), 0.72, (1.0, 0.5, 0.4), 1.7)
    luz((-1.5, -2.8, 1.4), (0, 0, 0.8), (0.2, 2.0), 20, BRANCO)
    cam_produto(1.95, 7.2)


def p_rosee():
    mundo((0.02, 0.012, 0.011))
    f = frasco("rosee-daube"); f.rotation_euler.z = -0.22; frente(-0.22, 24); f.location.z += 0.01
    N.seda(N.mat_seda((0.62, 0.26, 0.22), 0.36), 9, 9, (0, 0.0, 0), (0, 0, 0), 0.30, 1.35, 5.7, (0, 0.0, 0.66), 420)
    N.rodela(0.52, (1.18, 0.35, 0.62), (1.32, -0.12, -0.25), 9)
    N.rodela(0.36, (-1.08, -0.35, 0.16), (0.22, 0.12, 0.3), 11)
    halo((0.95, 0.48, 0.38), (0, 6, 1.6), (7.4, 7.4), 0.75, (0.35, 0.10, 0.09), 4.2)
    luz((-2.4, 1.5, 2.8), (0, 0, 0.8), (1.0, 2.8), 130, (1.0, 0.66, 0.56))
    luz((2.4, -1.8, 3.0), (0, 0, 0.6), (1.2, 1.8), 75, (1.0, 0.84, 0.74))
    contraluz(0.9, (1.5, 1.5), 1.11, (1.0, 0.72, 0.60), 2.0)
    cam_produto(1.95, 7.2)


def p_violette():
    mundo((0.003, 0.001, 0.005))
    f = frasco("violette-obscure"); f.rotation_euler.z = -0.42; frente(-0.42, 24)
    espelho((0.007, 0.003, 0.012), 0.05, 0.06)
    pet = N.mat_petala("violeta", (0.10, 0.012, 0.30), (0.42, 0.14, 0.80), 0.5)
    rnd = random.Random(3)
    for i in range(30):
        a = rnd.uniform(0, 6.28); d = rnd.uniform(0.95, 2.3)
        N.petala_solta(pet, rnd.uniform(0.24, 0.46), (math.cos(a) * d, math.sin(a) * d * 0.8, rnd.uniform(0.02, 0.07)), (rnd.uniform(-.3, .3), rnd.uniform(-.4, .1), rnd.uniform(0, 6)), i)
    for i in range(9):
        N.petala_solta(pet, rnd.uniform(0.22, 0.38), (rnd.uniform(-1.6, 1.6), rnd.uniform(0.5, 1.8), rnd.uniform(0.7, 2.5)), [rnd.uniform(0, 6) for _ in range(3)], 90 + i)
    halo((0.32, 0.09, 0.80), (0, 6, 1.4), (5.2, 6.0), 0.95, (0.06, 0.01, 0.24), 4.2)
    luz((-2.3, 1.7, 2.6), (0, 0, 0.9), (0.6, 2.8), 140, VIOLETA)
    luz((2.4, 1.1, 2.2), (0, 0, 0.9), (0.4, 2.8), 110, (0.85, 0.35, 0.95))
    luz((1.5, -3.0, 2.6), (0, 0, 0.8), (0.5, 2.2), 48, (1.0, 0.88, 0.94))
    contraluz(0.8, (1.5, 1.5), 0.83, (0.7, 0.35, 1.0), 1.7)
    cam_produto(1.98, 7.4)


def p_encens():
    mundo((0.003, 0.002, 0.004))
    f = frasco("encens-du-soir"); f.rotation_euler.z = 0.40; frente(0.40, 24)
    ped = N.mat_pedra((0.018, 0.012, 0.022), 0.45, 0.3, (0.72, 0.42, 0.16), 2.8)
    N.laje(ped, 1.4, 1.1, 0.26, (0, 0.1, 0), 0.2, 12)
    p = espelho((0.006, 0.003, 0.010), 0.05, 0.10); p.location.z = -0.26
    N.anis(0.32, (0.98, -0.45, 0.07), (0.05, 0.1, 0.3), 8)
    N.anis(0.24, (-0.95, -0.42, 0.055), (0.1, -0.05, 0.9), 9)
    N.pedra(ped, 0.7, (-1.75, 1.3, 0.1), 51, (1, 1, 1.3), 0.5, 6, True)
    N.pedra(ped, 0.8, (1.9, 1.7, 0.15), 52, (1, 1, 1.6), 0.5, 6, True)
    halo((0.42, 0.12, 0.48), (0, 6, 1.5), (5.2, 6.0), 0.65, (0.07, 0.01, 0.12), 4.2)
    for s, x in ((4.4, -0.5), (6.1, 0.7), (8.8, 0.2)):
        N.fumaca((0.78, 0.55, 0.95), (x, 1.3 + x * 0.3, 1.8), (1.5, 2.0), forca=0.42, sem=s, escala=1.7, estica=(1, 0.38, 1))
    luz((-2.4, 1.4, 2.6), (0, 0, 0.9), (0.5, 2.8), 120, (0.62, 0.30, 1.0))
    luz((2.4, 1.0, 2.2), (0, 0, 0.9), (0.4, 2.8), 110, QUENTE)
    luz((-1.6, -3.0, 2.6), (0, 0, 0.8), (0.45, 2.2), 48, BRANCO)
    contraluz(0.8, (1.5, 1.5), 1.0, (0.95, 0.45, 0.75), 1.7)
    cam_produto(2.28, 7.7)


def p_or():
    mundo((0.004, 0.002, 0.001))
    f = frasco("or-memoire"); f.rotation_euler.z = 0.30; frente(0.30, 24)
    espelho((0.012, 0.006, 0.002), 0.05, 0.05)
    halo((1.0, 0.50, 0.14), (0, 5, 1.1), (4.0, 4.5), 1.9, (0.40, 0.08, 0.01), 4.2)
    N.seda(N.mat_seda((0.34, 0.13, 0.03), 0.30), 7, 3.6, (0, 2.6, -0.05), (0.25, 0, 0.1), 0.34, 1.9, 2.2, n=320)
    luz((-2.3, 1.5, 2.6), (0, 0, 0.9), (0.5, 2.8), 110, OURO)
    luz((2.4, 1.2, 2.2), (0, 0, 0.9), (0.35, 2.8), 90, QUENTE)
    luz((1.6, -3.0, 2.6), (0, 0, 0.9), (0.45, 2.2), 46, BRANCO)
    contraluz(0.9, (1.5, 1.5), 1.28, (1.0, 0.70, 0.36), 1.9)
    N.poeira((1, 0.66, 0.28), 120, ((-2, 2), (-1.5, 2.4), (0, 2.7)), 0.002, 0.008, 11, 13)
    cam_produto(1.98, 7.3)


def p_ambre():
    mundo((0.004, 0.002, 0.001))
    f = frasco("ambre-ardent"); f.rotation_euler.z = -0.34; frente(-0.34, 24)
    N.laje(N.mat_pedra((0.050, 0.020, 0.010), 0.5, 0.2, (0.80, 0.42, 0.12), 2.2), 2.6, 1.8, 0.3, (0, 0.3, 0), 0.0, 14)
    N.ambar(0.44, (-1.12, 0.42, 0.30), 61, bolhas=18)
    N.ambar(0.30, (1.12, 0.05, 0.20), 62, bolhas=14)
    N.ambar(0.15, (0.82, -0.72, 0.10), 63, bolhas=8)
    N.ambar(0.70, (1.7, 1.7, 0.46), 64, bolhas=18)
    halo((1.0, 0.28, 0.05), (0, 5, 1.2), (4.5, 4.9), 1.5, (0.36, 0.04, 0.01), 4.2)
    N.fumaca((1.0, 0.42, 0.14), (0.3, 2.4, 1.7), (2.8, 1.9), forca=0.55, sem=12.2, escala=1.6)
    luz((-2.3, 1.5, 2.6), (0, 0, 0.9), (0.6, 2.8), 130, QUENTE)
    luz((2.4, 1.0, 2.2), (0, 0, 0.9), (0.35, 2.8), 110, (1.0, 0.36, 0.12))
    luz((-1.5, -3.0, 2.6), (0, 0, 0.9), (0.45, 2.2), 50, BRANCO)
    contraluz(0.9, (1.5, 1.5), 1.94, (1.0, 0.55, 0.22), 1.7)
    cam_produto(1.98, 7.3)


def linha():
    """Retrato de família: os quatro moldes sobre plintos, em luz de dia rosada."""
    mundo((0.30, 0.17, 0.17), 1.0)
    pl = mat_principled("plinto", (0.80, 0.40, 0.42), 0.55)
    chao = mat_principled("chao", (0.78, 0.38, 0.41), 0.35, 0, Coat_Weight=0.4, Coat_Roughness=0.25)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=20)
    objeto("chao", bm, chao)
    halo((1.0, 0.62, 0.58), (0, 7, 1.6), (12, 9), 1.05, (0.80, 0.34, 0.38), 1.3, tam=22)
    for id, x, y, h, g in [("minuit-dacier", -2.55, 0.35, 0.30, 0.38), ("pivoine-de-nuit", -0.92, -0.25, 0.0, 0.26), ("or-memoire", 0.86, 0.15, 0.45, -0.30), ("violette-obscure", 2.55, -0.15, 0.12, -0.40)]:
        f = frasco(id)
        f.rotation_euler.z = g
        f.location.x, f.location.y = x, y
        f.location.z += h
        if h:
            F.cilindro("plinto", 0.92, h, 0, pl, 128, bis=0.02).location = (x, y, 0)
    # um cartão só: as bordas apagadas de um não podem ficar atrás do vizinho
    contraluz(1.2, (14, 9), 0.95, (1.0, 0.86, 0.76), 1.7, 0, 8)
    pet = N.mat_petala("rosa", (0.62, 0.10, 0.17), (0.98, 0.55, 0.56), 0.5)
    for i, (x, y) in enumerate([(-1.75, -1.2), (0.05, -1.35), (1.9, -1.25), (-3.3, -0.9), (3.5, -0.9)]):
        N.petala_solta(pet, 0.34 + 0.05 * (i % 3), (x, y, 0.03), (0.1, -0.15, i * 1.7), 80 + i)
    luz((-4.5, 1.0, 4.2), (0, 0, 0.8), (1.6, 3.6), 330, (1.0, 0.82, 0.74))
    luz((4.6, 0.6, 3.4), (0, 0, 0.9), (0.6, 3.6), 220, (1.0, 0.90, 0.82))
    luz((0.5, -5.5, 4.4), (0, 0, 0.8), (4.0, 1.4), 210, BRANCO)
    camera((0, -11.2, 1.75), (0, 0, 1.12), 58, 4.0, (0, -0.1, 1.0))


# =============== RECORTES (fundo transparente) ===============
def estudio_claro(z, forca=1.0):
    """Mesa de luz: o vidro refrata um fundo claro que a câmera não vê."""
    mundo((0.60, 0.53, 0.48), 0.55 * forca)
    luz((-2.8, -0.6, z + 1.0), (0, 0, z), (0.7, 3.2), 70 * forca, BRANCO)
    luz((2.9, 0.4, z + 0.8), (0, 0, z), (0.35, 3.2), 60 * forca, BRANCO)
    luz((0.8, -4.0, z + 2.4), (0, 0, z), (2.2, 1.0), 45 * forca, BRANCO)
    contraluz(z, (2.2, 2.4), 1.5 * forca, (1.0, 0.93, 0.86), 1.6)


GIROS = {"minuit-dacier": -0.42, "cedre-muet": 0.42, "pivoine-de-nuit": 0.30, "rosee-daube": -0.30, "violette-obscure": -0.42, "encens-du-soir": 0.42, "or-memoire": 0.38, "ambre-ardent": -0.38}


def recorte(id):
    def fn():
        estudio_claro(1.0)
        f = frasco(id)
        f.rotation_euler.z = GIROS[id]
        coluna = F.SPEC["acabamentos"][id]["molde"] == "coluna"
        alt = 2.24 if coluna else 2.36 if id == "encens-du-soir" else 2.06
        camera((0, -9.5, alt / 2 + 0.45), (0, 0, alt / 2), 124, 16, (0, -0.25, alt / 2))
    return fn


def aberto():
    """Or Mémoire sem a tampa, com o atomizador à mostra: solta a névoa da abertura."""
    estudio_claro(1.2, 0.8)
    f = frasco("or-memoire")
    for o in list(f.children):
        if o.name.startswith(("tampa", "filete", "aro")):
            bpy.data.objects.remove(o)
    ouro = mat_metal("ouro")
    h = 0.74
    for args in [("gola", 0.19, 0.055, h), ("anel", 0.155, 0.05, h + 0.055), ("haste", 0.07, 0.05, h + 0.10), ("botao", 0.115, 0.20, h + 0.145)]:
        o = F.cilindro(args[0], args[1], args[2], args[3], ouro, bis=0.012)
        o.parent = f
    camera((0, -9.5, 1.75), (0, 0, 1.25), 100, 16, (0, -0.25, 1.3))


def flor():
    mundo((0.35, 0.22, 0.22), 0.8)
    pet = N.mat_petala("rosa", (0.62, 0.10, 0.17), (0.98, 0.55, 0.56), 0.5)
    o = N.peonia(pet, 1.0, 66, 3, 1.0, mat_principled("antera", (0.95, 0.55, 0.10), 0.6))
    o.rotation_euler = (0.75, 0.25, 0.3)
    luz((2.4, 0.8, 2.6), (0, 0, 0.3), (1.2, 2.0), 150, (1.0, 0.80, 0.66))
    luz((-2.4, -1.0, 1.6), (0, 0, 0.3), (0.8, 2.0), 60, ROSA)
    luz((0.3, -3.4, 2.6), (0, 0, 0.2), (1.6, 1.6), 40, BRANCO)
    camera((0, -7.0, 1.2), (0, 0, 0.28), 78, 16, (0, -0.7, 0.4))


def petala_solta():
    mundo((0.35, 0.22, 0.22), 0.8)
    N.petala_solta(N.mat_petala("rosa", (0.62, 0.10, 0.17), (0.98, 0.55, 0.56), 0.5), 1.3, (-0.6, 0, -0.1), (0.9, -0.2, 0.3), 5)
    luz((2.4, 0.8, 2.6), (0, 0, 0.1), (1.2, 2.0), 110, (1.0, 0.80, 0.66))
    luz((0.3, -3.4, 2.6), (0, 0, 0), (1.6, 1.6), 40, BRANCO)
    camera((0, -7.0, 1.2), (0, 0, 0.1), 110, 16)


def gota():
    estudio_claro(0.6, 0.9)
    m = mat_vidro("gota", 1.42, (0.5, 2.0, 6.5))
    def fn(u, v):
        t, a = u * math.pi, v * 2 * math.pi
        r = 0.42 * math.sin(t) * (math.sin(t / 2) ** 1.35)
        return (r * math.cos(a), r * math.sin(a), 0.62 + 0.60 * math.cos(t))
    N.malha_grade(fn, 90, 96, "gota", m)
    camera((0, -7.0, 1.0), (0, 0, 0.62), 130, 16)


def jardim():
    """Fundo do hero: peônias gigantes fora de foco, com vão escuro à esquerda para o título."""
    mundo((0.060, 0.010, 0.022))
    vinho = N.mat_petala("vinho", (0.34, 0.012, 0.055), (0.78, 0.12, 0.22), 0.45)
    rosa = N.mat_petala("rosa", (0.60, 0.12, 0.17), (0.98, 0.56, 0.54), 0.5)
    ant = mat_principled("antera", (0.95, 0.52, 0.10), 0.6)
    for (x, y, z, r, rx, ry, m, s) in [
        (1.9, 0.6, -0.9, 2.3, 0.75, -0.10, rosa, 71), (4.6, 1.8, 1.2, 2.1, 0.9, -0.55, vinho, 72),
        (-1.0, 2.6, -1.5, 1.9, 0.7, 0.30, vinho, 73), (1.0, 3.8, 2.0, 1.7, 1.0, 0.2, vinho, 74),
        (-4.3, 3.2, -1.6, 2.0, 0.8, 0.5, vinho, 75), (-3.8, 4.8, 2.6, 1.6, 1.0, 0.4, vinho, 76), (4.4, -0.8, -2.2, 1.5, 0.6, -0.4, rosa, 77)]:
        o = N.peonia(m, r, 60, s, 1.0, ant)
        o.location, o.rotation_euler = (x, y, z), (rx, ry, s)
    halo((0.95, 0.42, 0.32), (3.0, 9, 2.4), (13, 9.5), 0.95, (0.20, 0.012, 0.045), 2.0, tam=30)
    luz((4.2, 1.8, 4.4), (1.6, 0.6, 0), (2.2, 2.6), 620, (1.0, 0.66, 0.46))
    luz((-4.0, -1.5, 2.6), (0, 1, 0), (1.0, 3.0), 170, ROSA)
    luz((1.6, -4.5, 3.6), (1.6, 0, -0.4), (2.0, 1.4), 95, BRANCO)
    N.poeira((1, 0.75, 0.6), 90, ((-4, 4.5), (-2.5, 3), (-1.8, 2.8)), 0.004, 0.014, 6, 23)
    camera((0, -8.0, 1.2), (0.2, 0, 0.1), 46, 2.0, (1.8, -0.9, -0.1), v=((1.7, -8.6, 1.2), (1.7, 0, 0.3), 46))


H, V, P, Q = (1920, 1200), (900, 1350), (960, 1200), (1080, 1080)
CENAS = {
    "homme": (homme, {"h": H, "v": V}), "femme": (femme, {"h": H, "v": V}),
    "essence": (essence, {"h": H, "v": V}), "intense": (intense, {"h": H, "v": V}),
    "floral": (floral, {"h": (1440, 1080)}), "amadeirado": (amadeirado, {"h": (1440, 1080)}), "citrico": (citrico, {"h": (1440, 1080)}),
    "fresco": (fresco, {"h": (1440, 1080)}), "oriental": (oriental, {"h": (1440, 1080)}), "ambar": (ambar, {"h": (1440, 1080)}),
    "macro-vidro": (macro_vidro, {"h": Q}), "macro-metal": (macro_metal, {"h": Q}), "macro-rotulo": (macro_rotulo, {"h": Q}),
    "macro-liquido": (macro_liquido, {"h": H}), "macro-seda": (macro_seda, {"h": H}),
    "minuit-dacier": (p_minuit, {"h": P}), "cedre-muet": (p_cedre, {"h": P}), "pivoine-de-nuit": (p_pivoine, {"h": P}), "rosee-daube": (p_rosee, {"h": P}),
    "violette-obscure": (p_violette, {"h": P}), "encens-du-soir": (p_encens, {"h": P}), "or-memoire": (p_or, {"h": P}), "ambre-ardent": (p_ambre, {"h": P}),
    "linha": (linha, {"h": (1600, 940)}),
    "jardim": (jardim, {"h": H, "v": V}),
    "r-aberto": (aberto, {"h": (900, 900)}), "r-flor": (flor, {"h": (760, 700)}), "r-petala": (petala_solta, {"h": (420, 420)}), "r-gota": (gota, {"h": (360, 420)}),
    **{"r-" + i: (recorte(i), {"h": (640, 860)}) for i in GIROS},
}


def render(nome, rapido=False, so=None):
    fn, saidas = CENAS[nome]
    F.limpar()
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    c = s.cycles
    c.device = "CPU"
    c.samples = 40 if rapido else 112
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.05 if rapido else 0.035
    c.max_bounces, c.transmission_bounces, c.glossy_bounces, c.transparent_max_bounces = 18, 16, 8, 24
    c.diffuse_bounces, c.volume_bounces = 3, 0
    c.caustics_reflective = False
    c.caustics_refractive = True
    c.blur_glossy = 0.6
    c.sample_clamp_indirect = 6
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.view_settings.exposure = 0.35
    s.render.image_settings.file_format = "PNG"
    if nome.startswith("r-"):
        s.render.film_transparent = True
        s.render.image_settings.color_mode = "RGBA"
        if not rapido:
            c.samples = 72
    fn()
    for k, (w, h) in saidas.items():
        if so and k != so:
            continue
        CAM[k]()
        s.render.resolution_x, s.render.resolution_y = w, h
        s.render.resolution_percentage = 33 if rapido else 100
        nomearq = nome + ("" if k == "h" else "-v")
        if not rapido and os.path.exists(os.path.join(SAIDA, nomearq + ".png")) and "--refazer" not in sys.argv:
            continue
        s.render.filepath = os.path.join(SAIDA, ("rapido/" if rapido else "") + nomearq + ".png")
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"## {nomearq} {time.time() - t:.0f}s", flush=True)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    so = "h" if "--h" in sys.argv else "v" if "--v" in sys.argv else None
    for n in (CENAS if "todas" in args else args):
        render(n, "--rapido" in sys.argv, so)

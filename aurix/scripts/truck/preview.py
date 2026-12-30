"""prévia em Cycles: python preview.py <saida> [vistas]"""
import bpy, sys, os, math, re, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector
import lib, model, materials
bpy.ops.wm.read_factory_settings(use_empty=True)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/data/logo.ts')).read()
os.environ['GLYPH_X'] = json.dumps([([[85, 0], [116, 0], [76.5, 46.5], [61, 28.2]], 0), ([[0, 100], [31, 100], [55, 71.8], [39.5, 53.5]], 0), ([[0, 0], [31, 0], [116, 100], [85, 100]], 1)])
t = time.time(); G = model.build(materials.all_mats()); print('build', round(time.time() - t, 1))
S = bpy.context.scene
def dup(objs, loc, rotz=0):
    for o in objs:
        n = o.copy(); S.collection.objects.link(n); n.location = loc; n.rotation_euler = (0, 0, rotz)
W = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wheels.json')))
for name, x, y, rz in W: dup(G[name], (x, y, .505), rz)
for g in ('wheel_front', 'wheel_drive', 'wheel_trailer'):
    for o in G[g]: o.hide_render = True
from collections import Counter
cc = Counter()
for v in G.values():
    for o in v: cc[o.name.split('.')[0].split('_m')[0]] += sum(len(q.vertices) - 2 for q in o.data.polygons)
print(cc.most_common(22))
for k, v in G.items(): print(k, len(v), sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in v))
bpy.ops.mesh.primitive_plane_add(size=400); fl = bpy.context.object; fm = bpy.data.materials.new('fl'); fm.use_nodes = True; fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.62, .63, .63, 1); fm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .7; fl.data.materials.append(fm)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.86, .89, .92, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .85
def area(loc, tgt, sz, e):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = sz; l.shape = 'RECTANGLE'; l.size_y = sz * .4; o = bpy.data.objects.new('a', l); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((4, -9, 9), (-4, 0, 1.5), 9, 1600); area((9, 4, 6), (0, 0, 2), 5, 500)
S.render.engine = 'CYCLES'; S.cycles.samples = int(os.environ.get('SPP', 14)); S.render.resolution_percentage = int(os.environ.get('PCT', 70)); S.cycles.use_denoising = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam
VIEWS = {'side': ((-7.6, -40, 1.6), (-7.6, 0, 1.9), 92, 1600, 520), 'q': ((7.5, -7.2, 2.0), (-2.2, 0, 1.75), 45, 1500, 1000), 'cab': ((-.9, -11, 1.9), (-1.6, 0, 2.05), 85, 1400, 1100), 'front': ((9, -1.2, 1.7), (0, 0, 2.0), 62, 1200, 1200), 'rear': ((-22, -7, 2.4), (-13, 0, 1.8), 50, 1500, 1000), 'low': ((-4.2, -5.6, 1.0), (-4.4, 0, 1.0), 40, 1500, 800), 'tl': ((-11.5, -6.5, 1.1), (-11, 0, 1.0), 40, 1500, 800), 'top': ((-6, -10, 14), (-6, 0, 1), 40, 1500, 900), 'nose': ((3.6, -3.0, 1.35), (-.4, -.35, 1.2), 50, 1500, 1100)}
out = sys.argv[1]
for v in sys.argv[2:]:
    p, q, f, x, y = VIEWS[v]; cam.location = p; cam.rotation_euler = (Vector(q) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = f; S.render.resolution_x, S.render.resolution_y = x, y
    S.render.filepath = f'{out}_{v}.png'; t = time.time(); bpy.ops.render.render(write_still=True); print(v, round(time.time() - t, 1))

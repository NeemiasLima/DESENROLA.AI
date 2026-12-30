"""gera o GLB bruto do caminhão: une peças, abre UV e assa cor, oclusão, rugosidade e metal em um atlas por conjunto
uso: python bake.py <pasta> <conjunto>   (conjuntos: tractor trailer container wheels shadow)"""
import bpy, sys, os, math, json, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, model, materials
from mathutils import Matrix
out, what = sys.argv[1], sys.argv[2]; here = os.path.dirname(os.path.abspath(__file__)); T0 = time.time()
def log(*a): print(round(time.time() - T0), *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
os.environ['GLYPH_X'] = json.dumps([([[85, 0], [116, 0], [76.5, 46.5], [61, 28.2]], 0), ([[0, 100], [31, 100], [55, 71.8], [39.5, 53.5]], 0), ([[0, 0], [31, 0], [116, 100], [85, 100]], 1)])
MT = materials.all_mats(); G = model.build(MT); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.use_denoising = False
S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get("TH", 3))
WH = json.load(open(here + '/wheels.json'))
def join(objs, name):
    # fixa as normais como personalizadas antes de unir
    for o in objs:
        me = o.data
        if not me.has_custom_normals: n = [tuple(k.vector) for k in me.corner_normals]; me.normals_split_custom_set(n)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = name; o.data.name = name; return o
def split(objs, names): return [o for o in objs if o.data.materials[0].name in names], [o for o in objs if o.data.materials[0].name not in names]
J = {}
for g in ('tractor', 'trailer', 'container', 'wheel_front', 'wheel_drive', 'wheel_trailer'):
    gl, rest = split(G[g], ('glass',)); lt, rest = split(rest, ('light',))
    J[g] = join(rest, g)
    if gl: J[g + '_glass'] = join(gl, g + '_glass')
    if lt: J[g + '_light'] = join(lt, g + '_light')
inst = []
for name, x, y, rz in WH:
    n = J[name].copy(); S.collection.objects.link(n); n.location = (x, y, .505); n.rotation_euler = (0, 0, rz); inst.append(n)
bpy.ops.mesh.primitive_plane_add(size=120); floor = bpy.context.object
w = bpy.data.worlds.new('w'); S.world = w; S.world.light_settings.distance = 6 if what == 'shadow' else 1.6
log('montado')
def show(*names):
    for o in list(S.objects): o.hide_render = True
    for o in names: o.hide_render = False
everything = [J['tractor'], J['trailer'], J['container'], *inst, floor]
def bake(o, kind, size, spp, margin=8):
    im = bpy.data.images.new(kind + o.name, size, size, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
    for m in o.data.materials:
        nt = m.node_tree; n = nt.nodes.new('ShaderNodeTexImage'); n.image = im; n.name = 'BK'; nt.nodes.active = n
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; S.cycles.samples = spp
    if kind == 'ao':
        # material neutro durante a oclusão: não avalia as redes de sujeira a cada raio
        cut = []
        for m in bpy.data.materials:
            if not m.use_nodes: continue
            nt = m.node_tree; on = next((k for k in nt.nodes if k.type == 'OUTPUT_MATERIAL'), None)
            if on and on.inputs[0].is_linked: cut.append((nt, on.inputs[0].links[0].from_socket, on)); nt.links.remove(on.inputs[0].links[0])
        bpy.ops.object.bake(type='AO', margin=margin)
        for nt, a_, on in cut: nt.links.new(a_, on.inputs[0])
    else:
        keep = []
        for m in {k for k in o.data.materials}:
            nt = m.node_tree; b = nt.nodes['Principled BSDF']; outn = next(k for k in nt.nodes if k.type == 'OUTPUT_MATERIAL'); src = b.inputs[{'color': 'Base Color', 'rough': 'Roughness', 'metal': 'Metallic'}[kind]]
            e = nt.nodes.new('ShaderNodeEmission'); 
            if src.is_linked: nt.links.new(src.links[0].from_socket, e.inputs[0])
            nt.links.new(e.outputs[0], outn.inputs[0]); keep.append((nt, e, b, outn))
        bpy.ops.object.bake(type='EMIT', margin=margin)
        for nt, e, b, outn in keep: nt.links.new(b.outputs[0], outn.inputs[0]); nt.nodes.remove(e)
    a = np.array(im.pixels[:], np.float32).reshape(size, size, 4)[..., :3]
    for m in o.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes['BK'])
    log(o.name, kind); return np.flipud(a)
from PIL import Image
def save(a, p, srgb=False):
    a = np.clip(a, 0, 1)
    if srgb: a = np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055)
    Image.fromarray((a * 255 + .5).astype(np.uint8)).save(p)
def unwrap(o, ang=66, island=.0025):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    # painéis já trazem o próprio desenvolvimento 2D (ilhas inteiras); o restante é projetado
    me = o.data; a = me.attributes.get('pan'); flag = np.zeros(len(me.polygons), np.int32)
    if a: a.data.foreach_get('value', flag)
    me.polygons.foreach_set('select', flag == 0)
    bpy.context.tool_settings.mesh_select_mode = (False, False, True); bpy.ops.object.mode_set(mode='EDIT')
    if (flag == 0).any(): bpy.ops.uv.smart_project(angle_limit=math.radians(ang), island_margin=island, area_weight=0, scale_to_bounds=False)
    bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=island * .6, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT'); log('uv', o.name, len(me.polygons), int(flag.sum()))
def full(o, size, spp_ao, vis):
    unwrap(o); show(*vis); ao = bake(o, 'ao', size, spp_ao); show(o); c = bake(o, 'color', size, 12); r = bake(o, 'rough', size, 6); m = bake(o, 'metal', size, 4)
    save(c, f'{out}/{o.name}_c.png', True); save(np.stack([ao[..., 0], r[..., 0], m[..., 0]], -1), f'{out}/{o.name}_orm.png')
def export(objs, name):
    for o in list(S.objects): o.hide_render = False; o.select_set(o in objs)
    for o in objs:
        k = o.name.split('_')[-1]; nm = bpy.data.materials.new('m_' + o.name) ; o.data.materials.clear(); o.data.materials.append(nm)
        for p in o.data.polygons: p.material_index = 0
    bpy.ops.export_scene.gltf(filepath=f'{out}/{name}.glb', use_selection=True, export_format='GLB', export_normals=True, export_texcoords=True, export_materials='EXPORT', export_yup=True, export_apply=False); log('export', name)
if what == 'tractor': full(J['tractor'], 2048, 40, everything); export([J['tractor'], J['tractor_glass'], J['tractor_light']], 'tractor')
if what == 'trailer': full(J['trailer'], 1024, 64, everything); export([k for n, k in J.items() if n in ('trailer', 'trailer_light')], 'trailer')
if what == 'container': full(J['container'], 1024, 64, [J['container']]); export([J['container']], 'container')
if what == 'wheels':
    for n, x, y, rz in WH[::2][:3]:
        o = J[n]; full(o, 1024 if n != 'wheel_front' else 1024, 64, [o])
    export([J['wheel_front'], J['wheel_drive'], J['wheel_trailer']], 'wheels')
if what == 'shadow':
    bpy.data.objects.remove(floor); bpy.ops.mesh.primitive_plane_add(size=1); f = bpy.context.object; f.name = 'fl'; f.scale = (22, 8, 1); f.location = (-7.6, 0, 0); f.data.materials.append(bpy.data.materials.new('fl')); f.data.materials[0].use_nodes = True
    show(*everything[:-1], f); a = bake(f, 'ao', 512, 512, 0); save(a, f'{out}/shadow_loaded.png')
    show(J['tractor'], J['trailer'], *inst, f); a = bake(f, 'ao', 512, 512, 0); save(a, f'{out}/shadow_empty.png')
log('fim')

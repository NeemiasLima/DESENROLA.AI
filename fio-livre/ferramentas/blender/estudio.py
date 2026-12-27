"""Cena, luz de estúdio e câmera compartilhadas pelos renders."""
import bpy, math
from mathutils import Vector

def novo(w, h, amostras=64, transparente=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = amostras; c.use_adaptive_sampling = True; c.adaptive_threshold = .04
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 7; c.caustics_reflective = c.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = w, h; s.render.film_transparent = transparente
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if transparente else 'RGB'
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; mundo('#ffffff', .45)
    return s

def mundo(cor, forca):
    from pote import hexlin
    bg = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = hexlin(cor); bg.inputs[1].default_value = forca

def area(pos, alvo, tam, energia, cor=(1, 1, 1), tam_y=None):
    l = bpy.data.lights.new('area', 'AREA'); l.energy = energia; l.size = tam; l.color = cor
    if tam_y: l.shape = 'RECTANGLE'; l.size_y = tam_y
    o = bpy.data.objects.new('area', l); o.location = pos
    o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o); return o

def estudio(k=1, alvo=(0, 0, 1.4)):
    x, y, z = alvo
    area((x-5.5, y-5, z+3.2), alvo, 1.6, 620*k, tam_y=6)      # faixa principal (brilho vertical)
    area((x+6, y-3.5, z+2), alvo, 1.1, 330*k, tam_y=6)        # recorte direito
    area((x, y-2, z+7), alvo, 5, 330*k)                       # topo
    area((x+1, y+6, z+4), alvo, 4, 380*k)                     # contraluz

def camera(pos, alvo, lente=60, desf=None):
    c = bpy.data.cameras.new('cam'); c.lens = lente; o = bpy.data.objects.new('cam', c); o.location = pos
    o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    if desf: c.dof.use_dof = True; c.dof.focus_distance = (Vector(alvo) - Vector(pos)).length; c.dof.aperture_fstop = desf
    bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; return o

def render(caminho):
    bpy.context.scene.render.filepath = caminho; bpy.ops.render.render(write_still=True)

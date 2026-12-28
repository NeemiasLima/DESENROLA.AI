"""Exporta os oito frascos para public/modelos/*.glb.

A casca de vidro, tampa, rótulo e foil são malha real. O interior (cavidade,
líquido e tubo) não vai no GLB: o site o calcula por traçado de raios no shader
a partir do mesmo frascos.json.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import frasco as F

DEST = os.path.join(F.RAIZ, "public/modelos")
for id in F.SPEC["acabamentos"]:
    F.limpar()
    raiz = F.frasco(id, realtime=True)
    # aplica modificadores e junta por material
    dg = bpy.context.evaluated_depsgraph_get()
    grupos = {}
    for o in [o for o in bpy.data.objects if o.type == "MESH"]:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        me.transform(o.matrix_world)
        nome = {"tampa": "tampa", "vidro": "vidro", "rotulo": "rotulo", "foil": "foil"}.get(o.name.split(".")[0], "metal")
        grupos.setdefault(nome, []).append(me)
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    for nome, mes in grupos.items():
        obs = []
        for me in mes:
            o = bpy.data.objects.new(nome, me)
            bpy.context.scene.collection.objects.link(o)
            obs.append(o)
        with bpy.context.temp_override(active_object=obs[0], selected_editable_objects=obs, selected_objects=obs, object=obs[0]):
            bpy.ops.object.join()
        obs[0].name = nome
        m = bpy.data.materials.get(nome + "-glb") or bpy.data.materials.new(nome + "-glb")
        obs[0].data.materials.clear()
        obs[0].data.materials.append(m)
        while obs[0].data.uv_layers:
            obs[0].data.uv_layers.remove(obs[0].data.uv_layers[0])
    arq = os.path.join(DEST, id + ".glb")
    bpy.ops.export_scene.gltf(filepath=arq, export_format="GLB", export_yup=True, export_texcoords=False, export_materials="PLACEHOLDER", export_apply=False)
    print("##", id, os.path.getsize(arq) // 1024, "KB", {o.name: len(o.data.polygons) for o in bpy.data.objects}, flush=True)

# pétala solta do hero
F.limpar()
import natureza as N
o = N.petala(N.mat_petala("p", (0.6, 0.1, 0.17), (1, 0.5, 0.5)), 1.0, 0.48, 0.15, 0.9, 0.5, 0.10, 5, nu=14, nv=10)
o.name = "petala"
for v in o.data.vertices:
    v.co.x -= 0.5
o.data.materials.clear()
arq = os.path.join(DEST, "petala.glb")
bpy.ops.export_scene.gltf(filepath=arq, export_format="GLB", export_yup=True, export_materials="PLACEHOLDER")
print("## petala", os.path.getsize(arq) // 1024, "KB", flush=True)

from common import *
import sys,time;t0=time.time()
k=sys.argv[-2];R_=int(sys.argv[-1])
bpy.ops.wm.open_mainfile(filepath='a6.blend')
hi=bpy.data.objects['hi'];lo=bpy.data.objects['lo'];m=hi.data.materials[0];nt=m.node_tree
sc=cyc(64,64,{'ao':24}.get(k,1));sc.cycles.use_denoising=False
im=bpy.data.images.new(k,R_,R_,alpha=False,float_buffer=False,is_data=(k!='col'))
lm=bpy.data.materials.new('lo');lm.use_nodes=True;t=lm.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;lm.node_tree.nodes.active=t;t.select=True
lo.data.materials.clear();lo.data.materials.append(lm);lo.data.uv_layers.active=lo.data.uv_layers['atlas'];lo.data.uv_layers['atlas'].active_render=True
nt.links.new(nt.nodes[{'col':'col','rou':'rou','nrm':'nrm','ao':'nrm'}[k]].outputs[0],nt.nodes['out'].inputs[0])
if k=='ao':
    w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.05
bpy.ops.object.select_all(action='DESELECT');hi.select_set(True);lo.select_set(True);bpy.context.view_layer.objects.active=lo
bpy.ops.object.bake(type={'nrm':'NORMAL','ao':'AO'}.get(k,'EMIT'),use_selected_to_active=True,cage_extrusion=.004,max_ray_distance=.010,margin=16,normal_space='TANGENT')
im.filepath_raw=os.getcwd()+f'/b_{k}.png';im.file_format='PNG';im.save();print('baked',k,time.time()-t0)

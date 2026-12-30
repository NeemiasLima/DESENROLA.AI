from w_common import *
import time,sys;t0=time.time();reset()
from bpy_extras.object_utils import world_to_camera_view as w2c
def load(p,x,rz):
    n0=set(bpy.data.materials)
    with bpy.data.libraries.load(os.getcwd()+'/pot.blend') as (a,b): b.objects=[q for q in a.objects]
    e=bpy.data.objects.new('t'+p,None);bpy.context.collection.objects.link(e);e.location=(x,0,0);e.rotation_euler=(0,0,rz)
    for o in b.objects: bpy.context.collection.objects.link(o);o.parent=e
    for m in [q for q in bpy.data.materials if q not in n0]:
        m.use_nodes=True;nt=m.node_tree;L=nt.links.new;b=nt.nodes['Principled BSDF'];k=m.name.split('.')[0]
        c,r,me,co={'tub':((.004,.0045,.006),.34,0,.2),'lid':((.0045,.005,.0065),.5,0,0),'ring':((.6,.65,.72),.24,1,0),'label':((1,1,1),.4,0,.2)}[k]
        b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=me;b.inputs['Coat Weight'].default_value=co;b.inputs['Coat Roughness'].default_value=.22
        if k=='label':
            t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{os.getcwd()}/label_{p}_col.png');L(t.outputs[0],b.inputs['Base Color'])
            q=nt.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(f'{os.getcwd()}/label_{p}_mr.png');q.image.colorspace_settings.name='Non-Color';s=nt.nodes.new('ShaderNodeSeparateColor');L(q.outputs[0],s.inputs[0]);L(s.outputs[1],b.inputs['Roughness']);L(s.outputs[2],b.inputs['Metallic'])
X=[-.375,-.125,.125,.375]
for p,x,r in zip(['whey','creatine','pulse','hydrate'],X,(.10,-.06,.07,-.10)): load(p,x,r)
m,nt,b,L=nodes('floor');b.inputs['Base Color'].default_value=(.010,.012,.016,1);b.inputs['Roughness'].default_value=.22;n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=60;n.inputs['Detail'].default_value=8;r=nt.nodes.new('ShaderNodeMapRange');L(n.outputs[0],r.inputs[0]);r.inputs[3].default_value=.14;r.inputs[4].default_value=.36;L(r.outputs[0],b.inputs['Roughness'])
bpy.ops.mesh.primitive_plane_add(size=8);bpy.context.object.data.materials.append(m)
world((.02,.025,.035),.35)
area((-.9,-.9,.55),(-.1,0,.12),.10,9,(1,.97,.93),1.0);area((.95,-.75,.55),(.1,0,.12),.08,7,(.86,.92,1),1.0);area((0,-.2,1.3),(0,0,.1),1.3,9,(1,1,1),.35);area((0,1.0,.5),(0,0,.12),1.6,10,(.5,.68,1),.4)
area((0,-1.6,.30),(0,0,.12),1.8,1.6)
sc=cyc(2400,1000,48);sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
C=cam((0,-3.0,.17),(0,0,.122),85);C.data.shift_x=0;C.data.lens=107
render(os.getcwd()+'/w_range.png');print('range',time.time()-t0)

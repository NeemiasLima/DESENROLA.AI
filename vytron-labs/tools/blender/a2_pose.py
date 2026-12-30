from pose import *
import sys
bpy.ops.wm.open_mainfile(filepath='a1.blend')
o=bpy.data.objects['arm'];me=o.data;n=len(me.vertices)
V=np.empty(n*3);me.vertices.foreach_get('co',V);V=V.reshape(-1,3)
W={g.name:np.zeros(n) for g in o.vertex_groups};gn=[g.name for g in o.vertex_groups]
for v in me.vertices:
    for g in v.groups: W[gn[g.group]][v.index]=g.weight
Rg=targets(POINT);print('twist',Rg['_tw'])
M,P=fk(Rg,(0,0,0));X=skin(V,W,M)
off=P['upperarm01.L'];X-=off
me.vertices.foreach_set('co',X.ravel());me.update()
np.savez('posed.npz',X=X,off=off,**{'W_'+k:v for k,v in W.items()})
json.dump({b:((P[b]-off).tolist(),((M[b]@np.r_[T[b],1])[:3]-off).tolist(),J[b][2]) for b in J},open('pjoints.json','w'))
for b in ['upperarm02.L','lowerarm01.L','wrist.L','finger2-1.L','finger2-2.L','finger2-3.L']: print(b,np.round(P[b]-off,3),np.round((M[b][:3,:3]@D0(b)),2))
bpy.ops.wm.save_as_mainfile(filepath=os.getcwd()+'/a2.blend')
s=o.modifiers.new('s','SUBSURF');s.render_levels=2
m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.45,.42,.4,1);b.inputs['Roughness'].default_value=.45;me.materials.clear();me.materials.append(m)
world((.03,.03,.035));sc=cyc(1500,620,20)
c=np.array([.3,0,-.03])
area((.2,-.5,.9),c,.3,14);area((.6,.5,.5),c,.3,10,(.6,.75,1));area((.5,-1,-.1),c,.5,4)
cam((.3,-2,.1),c,85,ortho=.85);render(os.getcwd()+'/r2.png')
h=P['wrist.L']-off+np.array([.07,0,-.02])
sc.render.resolution_x=900;sc.render.resolution_y=700
cam(h+np.array([0,-1,.1]),h,85,ortho=.26);render(os.getcwd()+'/r3.png')
cam(h+np.array([.2,-.3,.9]),h,85,ortho=.26);render(os.getcwd()+'/r4.png')

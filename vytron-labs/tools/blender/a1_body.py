from common import *
reset();V,UV,F,FT=body();r,w=rig();G=cubes()
names=[b for b in r if b.endswith('.L') and any(s in b for s in ['clav','should','upperarm','lowerarm','wrist','finger','metacarpal'])]
joints={b:(jpos(r[b]['head'],V,G).tolist(),jpos(r[b]['tail'],V,G).tolist(),r[b]['parent'],r[b]['roll']) for b in names}
json.dump(joints,open('joints.json','w'))
for b in names: print(b,np.round(joints[b][0],3),np.round(joints[b][1],3))
# weight on arm bones => which verts to keep
n=len(V);aw=np.zeros(n)
for b in names:
    if b.startswith('clav'): continue
    for i,x in w[b]: aw[i]+=x
keep=aw>.02
f=[k for k,q in enumerate(F) if all(keep[i] for i in q)]
used=sorted({i for k in f for i in F[k]});mp={o:i for i,o in enumerate(used)}
np.savez('arm_base.npz',V=V[used],used=np.array(used))
me=bpy.data.meshes.new('arm');me.from_pydata(V[used].tolist(),[],[[mp[i] for i in F[k]] for k in f])
uv=me.uv_layers.new(name='src')
li=0
for k in f:
    for t in FT[k]: uv.data[li].uv=UV[t];li+=1
o=bpy.data.objects.new('arm',me);bpy.context.collection.objects.link(o)
for b in names:
    vg=o.vertex_groups.new(name=b)
    for i,x in w[b]:
        if i in mp and x>0: vg.add([mp[i]],x,'REPLACE')
me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
print('verts',len(used),'faces',len(f),'dims',o.dimensions[:])
bpy.ops.wm.save_as_mainfile(filepath=os.getcwd()+'/a1.blend')
s=o.modifiers.new('s','SUBSURF');s.render_levels=2
m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.45,.42,.4,1);b.inputs['Roughness'].default_value=.45;me.materials.append(m)
world();sc=cyc(1100,700,24)
a=np.array(joints['upperarm01.L'][0]);h=np.array(joints['finger3-3.L'][1]);c=(a+h)/2
L=np.linalg.norm(h-a);d=(h-a)/L;fr=np.cross(d,[0,0,1]);fr/=np.linalg.norm(fr)
if fr[1]>0: fr=-fr
print('len',L,'dir',d)
area(c+fr*.4+np.array([0,0,.9]),c,.4,14);area(c-fr*.3+np.array([.5,0,.5]),c,.3,10,(.6,.75,1))
cam(c+fr*2,c,85,ortho=1.0);render(os.getcwd()+'/r1.png')

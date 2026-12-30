from w_common import *
import sys,time;t0=time.time();reset()
n0,n1,N=int(sys.argv[-3]),int(sys.argv[-2]),int(sys.argv[-1])
L=15.
def path(y): return Vector((.55*math.sin(y*.36+.2)*min(1,max(0,(L-y)/5)),y,.22*math.sin(y*.5)*min(1,max(0,(L-y)/5))))
bm=bmesh.new();nu,nv=220,820;R=[]
for j in range(nv+1):
    y=-3+(L+3)*j/nv;c=path(y);row=[]
    for i in range(nu):
        a=2*math.pi*i/nu;d=Vector((math.cos(a),0,math.sin(a)));p=Vector((d.x*1.1,y*.9,d.z*1.1))
        v,_=noise.voronoi(p*1.25);e=min(v[1]-v[0],.5)
        r=1.02+.34*(e-.2)-.26*noise.ridged_multi_fractal(p*1.1,.9,2.1,6,1,2)*.55+.07*noise.fractal(p*5,.8,2.2,5)
        if d.z<-.55: r=min(r,.62/max(-d.z,.3)+.05*noise.fractal(p*3,1,2,4))
        row.append(bm.verts.new(c+d*r))
    R.append(row)
for a,b in zip(R[:-1],R[1:]):
    for i in range(nu): bm.faces.new((a[i],b[i],b[(i+1)%nu],a[(i+1)%nu]))
me=bpy.data.meshes.new('t');bm.to_mesh(me);bm.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(o)
# colour and frost are stored per vertex: far cheaper than evaluating a full rock shader 28 times
nv_=len(me.vertices);co=np.empty(nv_*3);no=np.empty(nv_*3);me.vertices.foreach_get('co',co);me.vertex_normals.foreach_get('vector',no);co=co.reshape(-1,3);no=no.reshape(-1,3)
fr=np.array([noise.fractal(Vector(p*2.3),.9,2,4) for p in co]);snow=np.clip((-no[:,2]*np.sign((no*(co-np.array([path(y)[:] for y in co[:,1]]))).sum(1))*1.0-.10+fr*.45)/.45,0,1)
base=np.array([.020,.042,.095])*(1+.5*fr[:,None]);cl=np.c_[base*(1-snow[:,None])+np.array([.46,.68,1.])*snow[:,None],np.ones(nv_)]
at=me.color_attributes.new('c','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.clip(cl,0,1).astype(np.float32).ravel())
mat,nt,b,L_=nodes('t');vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='c';L_(vc.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.36
nz1=nt.nodes.new('ShaderNodeTexNoise');nz1.inputs['Scale'].default_value=16;nz1.inputs['Detail'].default_value=3;gg=nt.nodes.new('ShaderNodeNewGeometry');L_(gg.outputs['Position'],nz1.inputs['Vector']);bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.03;L_(nz1.outputs[0],bp.inputs['Height']);L_(bp.outputs[0],b.inputs['Normal'])
me.materials.append(mat);aerial(mat,(.05,.22,.85),5.5,15,.95)
ice=crystal('ice',(.42,.66,.95),0,.12);I=[icicle(i) for i in range(6)];Sh=[shard(i) for i in range(6)]
for m in I+Sh: m.materials.append(ice)
for i in range(120):
    y=rg.uniform(.6,L-1);a=rg.uniform(.75,2.4);c=path(y);p=c+Vector((math.cos(a)*.98,0,math.sin(a)*.98));put(I[i%6],p,(rg.uniform(.4,1),)*2+(rg.uniform(.12,.42),),(0,0,rg.uniform(0,6)))
for i in range(60):
    y=rg.uniform(1,L-1);sd=rg.choice([-1,1]);c=path(y);s=rg.uniform(.12,.32);put(Sh[i%6],c+Vector((sd*rg.uniform(.5,.85),0,-.62)),(s,s,s),(rg.uniform(-.4,.4),-sd*rg.uniform(.1,.7),rg.uniform(0,6)))
em=bpy.data.materials.new('sky');em.use_nodes=True;b=em.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(0,0,0,1);b.inputs['Emission Color'].default_value=(.55,.80,1,1);b.inputs['Emission Strength'].default_value=5
bpy.ops.mesh.primitive_plane_add(size=9,location=(0,L+1.2,0),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(em)
sc_=bpy.context.scene;sc_.cycles.use_adaptive_sampling=True;sc_.cycles.adaptive_threshold=.08
area((0,L+.6,0),(0,0,0),1.6,2200,(.45,.72,1))
for y in(3,6.5,10): 
    c=path(y);area(c+Vector((0,0,.72)),c+Vector((0,.3,-1)),.35,26,(.25,.55,1))
world((.02,.05,.12),.3)
sc=cyc(1040,650,10);sc.render.use_persistent_data=True;sc.cycles.max_bounces=2;sc.cycles.transmission_bounces=3;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.media_type='IMAGE';sc.render.image_settings.file_format='PNG'
C=cam((0,-2,0),(0,1,0),24);C.data.clip_end=60;C.rotation_mode='QUATERNION'
def pose(f):
    y=-1.6+(L-.2)*f;p=path(y)+Vector((0,0,.05));q=path(min(L,y+1.7));C.location=p;C.rotation_quaternion=((q-p).to_track_quat('-Z','Y'))@Quaternion((0,0,1),math.radians(5*math.sin(f*5)))
for i in range(N+1): pose(i/(N-1));C.keyframe_insert('location',frame=i);C.keyframe_insert('rotation_quaternion',frame=i)
sc.render.use_motion_blur=False;sc.render.motion_blur_shutter=.35
os.makedirs('tun',exist_ok=True)
for i in range(n0,n1): sc.frame_set(i);sc.view_settings.exposure=-1.9+2.1*(i/(N-1))**1.4;render(os.getcwd()+f'/tun/{i:03d}.png')
print('tunnel',n0,n1,time.time()-t0)

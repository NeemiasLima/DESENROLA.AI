from common import *
import bmesh
reset()
def lathe(name,prof,n,m,uvz=None,smooth=35):
    me=bpy.data.meshes.new(name);bm=bmesh.new();R=[]
    for r,z in prof: R.append([bm.verts.new((r*math.sin(2*math.pi*i/n),-r*math.cos(2*math.pi*i/n),z)) for i in range(n)] if r>1e-6 else [bm.verts.new((0,0,z))])
    for a,b in zip(R[:-1],R[1:]):
        for i in range(n):
            j=(i+1)%n
            q=[a[i%len(a)],a[j%len(a)],b[j%len(b)],b[i%len(b)]];u=[]
            for v in q:
                if v not in u:u.append(v)
            bm.faces.new(u)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    me.materials.append(bpy.data.materials.new(m));me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=math.radians(smooth));return o
def arc(cx,cz,r,a0,a1,n): return [(cx+r*math.cos(math.radians(a0+(a1-a0)*i/n)),cz+r*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
R=.0740
# body with recessed label panel, soft shoulder, neck bead
body=[(0,.0032),(.050,.0032),(.0535,.0010)]+arc(R-.0090+.0004,.0090,.0090,-90,0,8)+[(R+.0004,.0125)]+[(R+.0002,.0133),(R-.0006,.0141)]+[(R-.0006,.1595),(R+.0002,.1603),(R+.0004,.1611),(R+.0004,.1650)]+arc(R-.0170+.0004,.1650,.0170,4,72,12)+[(.0590,.1840),(.0584,.1850),(.0584,.1905)]
lathe('body',body,144,'tub')
# neck ring
lathe('ring',[(.0590,.1852)]+arc(.0632,.1866,.0010,-90,0,3)+arc(.0632,.1880,.0010,0,90,3)+[(.0590,.1890)],144,'ring')
# label (uv u: around, front centre at u=.5)
n=192;z0,z1=.0150,.1586;lr=R+.0000
me=bpy.data.meshes.new('label');V=[];F=[];U=[]
for j in range(5):
    for i in range(n+1):
        a=2*math.pi*(i/n-.5);V.append((lr*math.sin(a),-lr*math.cos(a),z0+(z1-z0)*j/4))
for j in range(4):
    for i in range(n): F.append((j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i));U+=[(i/n,j/4),((i+1)/n,j/4),((i+1)/n,(j+1)/4),(i/n,(j+1)/4)]
me.from_pydata(V,[],F);uv=me.uv_layers.new(name='uv')
for l,u in zip(uv.data,U): l.uv=u
me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(bpy.data.materials.new('label'));o=bpy.data.objects.new('label',me);bpy.context.collection.objects.link(o)
print('label aspect',2*math.pi*lr/(z1-z0))
# lid: knurled skirt
bm=bmesh.new();me=bpy.data.meshes.new('lid');N=120;sub=6;n=N*sub;LR=.0655
def ring(r,z,k): 
    out=[]
    for i in range(n):
        t=(i%sub)/sub;g=max(0,min(1,(abs(t-.5)*2-.30)/.45));g=g*g*(3-2*g);rr_=r-k*g;a=2*math.pi*i/n;out.append(bm.verts.new((rr_*math.sin(a),-rr_*math.cos(a),z)))
    return out
z=.1895;prof=[(LR-.0040,z,0),(LR-.0004,z,0),(LR,z+.0005,0),(LR,z+.0032,0),(LR,z+.0040,.0010),(LR-.0003,z+.0330,.0010),(LR-.0003,z+.0338,0)]+[(a,b,0) for a,b in arc(LR-.0036,z+.0375,.0034,0,90,6)]+[(LR-.0060,z+.0409,0),(LR-.0068,z+.0400,0),(.030,z+.0400,0)]
Rg=[ring(*p) for p in prof]
for a,b in zip(Rg[:-1],Rg[1:]):
    for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
c=bm.verts.new((0,0,z+.0400))
for i in range(n): bm.faces.new((Rg[-1][i],Rg[-1][(i+1)%n],c))
bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);me.materials.append(bpy.data.materials.new('lid'));me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=math.radians(45))
o=bpy.data.objects.new('lid',me);bpy.context.collection.objects.link(o)
for o in bpy.data.objects:
    if not o.data.uv_layers: o.data.uv_layers.new(name='uv')
bpy.ops.wm.save_as_mainfile(filepath=os.getcwd()+'/pot.blend')
bpy.ops.export_scene.gltf(filepath=os.getcwd()+'/pot_raw.glb',export_format='GLB',export_apply=True,export_yup=True)

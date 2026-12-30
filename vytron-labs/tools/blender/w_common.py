from common import *
from mathutils import noise
import bmesh
rg=np.random.default_rng(11)
def ico(sub):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1);return bm
def rock(seed,sub=6,flat=None,sq=(1,1,.75),rough=1):
    bm=ico(sub);o=Vector((seed*13.1,seed*7.7,seed*3.3))
    for v in bm.verts:
        p=v.co.copy()
        d,_=noise.voronoi(p*1.15+o,distance_metric='DISTANCE',exponent=2.5);c=(d[1]-d[0])
        d2,_=noise.voronoi(p*3.1+o);
        n=.26*min(c,.55)/.55-.13+.07*min(d2[1]-d2[0],.4)/.4+.10*noise.fractal(p*1.7+o,1,2,5)+.030*noise.ridged_multi_fractal(p*4.5+o,.9,2.1,5,1,2)*rough
        q=p*(1+n);q=Vector((q.x*sq[0],q.y*sq[1],q.z*sq[2]))
        if flat is not None and q.z>flat: q.z=flat+(q.z-flat)*.07
        v.co=q
    me=bpy.data.meshes.new(f'rock{seed}');bm.to_mesh(me);bm.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));return me
def shard(seed,k=6):
    r_=np.random.default_rng(seed);bm=bmesh.new();b=[];t=[]
    lean=r_.uniform(-.10,.10,2);h=1
    for i in range(k):
        a=2*math.pi*i/k+r_.uniform(-.18,.18);r=.115*r_.uniform(.8,1.15)
        b.append(bm.verts.new((r*math.cos(a),r*math.sin(a),-.2)));t.append(bm.verts.new((r*.80*math.cos(a)+lean[0],r*.80*math.sin(a)+lean[1],h*r_.uniform(.66,.80))))
    tip=bm.verts.new((lean[0]*1.5+r_.uniform(-.03,.03),lean[1]*1.5,h))
    for i in range(k): j=(i+1)%k;bm.faces.new((b[i],b[j],t[j],t[i]));bm.faces.new((t[i],t[j],tip))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bmesh.ops.bevel(bm,geom=list(bm.edges),offset=.004,segments=1,affect='EDGES')
    me=bpy.data.meshes.new(f'shard{seed}');bm.to_mesh(me);bm.free();return me
def icicle(seed):
    r_=np.random.default_rng(seed);bm=bmesh.new();n,m=18,40;R=[];o=Vector((seed*5.,0,0))
    for j in range(m+1):
        u=j/m;rr=.075*(1-u)**.8*(1+.35*noise.noise(Vector((u*9,seed,0))))+.002;R.append([bm.verts.new((rr*math.cos(2*math.pi*i/n)*(1+.12*noise.noise(Vector((i*.7,u*6,seed))))+.02*noise.noise(Vector((u*3,seed,4))),rr*math.sin(2*math.pi*i/n),-u)) for i in range(n)])
    for a,b in zip(R[:-1],R[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new(f'ic{seed}');bm.to_mesh(me);bm.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));return me
def put(me,loc,sc,rot=None,mat=None):
    o=bpy.data.objects.new(me.name,me);bpy.context.collection.objects.link(o);o.location=loc;o.scale=(sc,)*3 if np.isscalar(sc) else sc
    o.rotation_euler=rot if rot is not None else rg.uniform(0,6.28,3)
    return o
def nodes(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;return m,nt,nt.nodes['Principled BSDF'],nt.links.new
def rockmat(name,c1,c2,topc=None,top=0,rough=.75,lava=None,wet=0,topn=.35):
    m,nt,b,L=nodes(name);N=nt.nodes.new
    g=N('ShaderNodeNewGeometry')
    def nz_(s,d=8,r=.6):
        x=N('ShaderNodeTexNoise');x.inputs['Scale'].default_value=s;x.inputs['Detail'].default_value=d;x.inputs['Roughness'].default_value=r;L(g.outputs['Position'],x.inputs['Vector']);return x.outputs[0]
    def rmp(v,a,b_,o0=0,o1=1):
        x=N('ShaderNodeMapRange');L(v,x.inputs[0]);[setattr(x.inputs[i],'default_value',q) for i,q in ((1,a),(2,b_),(3,o0),(4,o1))];return x.outputs[0]
    def mx(f,a,b_):
        x=N('ShaderNodeMix');x.data_type='RGBA'
        for i,v in((0,f),(6,a),(7,b_)):
            if isinstance(v,tuple): x.inputs[i].default_value=(*v,1)
            elif isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: L(v,x.inputs[i])
        return x.outputs[2]
    def mt(op,a,b_):
        x=N('ShaderNodeMath');x.operation=op
        for i,v in enumerate((a,b_)):
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: L(v,x.inputs[i])
        return x.outputs[0]
    c=mx(rmp(nz_(5),.35,.65),c1,c2);ro=rmp(nz_(14),.3,.7,rough-.15,rough+.12)
    pt=N('ShaderNodeNewGeometry').outputs['Pointiness'];c=mx(rmp(pt,.46,.50,.75,0),c,tuple(x*.25 for x in c1))
    h=mt('ADD',nz_(22,10,.65),mt('MULTIPLY',nz_(90,6,.7),.35))
    if top:
        s=N('ShaderNodeSeparateXYZ');bn=N('ShaderNodeBump');bn.inputs['Distance'].default_value=.05;L(nz_(9,8,.7),bn.inputs['Height']);L(bn.outputs[0],s.inputs[0])
        k=mt('MULTIPLY',rmp(s.outputs[2],topn,topn+.35),top);k=mt('MULTIPLY',k,rmp(nz_(7,6,.7),.34,.52));c=mx(k,c,topc);h=mt('ADD',h,mt('MULTIPLY',k,mt('ADD',nz_(160,4,.8),.6)))
        if wet==0: ro=mt('ADD',ro,mt('MULTIPLY',k,.1))
    L(c,b.inputs['Base Color']);L(ro,b.inputs['Roughness'])
    bp=N('ShaderNodeBump');bp.inputs['Distance'].default_value=.022;bp.inputs['Strength'].default_value=.9;L(h,bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal'])
    if wet: b.inputs['Coat Weight'].default_value=wet;b.inputs['Coat Roughness'].default_value=.08
    if lava:
        v=N('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=3.4;w=N('ShaderNodeVectorMath');w.operation='ADD';L(g.outputs['Position'],w.inputs[0]);x=N('ShaderNodeTexNoise');x.inputs['Scale'].default_value=3;x.inputs['Detail'].default_value=6;L(g.outputs['Position'],x.inputs['Vector']);sc=N('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs['Scale'].default_value=.45;L(x.outputs[1],sc.inputs[0]);L(sc.outputs[0],w.inputs[1]);L(w.outputs[0],v.inputs['Vector'])
        e=rmp(v.outputs[0],.0,.045,1,0);e=mt('POWER',e,2.2);sp=N('ShaderNodeSeparateXYZ');L(g.outputs['Position'],sp.inputs[0]);e=mt('MULTIPLY',e,rmp(sp.outputs[2],-.05,-.45,0,1));e=mt('MULTIPLY',e,rmp(nz_(2.2,3),.42,.60))
        L(mx(e,(1,.06,.005),(1,.35,.06)),b.inputs['Emission Color']);L(mt('MULTIPLY',e,lava),b.inputs['Emission Strength'])
    return m
def crystal(name,col,trans=.8,ro=.12,em=None):
    m,nt,b,L=nodes(name);b.inputs['Base Color'].default_value=(*col,1);b.inputs['Transmission Weight'].default_value=trans;b.inputs['Roughness'].default_value=ro;b.inputs['IOR'].default_value=1.31
    if em: b.inputs['Emission Color'].default_value=(*em[0],1);b.inputs['Emission Strength'].default_value=em[1]
    n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=9;n.inputs['Detail'].default_value=6;bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.02;L(n.outputs[0],bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal']);return m
def tub(label,scale,loc,rotz,lidcol=(.004,.0045,.006)):
    with bpy.data.libraries.load(os.getcwd()+'/pot.blend') as (a,b): b.objects=[x for x in a.objects]
    e=bpy.data.objects.new('tub',None);bpy.context.collection.objects.link(e)
    for o in b.objects: bpy.context.collection.objects.link(o);o.parent=e
    e.scale=(scale,)*3;e.location=loc;e.rotation_euler=(0,0,rotz)
    def M(n,c,r,me=0,coat=0):
        m=[x for x in bpy.data.materials if x.name.startswith(n)][0];m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=me;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.25;return m,b
    M('tub',(.004,.0045,.006),.36,0,.15);M('lid',lidcol,.5);M('ring',(.6,.65,.72),.25,1)
    m,b=M('label',(1,1,1),.4,0,.2);nt=m.node_tree;L=nt.links.new
    t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{os.getcwd()}/label_{label}_col.png');L(t.outputs[0],b.inputs['Base Color'])
    q=nt.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(f'{os.getcwd()}/label_{label}_mr.png');q.image.colorspace_settings.name='Non-Color';s=nt.nodes.new('ShaderNodeSeparateColor');L(q.outputs[0],s.inputs[0]);L(s.outputs[1],b.inputs['Roughness']);L(s.outputs[2],b.inputs['Metallic']);return e

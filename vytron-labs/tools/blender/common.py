import bpy,json,gzip,numpy as np,math,os
from mathutils import Vector,Matrix,Quaternion
R=os.environ['VYTRON_SRC'].rstrip('/')+'/'  # folder holding dl/anny and dl/ara3d-data
D=R+'dl/anny/anny/data/mpfb2/'
SK=R+'dl/ara3d-data/package/assets/textures/'
S=1.0 # MH decimetres kept raw; converted at the end
def read_obj():
    V=[];UV=[];F=[];FT=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': UV.append([float(x) for x in p[1:3]])
        elif p[0]=='g': g=p[1]
        elif p[0]=='f' and g=='body':
            a=[q.split('/') for q in p[1:]]
            F.append([int(q[0])-1 for q in a]);FT.append([int(q[1])-1 for q in a])
    return np.array(V),np.array(UV),F,FT
def target(V,name,w):
    with gzip.open(D+'targets/'+name+'.target.gz','rt') as f:
        for l in f:
            if l[0]=='#' or not l.strip(): continue
            i,x,y,z=l.split();V[int(i)]+=w*np.array([float(x),float(y),float(z)])
def body(thin=False):
    V,UV,F,FT=read_obj()
    if thin:
        target(V,'macrodetails/caucasian-male-young',1)
        target(V,'macrodetails/universal-male-young-averagemuscle-minweight',.35)
        target(V,'macrodetails/universal-male-young-minmuscle-minweight',.35)
        target(V,'macrodetails/universal-male-young-averagemuscle-averageweight',.30)
        for n,w in [('hands/l-hand-fingers-diameter-incr',.12),('hands/l-hand-scale-incr',.1)]: target(V,n,w)
        return np.stack([V[:,0],-V[:,2],V[:,1]],1)*.1,UV,F,FT
    target(V,'macrodetails/caucasian-male-young',1)
    target(V,'macrodetails/universal-male-young-maxmuscle-averageweight',1)
    target(V,'macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.6)
    for n,w in [('arms/l-lowerarm-muscle-incr',.8),('arms/l-upperarm-muscle-incr',.75),('arms/l-upperarm-shoulder-muscle-incr',.8),
                ('hands/l-hand-fingers-diameter-incr',.18),('hands/l-hand-scale-incr',.1)]:
        target(V,n,w)
    # MH y-up -> blender z-up, decimetres -> metres
    V=np.stack([V[:,0],-V[:,2],V[:,1]],1)*.1
    return V,UV,F,FT
def rig():
    r=json.load(open(D+'rigs/standard/rig.default.json'));r=r.get('bones',r)
    w=json.load(open(D+'rigs/standard/weights.default.json'))['weights']
    return r,w
def cubes():
    # joint cube centres need group->verts from the obj
    G={};g=''
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('g '): g=l.split()[1]
        elif l.startswith('f ') and g.startswith('joint-'): G.setdefault(g,set()).update(int(q.split('/')[0])-1 for q in l.split()[1:])
    return {k:sorted(v) for k,v in G.items()}
def jpos(s,V,G):
    st=s['strategy']
    if st=='CUBE': return V[G[s['cube_name']]].mean(0)
    if st=='VERTEX': return V[s['vertex_index']]
    if st=='MEAN': return V[s['vertex_indices']].mean(0)
    return np.array(s['default_position'])
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def cyc(w,h,s,transparent=False):
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=s;sc.cycles.use_denoising=True
    sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.resolution_percentage=100
    sc.cycles.device='CPU';sc.view_settings.view_transform='AgX'
    return sc
def world(c=(.01,.01,.012),st=1):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True
    b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(*c,1);b.inputs[1].default_value=st
def area(loc,tgt,size,power,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=power;l.size=size;l.color=col
    if sy: l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);bpy.context.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def cam(loc,tgt,lens=50,ortho=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc;c.lens=lens;c.clip_start=.01
    if ortho: c.type='ORTHO';c.ortho_scale=ortho
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=o;return o
def render(p):
    bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True)

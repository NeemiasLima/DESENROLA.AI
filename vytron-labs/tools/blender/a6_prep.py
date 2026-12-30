from common import *
bpy.ops.wm.open_mainfile(filepath='a4.blend')
lo=bpy.data.objects['lo'];me=lo.data
import bmesh
bm=bmesh.new();bm.from_mesh(me)
dead=[f for f in bm.faces if (lambda c:c.x<max(-.045,-.045-c.z*1.0))(f.calc_center_median())]
bmesh.ops.delete(bm,geom=dead,context='FACES')
# keep largest component
bm.verts.ensure_lookup_table();seen=set();best=[]
for v in bm.verts:
    if v in seen: continue
    st=[v];seen.add(v);cp=[]
    while st:
        q=st.pop();cp.append(q)
        for e in q.link_edges:
            w=e.other_vert(q)
            if w not in seen: seen.add(w);st.append(w)
    if len(cp)>len(best): best=cp
b=set(best);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v not in b],context='VERTS');bm.to_mesh(me);bm.free()
# atlas: arm island on top, hand island below
src=me.uv_layers['src'];n=len(src.data);U=np.empty(n*2);src.data.foreach_get('uv',U);U=U.reshape(-1,2);hand=U[:,1]<.4
N=np.empty_like(U)
def put(m,x0,y0,x1,y1):
    a=U[m];lo_,hi_=a.min(0),a.max(0);N[m]=(a-lo_)/(hi_-lo_)*[x1-x0,y1-y0]+[x0,y0];print(lo_,hi_)
put(~hand,.006,.455,.994,.994);put(hand,.006,.006,.60,.445)
at=me.uv_layers.new(name='atlas');at.data.foreach_set('uv',N.ravel())
print('lo verts',len(me.vertices),'faces',len(me.polygons))
# --- skin shader on hi, emission-baked
hi=bpy.data.objects['hi']
m=bpy.data.materials.new('skin');m.use_nodes=True;nt=m.node_tree;L=nt.links.new;nt.nodes.clear()
def nd(t,**k):
    x=nt.nodes.new(t)
    for a,b in k.items(): setattr(x,a,b)
    return x
geo=nd('ShaderNodeNewGeometry');uv=nd('ShaderNodeUVMap');uv.uv_map='src'
def tex(p,cs='sRGB'):
    t=nd('ShaderNodeTexImage',interpolation='Cubic');t.image=bpy.data.images.load(p);t.image.colorspace_settings.name=cs;L(uv.outputs[0],t.inputs[0]);return t
def math_(op,a,b=None,c=None):
    x=nd('ShaderNodeMath',operation=op)
    for i,v in enumerate((a,b,c)):
        if v is None: continue
        if isinstance(v,(int,float)): x.inputs[i].default_value=v
        else: L(v,x.inputs[i])
    return x.outputs[0]
def mix(fac,a,b,bt='MIX'):
    x=nd('ShaderNodeMix',data_type='RGBA',blend_type=bt)
    for i,v in ((0,fac),(6,a),(7,b)):
        if isinstance(v,(int,float)): x.inputs[i].default_value=v
        elif isinstance(v,tuple): x.inputs[i].default_value=(*v,1)
        else: L(v,x.inputs[i])
    return x.outputs[2]
def noise(sc,det=4,ro=.55):
    x=nd('ShaderNodeTexNoise');x.inputs['Scale'].default_value=sc;x.inputs['Detail'].default_value=det;x.inputs['Roughness'].default_value=ro;L(geo.outputs['Position'],x.inputs['Vector']);return x.outputs[0]
def vor(sc,feat='F1'):
    x=nd('ShaderNodeTexVoronoi',feature=feat);x.inputs['Scale'].default_value=sc;L(geo.outputs['Position'],x.inputs['Vector']);return x
def ramp(v,a,b,lo=0,hi_=1):
    x=nd('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP');L(v,x.inputs[0])
    for i,q in ((1,a),(2,b),(3,lo),(4,hi_)): x.inputs[i].default_value=q
    return x.outputs[0]
def attr(n): 
    x=nd('ShaderNodeAttribute',attribute_name=n);return x.outputs['Fac']
base=tex(SK+'skin_middleage_caucasian_male_bare.jpg').outputs[0]
nail=ramp(nd('ShaderNodeRGBToBW').outputs[0],.35,.65);rb=nail.node
bw=[x for x in nt.nodes if x.bl_idname=='ShaderNodeRGBToBW'][0];L(tex(D+'textures/mpfb_fingernails.jpg','Non-Color').outputs[0],bw.inputs[0])
g=nd('ShaderNodeGamma');L(base,g.inputs[0]);g.inputs[1].default_value=1.18
c=mix(1.0,mix(1.0,g.outputs[0],(.44,.29,.21),'LIGHTEN'),(.94,.74,.60),'MULTIPLY')
c=mix(ramp(noise(26,3),.42,.68,0,.42),c,(.42,.130,.075))          # slow blood mottling
c=mix(ramp(noise(60,4),.45,.72,0,.22),c,(.62,.37,.22))            # sallow patches
c=mix(ramp(noise(420,3,.6),.40,.70,0,.17),c,(.30,.105,.06))        # fine speckle
v1=vor(95);fr=math_('MULTIPLY',ramp(v1.outputs['Distance'],.05,.16,1,0),ramp(math_('FRACT',math_('MULTIPLY',v1.outputs['Color'],7.13)),.80,.84))
c=mix(math_('MULTIPLY',fr,.55),c,(.20,.075,.04))                   # freckles
c=mix(math_('MULTIPLY',attr('red'),.48),c,(.50,.135,.085))
c=mix(math_('MULTIPLY',attr('vein'),.11),c,(.24,.15,.13))
c=mix(ramp(attr('cav'),.18,.5,.42,0),c,(.21,.065,.035))            # folds hold colour
nailc=mix(ramp(noise(300,2),.3,.7,0,.3),(.74,.42,.33),(.80,.50,.40))
c=mix(math_('MULTIPLY',nail,.5),c,nailc)
em=nd('ShaderNodeEmission');L(c,em.inputs[0]);em.name='col'
# roughness: oilier on ridges, drier on knuckles, pores break it up, nails glossy
ro=math_('ADD',.47,math_('MULTIPLY',math_('SUBTRACT',noise(38,4),.5),.30))
ro=math_('ADD',ro,math_('MULTIPLY',math_('SUBTRACT',noise(900,3),.5),.22))
ro=math_('ADD',ro,math_('MULTIPLY',attr('red'),.10));ro=math_('ADD',ro,ramp(attr('cav'),.15,.5,.10,0))
r2=nd('ShaderNodeMix');L(nail,r2.inputs[0]);L(ro,r2.inputs[2]);r2.inputs[3].default_value=.24
em2=nd('ShaderNodeEmission');L(r2.outputs[0],em2.inputs[0]);em2.name='rou'
# micro relief
p1=vor(1150,'DISTANCE_TO_EDGE');p2=vor(640,'DISTANCE_TO_EDGE')
hgt=math_('ADD',math_('MULTIPLY',ramp(p1.outputs[0],0,.22),.5),math_('MULTIPLY',ramp(p2.outputs[0],0,.16),.75))
hgt=math_('ADD',hgt,math_('MULTIPLY',noise(170,5,.65),1.1))
bl=nd('ShaderNodeRGBToBW');L(base,bl.inputs[0]);hgt=math_('ADD',hgt,math_('MULTIPLY',bl.outputs[0],6.0))   # photo creases
hgt=math_('MULTIPLY',hgt,math_('SUBTRACT',1,math_('MULTIPLY',nail,.97)))
bp=nd('ShaderNodeBump');bp.inputs['Distance'].default_value=.00016;bp.inputs['Strength'].default_value=.46;L(hgt,bp.inputs['Height'])
bs=nd('ShaderNodeBsdfDiffuse');L(bp.outputs[0],bs.inputs['Normal']);bs.name='nrm'
nd('ShaderNodeOutputMaterial').name='out'
hi.data.materials.clear();hi.data.materials.append(m)
bpy.ops.wm.save_as_mainfile(filepath=os.getcwd()+'/a6.blend')

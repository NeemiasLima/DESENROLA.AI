from sculpt import *
import time;t0=time.time()
bpy.ops.wm.open_mainfile(filepath='a2.blend')
o=bpy.data.objects['arm'];me=o.data;n=len(me.vertices)
X=np.empty(n*3);me.vertices.foreach_get('co',X);X=bulk(X.reshape(-1,3));me.vertices.foreach_set('co',X.ravel());me.update()
np.save('cage_posed.npy',X)
def sub(l):
    s=o.modifiers.new('s','SUBSURF');s.levels=l;s.render_levels=l
    dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);o.modifiers.clear();return m
def arr(m):
    k=len(m.vertices);V=np.empty(k*3);N=np.empty(k*3);m.vertices.foreach_get('co',V);m.vertex_normals.foreach_get('vector',N);return V.reshape(-1,3),N.reshape(-1,3)
g=sub(2);Vg,_=arr(g);Fg=[tuple(p.vertices) for p in g.polygons]
hi=sub(5);lo=sub(2);Vh,Nh=arr(hi);Vl,Nl=arr(lo);print('hi',len(Vh),'lo',len(Vl),time.time()-t0)
S=Sculpt(Vg,Fg,[dict(V=Vh,N=Nh,fine=True),dict(V=Vl,N=Nl,fine=False)]);features(S)
from scipy.sparse import coo_matrix,diags
for m,l,it in ((hi,S.L[0],3),(lo,S.L[1],1)):
    e=np.empty(len(m.edges)*2,int);m.edges.foreach_get('vertices',e);e=e.reshape(-1,2);k=len(m.vertices)
    A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(k,k)).tocsr();A=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(it): l['H']=.5*l['H']+.5*(A@l['H'])
print('sculpt',time.time()-t0)
# slim arm: same topology, other body, a fraction of the muscle relief, full hand detail
Xt=np.load('cage_thin.npy');me.vertices.foreach_set('co',Xt.ravel());me.update()
gt=sub(2);Vgt,_=arr(gt);lt=sub(2);Vt,Nt=arr(lt)
import sculpt;sculpt.rng=np.random.default_rng(7);St=Sculpt(Vgt,Fg,[dict(V=Vt,N=Nt,fine=False)]);features(St)
kx=np.clip((Vt[:,0]-.44)/.08,0,1);Pthin=Vt+Nt*(St.L[0]['H']*(.30+.55*kx))[:,None]
me.vertices.foreach_set('co',X.ravel());me.update()
l=S.L[0];hs=l['H'].copy()

k=len(hi.vertices)
e=np.empty(len(hi.edges)*2,int);hi.edges.foreach_get('vertices',e);e=e.reshape(-1,2)
A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(k,k)).tocsr();A=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
hs=S.L[0]['H'].copy()
for _ in range(60): hs=A@hs
cav=np.clip((S.L[0]['H']-hs)/.0009,-1,1)
red=np.zeros(k);Vq=S.L[0]['V']
for b,(r,g) in {**{f'finger{i}-2.L':(.011,.9) for i in range(2,6)},**{f'finger{i}-1.L':(.013,.8) for i in range(2,6)},**{f'finger{i}-3.L':(.009,.6) for i in range(1,6)},'finger1-2.L':(.013,.6)}.items(): red=np.maximum(red,g*np.exp(-(np.linalg.norm(Vq-h(b),axis=1)/r)**2))
for i in range(1,6): red=np.maximum(red,.9*np.exp(-(np.linalg.norm(Vq-t(f'finger{i}-3.L'),axis=1)/.011)**2))
for n_,v_ in (('vein',S.L[0]['vein']),('red',red),('cav',cav*.5+.5)):
    at=hi.attributes.new(n_,'FLOAT','POINT');at.data.foreach_set('value',v_.astype(np.float32))
for m,l in zip((hi,lo),S.L):
    P=l['V']+l['N']*l['H'][:,None];m.vertices.foreach_set('co',P.ravel());m.update()
    m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
bpy.data.objects.remove(o)
for m,nm in ((hi,'hi'),(lo,'lo')):
    m.name=nm;q=bpy.data.objects.new(nm,m);bpy.context.collection.objects.link(q)
lo_=bpy.data.objects['lo'];lo_.shape_key_add(name='Basis');sk=lo_.shape_key_add(name='slim');sk.value=0;sk.data.foreach_set('co',Pthin.astype(np.float32).ravel())
np.save('H_hi.npy',S.L[0]['H'])
bpy.ops.wm.save_as_mainfile(filepath=os.getcwd()+'/a4.blend');print('done',time.time()-t0)

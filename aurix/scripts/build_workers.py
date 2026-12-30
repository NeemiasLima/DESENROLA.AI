"""Pipeline dos trabalhadores AURIX.

1. Cria esqueleto + pesos para os dois modelos realistas, que vieram sem rig.
2. Extrai o clipe "walk" do modelo com rig.
3. Transfere a captura de movimento de hammering.glb para o mesmo esqueleto.
4. Gera clipes de trabalho por cinemática inversa, com os pés travados no solo.

Uso: python3 scripts/build_workers.py <originais> <saida>
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pygltflib as G
from gltf_np import acc, qm, world
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components
from scipy.spatial.transform import Rotation as R, Slerp

SRC, OUT = sys.argv[1], sys.argv[2]
BONES = ['Hips','Spine02','Spine01','Spine','neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand',
 'RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase']
PAR = {'Hips':None,'Spine02':'Hips','Spine01':'Spine02','Spine':'Spine01','neck':'Spine','Head':'neck',
 **{s+a:s+b if b not in('Spine','Hips') else b for s in('Left','Right') for a,b in [('Shoulder','Spine'),('Arm','Shoulder'),('ForeArm','Arm'),('Hand','ForeArm'),('UpLeg','Hips'),('Leg','UpLeg'),('Foot','Leg'),('ToeBase','Foot')]}}
IX = {b:i for i,b in enumerate(BONES)}
AIM = {'Spine02':'Spine01','Spine01':'Spine','neck':'Head',**{s+a:s+b for s in('Left','Right') for a,b in [('Shoulder','Arm'),('Arm','ForeArm'),('ForeArm','Hand'),('Hand','HandEnd'),('UpLeg','Leg'),('Leg','Foot'),('Foot','ToeBase')]}}

def unit(v): v=np.asarray(v,float); return v/np.linalg.norm(v)
def fromto(a,b):
    a,b=unit(a),unit(b);c=np.cross(a,b);d=a@b
    if d>1-1e-9:return np.eye(3)
    if d<-1+1e-9:return R.from_rotvec(np.pi*unit(np.cross(a,[1,0,0.1]))).as_matrix()
    return R.from_rotvec(unit(c)*np.arccos(np.clip(d,-1,1))).as_matrix()

# ---------- rig de referência ----------
rig=G.GLTF2().load(f'{SRC}/construction-worker-rigged.glb')
name2=dict((n.name,i) for i,n in enumerate(rig.nodes))
RW=world(rig)
rigP={b:RW[name2[b]][:3,3] for b in BONES}
rigQ={b:RW[name2[b]][:3,:3]/np.linalg.norm(RW[name2[b]][:3,:3],axis=0) for b in BONES}
for s in('Left','Right'): rigP[s+'HandEnd']=rigP[s+'Hand']+rigQ[s+'Hand'][:,1]*.18

def side(d):
    o={}
    for k,v in d.items():
        if k in PAR and (k.startswith('Hips') or k.startswith('Spine') or k in('neck','Head')): o[k]=np.array(v,float)
        else: o['Left'+k]=np.array(v,float); o['Right'+k]=np.array([-v[0],v[1],v[2]],float)
    return o
CHAR={
 'engineer':dict(src='female-construction-worker.glb',h=1.74,J=side({'Hips':(0,.90,-.01),'Spine02':(0,1.02,-.005),'Spine01':(0,1.15,-.01),'Spine':(0,1.28,-.02),'neck':(0,1.43,-.05),'Head':(0,1.52,-.03),
   'Shoulder':(.045,1.365,-.04),'Arm':(.178,1.36,-.05),'ForeArm':(.25,1.115,-.035),'Hand':(.29,.925,.02),'HandEnd':(.285,.75,.05),'UpLeg':(.093,.845,-.01),'Leg':(.13,.475,-.045),'Foot':(.158,.115,-.075),'ToeBase':(.17,.04,.05)})),
 'operator':dict(src='construction-worker-character.glb',h=1.82,J=side({'Hips':(0,.94,-.01),'Spine02':(0,1.06,-.005),'Spine01':(0,1.20,-.01),'Spine':(0,1.335,-.02),'neck':(0,1.49,-.05),'Head':(0,1.585,-.03),
   'Shoulder':(.045,1.43,-.04),'Arm':(.19,1.42,-.055),'ForeArm':(.27,1.17,-.045),'Hand':(.31,.965,.02),'HandEnd':(.305,.77,.05),'UpLeg':(.10,.88,-.01),'Leg':(.148,.495,-.05),'Foot':(.195,.12,-.08),'ToeBase':(.21,.04,.05)})),
}
def restQ(J):
    q={}
    for b in BONES:
        q[b]=rigQ[b]
        if b in AIM and AIM[b] in J and b not in('Spine02','Spine01'): q[b]=fromto(rigP[AIM[b]]-rigP[b],J[AIM[b]]-J[b])@rigQ[b]
    return q
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))

def skin(P,F,J):
    n=len(P);uq,q=np.unique(np.round(P,4),axis=0,return_inverse=True);q=q.ravel();f=q[F];m=len(uq)
    e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]];A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(m,m)).tocsr();A.data[:]=1
    x,y,z=uq.T;W=np.zeros((m,len(BONES)))
    # cadeia do tronco por altura
    ch=['Hips','Spine02','Spine01','Spine','neck','Head'];ys=[J[c][1] for c in ch];T=np.zeros((m,6));T[:,0]=1
    for i in range(1,6):
        w=[.05,.06,.06,.05,.03][i-1];u=ss(ys[i]-w,ys[i]+w,y);T[:,i]=u;T[:,:i]*=(1-u)[:,None]
    arm=np.zeros((m,2));top=J['LeftArm'][1]
    for si,s in enumerate(('Left','Right')):
        sg=1 if s=='Left' else -1
        pit=None
        for yy in np.arange(J['LeftHand'][1]+.05,top,.01):          # sobe até o braço encostar no tronco
            k=np.where(y<yy)[0];c,l=connected_components(A[k][:,k],False);hand=l[np.argmin(np.linalg.norm(uq[k]-J[s+'HandEnd'],axis=1))]
            sel=k[l==hand]
            if np.abs(x[sel]).min()<.12: break
            pit=yy;good=sel
        a=np.zeros(m);a[good]=1
        up=(y>=pit);a[up]=ss(J['LeftArm'][0]-.045,J['LeftArm'][0]+.02,x[up]*sg)
        arm[:,si]=a
        print('  axila',s,round(pit,2),'verts',len(good))
        ax=J[s+'ForeArm']-J[s+'Arm'];t1=((uq-J[s+'ForeArm'])@unit(J[s+'Hand']-J[s+'Arm']));t2=((uq-J[s+'Hand'])@unit(J[s+'HandEnd']-J[s+'ForeArm']))
        w1=ss(-.045,.045,t1);w2=ss(-.03,.03,t2)
        W[:,IX[s+'Arm']]=a*(1-w1);W[:,IX[s+'ForeArm']]=a*w1*(1-w2);W[:,IX[s+'Hand']]=a*w1*w2
    ta=1-arm.sum(1)
    sh=np.zeros(m);
    for s,sg in(('Left',1),('Right',-1)):
        c=ta*ss(.05,.15,x*sg)*ss(top-.12,top+.02,y)*.7*(y<J['neck'][1]);W[:,IX[s+'Shoulder']]=c;sh+=c
    ta=np.clip(ta-sh,0,1);hy=J['LeftUpLeg'][1]
    leg=1-ss(hy-.07,hy+.07,y)
    for s,sg in(('Left',1),('Right',-1)):
        sd=ss(-.012,.012,x*sg);l=leg*sd*ta
        w1=1-ss(J[s+'Leg'][1]-.06,J[s+'Leg'][1]+.06,y);w2=1-ss(J[s+'Foot'][1]-.025,J[s+'Foot'][1]+.035,y);w3=ss(J[s+'ToeBase'][2]-.03,J[s+'ToeBase'][2]+.03,z)*w2
        W[:,IX[s+'UpLeg']]=l*(1-w1);W[:,IX[s+'Leg']]=l*w1*(1-w2);W[:,IX[s+'Foot']]=l*w2*(1-w3);W[:,IX[s+'ToeBase']]=l*w2*w3
    for i,c in enumerate(ch): W[:,IX[c]]=T[:,i]*ta*(1-leg)
    W/=W.sum(1,keepdims=True)
    D=diags(1/np.maximum(A.sum(1).A1 if hasattr(A.sum(1),'A1') else np.asarray(A.sum(1)).ravel(),1))
    head=y>J['Head'][1]+.02
    for _ in range(5):
        W2=.5*W+.5*(D@A@W);W2[head]=W[head];W=W2
    W=W[q];o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True)
    return o.astype(np.uint8),w.astype(np.float32)

def build(name,c):
    g=G.GLTF2().load(f"{SRC}/{c['src']}");p=g.meshes[0].primitives[0];P=acc(g,p.attributes.POSITION).astype(float);F=acc(g,p.indices).ravel().reshape(-1,3).astype(int)
    lo,hi=P[:,1].min(),P[:,1].max();s=c['h']/(hi-lo);P=((P-[0,lo,0])*s).astype(np.float32);J=c['J'];Q=restQ(J)
    print(name,len(P));jo,we=skin(P,F,J)
    blob=bytearray(g.binary_blob());
    def add(a,ct,ty,mm=False,target=None):
        while len(blob)%4: blob.append(0)
        o=len(blob);b=np.ascontiguousarray(a).tobytes();blob.extend(b);g.bufferViews.append(G.BufferView(buffer=0,byteOffset=o,byteLength=len(b),target=target))
        ac=G.Accessor(bufferView=len(g.bufferViews)-1,componentType=ct,count=len(a),type=ty)
        if mm: ac.min=a.min(0).tolist();ac.max=a.max(0).tolist()
        g.accessors.append(ac);return len(g.accessors)-1
    p.attributes.POSITION=add(P,5126,'VEC3',True,34962);p.attributes.JOINTS_0=add(jo,5121,'VEC4',target=34962);p.attributes.WEIGHTS_0=add(we,5126,'VEC4',target=34962)
    ibm=[]
    g.nodes=[G.Node(name='Worker',children=[1,2]),G.Node(name='body',mesh=0,skin=0)]
    for b in BONES:
        M=np.eye(4);M[:3,:3]=Q[b];M[:3,3]=J[b];ibm.append(np.linalg.inv(M).T.astype(np.float32).ravel())
        pr=PAR[b];r=Q[b] if pr is None else Q[pr].T@Q[b];t=J[b] if pr is None else Q[pr].T@(J[b]-J[pr])
        g.nodes.append(G.Node(name=b,translation=[float(v) for v in t],rotation=[float(v) for v in R.from_matrix(r).as_quat()],children=[2+IX[c] for c in BONES if PAR[c]==b] or None))
    g.skins=[G.Skin(joints=[2+i for i in range(len(BONES))],skeleton=2,inverseBindMatrices=add(np.array(ibm),5126,'MAT4'))]
    g.scenes=[G.Scene(nodes=[0])];g.scene=0;g.buffers[0].byteLength=len(blob);g.set_binary_blob(bytes(blob));g.save(f'{OUT}/_{name}.glb')

# ---------- clipes ----------
FPS=30;clips={}
def toLocal(Qw):  # {bone:(n,3,3)} -> (n,b,4)
    n=len(Qw['Hips']);o=np.zeros((n,len(BONES),4))
    for b in BONES:
        r=Qw[b] if PAR[b] is None else np.einsum('nji,njk->nik',Qw[PAR[b]],Qw[b]);q=R.from_matrix(r).as_quat()
        for i in range(1,n):
            if q[i]@q[i-1]<0:q[i]=-q[i]
        o[:,IX[b]]=q
    return o
def loopify(q,h,k):
    """funde os últimos k quadros com o início para fechar o ciclo"""
    n=len(q)-k
    for i in range(k):
        a=ss(0,1,(i+.5)/k)
        for b in range(q.shape[1]):
            x,y=q[n+i,b],q[i,b];y=y if x@y>=0 else -y;v=x*(1-a)+y*a;q[i,b]=v/np.linalg.norm(v)
        h[i]=h[n+i]*(1-a)+h[i]*a
    return q[:n],h[:n]
hipH=rigP['Hips'][1]
def walk():
    an=[a for a in rig.animations if a.name=='walk'][0];ts=np.arange(0,1.0,1/FPS);q=np.zeros((len(ts),len(BONES),4));h=np.zeros((len(ts),3))
    inv={v:k for k,v in name2.items()}
    for c in an.channels:
        b=inv[c.target.node];s=an.samplers[c.sampler];t=acc(rig,s.input).ravel();v=acc(rig,s.output).astype(float)
        if b not in IX:continue
        if c.target.path=='rotation': q[:,IX[b]]=Slerp(t,R.from_quat(v))(np.clip(ts,t[0],t[-1])).as_quat()
        elif c.target.path=='translation' and b=='Hips': h=np.stack([np.interp(ts,t,v[:,i]) for i in range(3)],1)*.01;h=h-[h[:,0].mean(),hipH,h[:,2].mean()]
    clips['walk']=(q,h/hipH)
walk()
def hammer():
    g=G.GLTF2().load(f'{SRC}/hammering.glb');nm={n.name:i for i,n in enumerate(g.nodes)};W0=world(g);an=g.animations[0]
    ch=[(c.target.node,c.target.path,acc(g,an.samplers[c.sampler].input).ravel(),acc(g,an.samplers[c.sampler].output).astype(float)) for c in an.channels]
    T=max(c[2][-1] for c in ch);ts=np.arange(0,T,1/FPS);tr=[]
    pre={}
    for nd,pa,t,v in ch:
        pre[(nd,pa)]=Slerp(t,R.from_quat(v))(np.clip(ts,t[0],t[-1])).as_quat() if pa=='rotation' and len(t)>1 else np.stack([np.interp(ts,t,v[:,i]) for i in range(v.shape[1])],1)
    WT=[world(g,{nd:tuple(pre[(nd,p)][i] if (nd,p) in pre else None for p in('translation','rotation','scale')) for nd in {c[0] for c in ch}}) for i in range(len(ts))]
    M={'Hips':'root','Spine02':'c_spine0','Spine01':'c_spine1','Spine':'c_spine3','neck':'c_neck','Head':'c_head'}
    if 'c_neck' not in nm: print([k for k in nm if 'neck' in k or 'head' in k])
    for s,l in(('Left','l'),('Right','r')): M.update({s+a:l+'_'+b for a,b in [('Shoulder','clavicle'),('Arm','uparm'),('ForeArm','lowarm'),('Hand','wrist'),('UpLeg','upleg'),('Leg','lowleg'),('Foot','foot'),('ToeBase','ball')]})
    DIR={'Shoulder':'uparm','Arm':'lowarm','ForeArm':'wrist','Hand':'middle1','UpLeg':'lowleg','Leg':'foot'}
    rot=lambda m:m[:3,:3]/np.linalg.norm(m[:3,:3],axis=0)
    Qw={}
    for b in BONES:
        j=nm[M[b]];A=np.eye(3);k=b.replace('Left','').replace('Right','')
        if k in DIR and (b.startswith('Left') or b.startswith('Right')):
            pre_=('l_' if b.startswith('Left') else 'r_');A=fromto(rigP[AIM[b]]-rigP[b],W0[nm[pre_+DIR[k]]][:3,3]-W0[j][:3,3])
        r0=rot(W0[j]);Qw[b]=np.stack([rot(w[j])@r0.T@A@rigQ[b] for w in WT])
    root=np.stack([w[nm['root']][:3,3] for w in WT]);feet=np.stack([(w[nm['l_foot']][:3,3]+w[nm['r_foot']][:3,3])/2 for w in WT]);c=feet.mean(0)
    h=(root-[c[0],W0[nm['root']][1,3],c[2]])/W0[nm['root']][1,3]
    # gira para que a frente média do quadril aponte para +Z
    f=np.mean([q[:,2] for q in Qw['Hips']],0);yaw=R.from_euler('y',-np.arctan2(f[0],f[2])).as_matrix();Qw={b:np.einsum('ij,njk->nik',yaw,v) for b,v in Qw.items()};h=h@yaw.T
    q=toLocal(Qw);clips['hammer']=loopify(q,h,15)
    fp=np.stack([w[nm['l_foot']][:3,3] for w in WT]);print('hammer frames',len(ts),'foot drift',np.ptp(fp,0).round(2))
hammer()

# ---------- poses de trabalho por IK ----------
JJ=CHAR['operator']['J'];JQ=restQ(JJ);H0=JJ['Hips'][1]
loc={b:(JJ[b] if PAR[b] is None else JQ[PAR[b]].T@(JJ[b]-JJ[PAR[b]])) for b in BONES}
rx=lambda a:R.from_euler('x',a,degrees=True).as_matrix()
E=lambda x=0,y=0,z=0:R.from_euler('yxz',[y,x,z],degrees=True).as_matrix()
def ik(a,tgt,l1,l2,pole):
    d=tgt-a;L=np.linalg.norm(d);L=min(L,(l1+l2)*.995);u=unit(d);x=(l1*l1-l2*l2+L*L)/(2*L);h=np.sqrt(max(l1*l1-x*x,0));p=np.asarray(pole,float);p=unit(p-u*(p@u));return a+u*x+p*h,a+u*L
def solve(hip,hipR,sp,neck,head,LH,RH,LHd,RHd,LF,RF,LFr=0,RFr=0,lp=(.3,-.3,-1),rp=(-.3,-.3,-1),kneeL=(.15,0,1),kneeR=(-.15,0,1)):
    Q={};P={};Q['Hips']=hipR@JQ['Hips'];P['Hips']=np.array(hip,float)
    def put(b): P[b]=P[PAR[b]]+Q[PAR[b]]@loc[b]
    acc_=hipR
    for b,e in zip(('Spine02','Spine01','Spine','neck','Head'),(sp,sp,sp,neck,head)): put(b);acc_=acc_@e;Q[b]=acc_@JQ[b]
    chest=Q['Spine']@JQ['Spine'].T
    for s,H,Hd,pl in(('Left',LH,LHd,lp),('Right',RH,RHd,rp)):
        put(s+'Shoulder');Q[s+'Shoulder']=chest@JQ[s+'Shoulder'];put(s+'Arm')
        l1=np.linalg.norm(loc[s+'ForeArm']);l2=np.linalg.norm(loc[s+'Hand']);H=np.array(H,float);el,wr=ik(P[s+'Arm'],H,l1,l2,chest@np.array(pl,float))
        Q[s+'Arm']=fromto(chest@JQ[s+'Arm'][:,1],el-P[s+'Arm'])@chest@JQ[s+'Arm'];put(s+'ForeArm')
        Q[s+'ForeArm']=fromto(Q[s+'Arm']@JQ[s+'Arm'].T@JQ[s+'ForeArm'][:,1],wr-P[s+'ForeArm'])@Q[s+'Arm']@JQ[s+'Arm'].T@JQ[s+'ForeArm'];put(s+'Hand')
        b=Q[s+'ForeArm']@JQ[s+'ForeArm'].T@JQ[s+'Hand'];Q[s+'Hand']=b if Hd is None else fromto(b[:,1],chest@np.array(Hd,float))@b
    for s,Fo,Fr,kp in(('Left',LF,LFr,kneeL),('Right',RF,RFr,kneeR)):
        put(s+'UpLeg');l1=np.linalg.norm(loc[s+'Leg']);l2=np.linalg.norm(loc[s+'Foot']);kn,an=ik(P[s+'UpLeg'],np.array(Fo,float),l1,l2,hipR@np.array(kp,float))
        Q[s+'UpLeg']=fromto(hipR@JQ[s+'UpLeg'][:,1],kn-P[s+'UpLeg'])@hipR@JQ[s+'UpLeg'];put(s+'Leg')
        b=Q[s+'UpLeg']@JQ[s+'UpLeg'].T@JQ[s+'Leg'];Q[s+'Leg']=fromto(b[:,1],an-P[s+'Leg'])@b;put(s+'Foot')
        fr=np.eye(3) if not isinstance(Fr,np.ndarray) else Fr;Q[s+'Foot']=fr@JQ[s+'Foot'];put(s+'ToeBase');Q[s+'ToeBase']=(fr if not isinstance(Fr,np.ndarray) else np.eye(3))@JQ[s+'ToeBase']
    return Q,P
def author(name,T,fn):
    n=int(T*FPS);fr=[fn(i/n) for i in range(n)];Qw={b:np.stack([f[0][b] for f in fr]) for b in BONES};h=np.stack([f[1]['Hips'] for f in fr])-[0,H0,0];clips[name]=(toLocal(Qw),h/H0)
w=lambda t,k,ph=0:np.sin(2*np.pi*(k*t+ph))
def bump(t,a,b,s=.05): return float(ss(a,a+s,t)*(1-ss(b-s,b,t)))
fy=JJ['LeftFoot'][1];FL=np.array([.13,fy,-.03]);FR=np.array([-.15,fy,-.10])
hip=lambda t,dy=-.012,k=1:np.array([.018*w(t,1),H0+dy+.004*w(t,3*k),-.015+.008*w(t,2)])
def inspect(t):   # tablet na mão esquerda, olha a obra e volta à tela
    up=bump(t,.38,.72,.09);H=hip(t);c=np.array([H[0],0,H[2]])
    tap=.018*max(0,w(t,9))*(1-up)
    return solve(H,E(0,3*w(t,1)),E(2.2+.4*w(t,3)-1.2*up),E(10-9*up,7*up),E(16-30*up,14*up+3*w(t,2)),c+[.10,1.17,.33],c+[-.07+.02*w(t,4)-.05*up,1.235-tap-.16*up,.36-tap-.03*up],(-.45,.12,.9),(.42,.05,.9),FL,FR)
author('inspect',9,inspect)
def direct(t):    # aponta para a estrutura e orienta a equipe
    p=bump(t,.12,.52,.07);H=hip(t,-.01);c=np.array([H[0],0,H[2]]);rest=np.array([-.25,1.10,.24]);pt=np.array([-.36,1.60+.012*w(t,5),.46]);
    lean=E(-1.5*p,-5*p)
    return solve(H,E(0,-3*p),lean,E(-3*p,-6*p),E(-8*p+4*(1-p),-8*p+18*(1-p)*(.5+.5*w(t,1))),c+[.255,1.02,.04],c+rest*(1-p)+pt*p+[0,.02*w(t,4)*(1-p),0],(-.6,-.5,.35),(-.25*p+.3*(1-p),.35*p+.2,1),FL,FR,lp=(1,-.1,-.7))
author('direct',8,direct)
def survey(t):    # mãos na cintura, avalia a altura
    H=hip(t,-.008);c=np.array([H[0],0,H[2]]);g=bump(t,.2,.62,.12)
    return solve(H,E(0,2*w(t,1)),E(-.8-1.4*g),E(-7*g,8*w(t,1)),E(-12*g+2,12*w(t,1,.1)),c+[.235,1.03,.05],c+[-.235,1.03,.05],(-.55,-.5,.5),(.55,-.5,.5),FL+[.02,0,.02],FR,lp=(1,0,-.45),rp=(-1,0,-.45))
author('survey',10,survey)
def overhead(t):  # aparafusa elemento acima da cabeça
    H=hip(t,-.02);c=np.array([H[0],0,H[2]]);v=.006*w(t,40)*bump(t,.15,.7);push=.03*bump(t,.15,.7,.1)
    return solve(H,E(-2,-4),E(-3.5),E(-12),E(-20,2*w(t,1)),c+[.13+.01*w(t,2),1.80,.34],c+[-.10+v,1.79+push+v,.33],(-.2,.9,.4),(.1,1,.25),FL+[.03,0,.08],FR,lp=(.9,-.5,.2),rp=(-.9,-.5,.2))
author('overhead',6,overhead)
def kneel(t):     # joelho direito no chão, trabalha baixo
    H=np.array([.01*w(t,1),.50+.006*w(t,2),-.10+.01*w(t,1)]);v=.03*w(t,6)*bump(t,.1,.8)
    toe=E(62)
    return solve(H,E(8,-4),E(7+.8*w(t,2)),E(10),E(12+3*w(t,1),4*w(t,1)),[.13+.01*w(t,1),.40,.42],[-.12+v*.4,.36+abs(v),.44+v],(-.2,-.75,.65),(.2,-.75,.65),[.15,fy,.24],[-.12,.115,-.50],0,toe,kneeL=(.25,.3,1),kneeR=(-.1,-1,.5),lp=(.8,-.1,-.6),rp=(-.8,-.1,-.6))
author('kneel',6,kneel)

if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for n,c in CHAR.items(): build(n,c)
    hd={'fps':FPS,'bones':BONES,'clips':[]};buf=[];o=0
    for k,(q,h) in clips.items():
        a=np.r_[np.round(q.reshape(-1)*32767),np.round(np.clip(h.reshape(-1),-1,1)*32767)].astype(np.int16);hd['clips'].append({'name':k,'frames':len(q),'offset':o});o+=len(a);buf.append(a)
    np.concatenate(buf).tofile(f'{OUT}/clips.bin');json.dump(hd,open(f'{OUT}/clips.json','w'));print({k:len(v[0]) for k,v in clips.items()},o*2/1000,'kB')
    # velocidade do passo: pé de apoio parado no mundo
    q,h=clips['walk'];ys=[];zs=[]
    for i in range(len(q)):
        Q={};P={}
        for b in BONES:
            r=R.from_quat(q[i,IX[b]]).as_matrix()
            if PAR[b] is None:Q[b]=r;P[b]=JJ['Hips']+h[i]*H0
            else:Q[b]=Q[PAR[b]]@r;P[b]=P[PAR[b]]+Q[PAR[b]]@loc[b]
        ys.append([P['LeftToeBase'][1],P['RightToeBase'][1]]);zs.append([P['LeftToeBase'][2],P['RightToeBase'][2]])
    ys=np.array(ys);zs=np.array(zs);v=-np.diff(zs,axis=0)*FPS;st=ys[:-1]<ys.min(0)+.02;print('velocidade de caminhada m/s',np.median(v[st]).round(3))

from pose import *
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
PJ=json.load(open('pjoints.json'))
h=lambda b:np.array(PJ[b][0]); t=lambda b:np.array(PJ[b][1])
def axis_pts():
    return np.array([h('upperarm01.L')+np.array([-.2,0,.0]),h('upperarm01.L'),h('upperarm02.L'),h('lowerarm01.L'),h('lowerarm02.L'),h('wrist.L'),h('finger3-1.L')])
def bulk(X):
    A=axis_pts();x=X[:,0]
    k=np.interp(x,[-.08,.0,.06,.13,.20,.235,.29,.36,.45,.5],[1.04,1.20,1.50,1.72,1.42,1.26,1.50,1.38,1.15,1.05])
    # smooth the piecewise curve
    xs=np.linspace(-.3,.8,1101);ks=np.interp(xs,[-.08,.0,.06,.13,.20,.235,.29,.36,.45,.5],[1.04,1.20,1.50,1.72,1.42,1.26,1.50,1.38,1.15,1.05])
    g=np.exp(-.5*(np.arange(-60,61)/18)**2);ks=np.convolve(np.pad(ks,60,'edge'),g/g.sum(),'valid');k=np.interp(x,xs,ks)
    c=np.stack([x,np.interp(x,A[:,0],A[:,1]),np.interp(x,A[:,0],A[:,2])],1)
    r=np.linalg.norm(X-c,axis=1);lim=1-np.clip((r-.085)/.05,0,1)   # leave torso scrap alone
    return c+(X-c)*(1+(k-1)*lim)[:,None]
def catmull(P,step=.0008):
    P=np.array(P,float)
    if len(P)==2: P=np.array([P[0],P.mean(0),P[1]])
    Q=np.r_[[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]];out=[]
    for i in range(1,len(Q)-2):
        n=max(4,int(np.linalg.norm(Q[i+1]-Q[i])/step));u=np.linspace(0,1,n,endpoint=False)[:,None]
        a,b,c,d=Q[i-1],Q[i],Q[i+1],Q[i+2]
        out.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u**2+(3*b-a-3*c+d)*u**3))
    return np.concatenate(out+[P[-1:]])
rng=np.random.default_rng(7)
def wiggle(n,step,amp,wl):
    m=int(n*step/wl)+3;k=rng.normal(size=m);u=np.linspace(0,m-1.001,n);i=u.astype(int);f=u-i;f=f*f*(3-2*f)
    return amp*(k[i]*(1-f)+k[np.minimum(i+1,m-1)]*f)
class Sc:
    def __init__(s,V,F,N):
        s.V=V;s.N=N;s.bvh=BVHTree.FromPolygons(V[1].tolist(),F.tolist()) if isinstance(V,tuple) else None
VIEWS={'F':(0,-1,0),'T':(0,0,1),'B':(0,0,-1),'K':(0,1,0)}
class Sculpt:
    def __init__(s,Vg,Fg,layers):
        """Vg,Fg guide mesh for projection; layers: list of dict(V,N,H,fine)"""
        s.bvh=BVHTree.FromPolygons(Vg.tolist(),[tuple(f) for f in Fg]);s.L=layers
        for l in s.L: l['H']=np.zeros(len(l['V']));l['T']=cKDTree(l['V']);l['vein']=np.zeros(len(l['V']))
    def proj(s,view,P2):
        d=np.array(VIEWS[view],float);out=[]
        for a,b in P2:
            o=np.array([a,-1,b]) if view=='F' else np.array([a,1,b]) if view=='K' else np.array([a,b,1 if view=='T' else -1.])
            r=s.bvh.ray_cast(Vector(o),Vector(-d),3)
            if r[0] is not None: out.append((np.array(r[0]),np.array(r[1])))
        return out
    def near(s,P3):
        out=[]
        for p in P3:
            r=s.bvh.find_nearest(Vector(p));out.append((np.array(r[0]),np.array(r[1])))
        return out
    def stroke(s,view,pts,w,amp,taper=(.25,.25),prof='g',wig=0,wl=.02,wend=None,fine=None,p3=False):
        if p3: C=catmull(pts,min(.0012,w*.3));pr=s.near(C)
        else:
            stp=min(.0012,w*.3);C=catmull(pts,stp)
            if wig: 
                tn=np.gradient(C,axis=0);tn/=np.linalg.norm(tn,axis=1)[:,None]+1e-9
                C=C+np.stack([-tn[:,1],tn[:,0]],1)*wiggle(len(C),stp,wig,wl)[:,None]
            pr=s.proj(view,C)
        if len(pr)<3: return
        P=np.array([a for a,b in pr]);Nn=np.array([b for a,b in pr])
        k=max(1,min(len(P)//6,int(.0035/max(np.linalg.norm(np.diff(P,axis=0),axis=1).mean(),1e-5))))
        if k>1:
            g=np.hanning(2*k+3)[1:-1];g/=g.sum();P=np.stack([np.convolve(np.pad(P[:,i],k,'edge'),g,'valid') for i in range(3)],1)
            Nn=np.stack([np.convolve(np.pad(Nn[:,i],k,'edge'),g,'valid') for i in range(3)],1);Nn/=np.linalg.norm(Nn,axis=1)[:,None]
        u=np.linspace(0,1,len(P))
        sm=lambda x:x*x*(3-2*x)
        tp=sm(np.clip(u/max(taper[0],1e-3),0,1))*sm(np.clip((1-u)/max(taper[1],1e-3),0,1))
        ww=np.interp(u,[0,1],[w,wend or w]);kt=cKDTree(P)
        rad=ww.max()*(3 if prof=='g' else 5)
        if fine is None: fine=w<.0035
        for l in s.L:
            if fine and not l['fine']: continue
            cand=np.unique(np.concatenate(l['T'].query_ball_point(P[::max(1,int(rad/2/max(np.linalg.norm(np.diff(P,axis=0),axis=1).mean(),1e-5)))],rad*1.15)).astype(int)) if True else None
            if len(cand)==0: continue
            d,i=kt.query(l['V'][cand])
            if prof=='g': f=np.exp(-(d/ww[i])**2)
            elif prof=='v': f=np.exp(-(d/ww[i])**2)*(1)       # vein
            else: f=1/(1+(d/ww[i])**2)**1.5                    # groove with sharp floor
            al=np.clip(((l['N'][cand]*Nn[i]).sum(1)-.05)/.5,0,1)
            l['H'][cand]+=amp*f*tp[i]*al
            if prof=='v': l['vein'][cand]=np.maximum(l['vein'][cand],np.exp(-(d/(ww[i]*1.5))**2)*tp[i]*al)
MM=.001
def features(S):
    st=S.stroke
    # ---------- deltoid / pectoral
    st('F',[(-.05,.055),(.0,.035),(.04,-.0),(.055,-.045)],.007,-4.5*MM,prof='s')           # delto-pectoral line
    st('F',[(.055,-.03),(.075,.0),(.10,.018),(.125,.026)],.006,-4.6*MM,prof='s')           # deltoid / biceps
    st('F',[(-.02,.055),(.03,.035),(.075,.02)],.018,4*MM)
    st('T',[(.0,-.02),(.06,-.005),(.115,.01)],.016,3.5*MM)
    st('T',[(-.02,.035),(.05,.03),(.12,.025)],.014,3*MM)
    st('T',[(-.03,.01),(.03,.014),(.09,.016)],.0035,-1.3*MM,prof='s')                        # deltoid fibres
    st('T',[(-.02,-.005),(.03,-.004),(.08,.006)],.003,-1.0*MM,prof='s')
    # ---------- biceps
    st('F',[(.085,-.006),(.135,-.012),(.18,-.022)],.021,8*MM,(.45,.45))
    st('F',[(.075,-.012),(.12,-.012),(.165,-.02)],.0045,-1.5*MM,(.4,.4),'s')                 # long/short head split
    st('F',[(.06,-.040),(.10,-.045),(.15,-.049),(.205,-.054)],.0065,-7*MM,(.2,.25),'s')     # medial bicipital groove
    st('F',[(.185,-.022),(.215,-.034),(.238,-.046)],.0055,3.4*MM,(.35,.35))                  # biceps tendon
    st('F',[(.205,-.052),(.232,-.062)],.009,-3.2*MM,(.4,.4))                                 # cubital hollow
    st('F',[(.198,-.010),(.222,-.022),(.245,-.034)],.0065,-3.6*MM,(.35,.35),'s')             # biceps / brachioradialis
    # ---------- triceps + brachialis
    st('F',[(.07,-.075),(.115,-.082),(.16,-.082)],.018,6.5*MM,(.45,.45))
    st('F',[(.09,-.064),(.14,-.068),(.19,-.070)],.0045,-3.2*MM,(.35,.35),'s')
    st('F',[(.15,-.062),(.185,-.065),(.21,-.070)],.008,2.6*MM,(.4,.4))
    st('B',[(.07,.01),(.12,.012),(.17,.012)],.0055,-3.6*MM,(.35,.35),'s')
    st('B',[(.07,.035),(.12,.04),(.16,.035)],.016,5*MM,(.4,.4))
    st('F',[(.200,-.083),(.226,-.087)],.012,1.6*MM,(.45,.45))                               # medial epicondyle
    # ---------- forearm
    st('F',[(.205,-.006),(.255,-.022),(.32,-.036),(.38,-.050)],.0135,6.5*MM,(.4,.5))         # brachioradialis
    st('F',[(.235,-.052),(.28,-.060),(.34,-.068),(.42,-.076),(.47,-.080)],.0055,-5*MM,(.25,.5),'s')  # BR / flexors
    st('F',[(.235,-.076),(.29,-.090),(.35,-.094)],.0145,5*MM,(.45,.5))                       # flexor mass
    st('F',[(.24,-.070),(.29,-.079),(.35,-.086),(.42,-.087)],.0040,-2.8*MM,(.3,.45),'s')     # FCR / palmaris
    st('F',[(.245,-.086),(.30,-.099),(.36,-.102),(.43,-.093)],.0040,-2.6*MM,(.3,.45),'s')
    st('F',[(.385,-.079),(.44,-.083),(.505,-.092)],.0030,2.3*MM,(.3,.25),fine=False)         # FCR tendon
    st('F',[(.39,-.088),(.45,-.090),(.505,-.098)],.0024,1.7*MM,(.3,.25))                     # palmaris tendon
    st('F',[(.385,-.055),(.44,-.066),(.49,-.077),(.53,-.098)],.0055,2.2*MM,(.4,.3))          # APL / EPB
    st('F',[(.40,-.050),(.45,-.060),(.50,-.072)],.0032,-1.5*MM,(.35,.35),'s')
    st('T',[(.215,.012),(.27,.016),(.34,.008),(.42,-.006)],.0045,-4*MM,(.25,.4),'s')         # BR/ECRL | ED
    st('T',[(.24,.030),(.30,.034),(.37,.024)],.011,4.5*MM,(.4,.45))                          # extensor digitorum
    st('T',[(.24,.046),(.30,.049),(.37,.036),(.45,.012)],.0042,-3.4*MM,(.3,.4),'s')
    st('T',[(.36,.014),(.42,.004),(.50,-.004)],.0030,1.5*MM,(.35,.3))
    # ulnar head
    st('T',[(.472,.006),(.494,.004)],.0105,2.4*MM,(.45,.45))
    # muscle striation, very soft
    for a in np.linspace(-.004,-.036,6): st('F',[(.085,a+.004),(.13,a),(.175,a-.012)],.0016,rng.uniform(-.35,-.15)*MM,(.4,.4),'s',.0006,.02)
    for a in np.linspace(-.015,-.045,6): st('F',[(.24,a),(.30,a-.018),(.36,a-.026)],.0016,rng.uniform(-.4,-.2)*MM,(.4,.4),'s',.0006,.02)
    for a in np.linspace(-.07,-.1,6): st('F',[(.25,a),(.30,a-.008),(.36,a-.006)],.0015,rng.uniform(-.35,-.2)*MM,(.4,.4),'s',.0006,.02)
    # ---------- hand: extensor tendons + interossei
    w0=h('wrist.L');dors=None
    K=[h(f'finger{k}-1.L') for k in range(2,6)]
    up=np.cross(K[0]-K[3],K[1]-w0);up/=np.linalg.norm(up);up*=np.sign(up[2])
    for k,(p,am) in enumerate(zip(K,[1.7,2.0,1.8,1.3])):
        s0=w0+.35*(p-K[1])+up*.02+np.array([.012,0,0]);m=(s0+p+up*.02)/2
        st(None,[s0,m,p+up*.018-np.array([.006,0,0])],.0034,am*.8*MM,(.35,.2),fine=False,p3=True)
        st(None,[p+up*.02-np.array([.005,0,0]),p+up*.02+np.array([.004,0,0])],.0072,1.5*MM,(.45,.45),p3=True)  # knuckle
    for a,b in zip(K[:-1],K[1:]):
        p=(a+b)/2;st(None,[p*.35+w0*.65+up*.02,p*.7+w0*.3+up*.02,p+up*.015],.0062,-1.5*MM,(.4,.4),p3=True)
    st('F',[(.555,-.118),(.578,-.126),(.60,-.133)],.0095,3.6*MM,(.45,.45))                   # 1st dorsal interosseous
    st('F',[(.525,-.112),(.545,-.130),(.565,-.140)],.0032,1.5*MM,(.35,.35))                   # EPL tendon
    st('F',[(.51,-.088),(.53,-.094)],.0055,-1.6*MM,(.45,.45))                                # snuffbox
    # ---------- veins
    def vein(v,pts,w,a,tp=(.12,.12)): st(v,pts,w*1.30,a*.62*MM,tp,'v',.0012,.018,fine=False if w>.0021 else True)
    vein('F',[(.52,-.083),(.47,-.066),(.42,-.056),(.36,-.046),(.30,-.042),(.255,-.036),(.225,-.018),(.18,-.004),(.13,.008),(.085,.012)],.0023,1.9)
    vein('F',[(.49,-.094),(.44,-.080),(.39,-.081),(.34,-.076),(.29,-.069),(.25,-.058)],.0021,1.6)
    vein('F',[(.255,-.037),(.24,-.050),(.215,-.060),(.18,-.055),(.13,-.052),(.08,-.046)],.0022,1.7)
    vein('F',[(.42,-.056),(.395,-.066),(.375,-.080)],.0017,1.2)
    vein('F',[(.34,-.076),(.325,-.090),(.29,-.098),(.26,-.092)],.0017,1.2)
    vein('F',[(.30,-.042),(.32,-.056),(.355,-.064)],.0015,1.0)
    vein('F',[(.18,-.004),(.165,-.018),(.14,-.024),(.11,-.022)],.0016,1.1)
    vein('T',[(.50,-.018),(.45,-.012),(.39,-.004),(.34,.004),(.28,.008)],.0019,1.4)
    vein('T',[(.43,-.008),(.40,.012),(.35,.028),(.30,.036)],.0017,1.2)
    Kd=[p+up*.02 for p in K]
    def v3(P,w,a): st(None,P,w*1.35,a*.62*MM,(.25,.25),'v',p3=True,fine=False if w>.0019 else True)
    wd=w0+up*.02
    v3([(Kd[0]+Kd[1])/2,(Kd[0]+Kd[1])/2*.6+wd*.4+[0,-.004,0],wd*.7+Kd[0]*.3+[0,-.006,0],wd+[-.01,-.014,0]],.0020,1.6)
    v3([(Kd[1]+Kd[2])/2,(Kd[1]+Kd[2])/2*.62+wd*.38,wd*.72+Kd[0]*.28+[0,-.003,0]],.0019,1.4)
    v3([(Kd[2]+Kd[3])/2,(Kd[2]+Kd[3])/2*.6+wd*.4+[0,.003,0],wd*.7+Kd[2]*.3,wd+[-.012,.002,0]],.0019,1.4)
    v3([Kd[0]+[-.012,-.01,-.008],Kd[0]*.6+wd*.4+[0,-.012,-.008],wd*.7+Kd[0]*.3+[0,-.006,0]],.0016,1.2)
    # ---------- finger joint folds
    for k in range(1,6):
        for j,(sp,n,dp) in {3:(.0016,5,.34)}.items() if k==1 else {2:(.0017,6,.30),3:(.0013,4,.2)}.items():
            b=f'finger{k}-{j}.L';p=h(b);d=t(b)-p;d/=np.linalg.norm(d)
            prev=h(f'finger{k}-{j-1}.L');dp0=(p-prev)/np.linalg.norm(p-prev)
            ax=np.cross(dp0,d)
            if np.linalg.norm(ax)<.05 or k in(2,): ax=(K[0]-K[3]) if k>1 else np.array([.3,.9,.2])
            ax=ax-d*np.dot(ax,d);ax/=np.linalg.norm(ax);dm=(d+dp0);dm/=np.linalg.norm(dm);dor=np.cross(ax,dm)
            c0=(np.dot(dor,up)>0) or k==1;dor=dor if c0 else -dor
            for q in range(n):
                o=(q-(n-1)/2)*sp*(1+.15*rng.normal());cur=.9*(o)
                pts=[p+dm*(o+cur*.5*abs(e)**2*(1 if o>0 else 1))+ax*e*.0075+dor*.010*(1-.35*e*e) for e in (-1,-.5,0,.5,1)]
                st(None,pts,.00055,-dp*MM*rng.uniform(.7,1.2),(.3,.3),'s',p3=True,fine=True)
            for q in (-1,1) if j==2 else (0,):   # palmar flexion creases
                pts=[p+dm*(q*.0009)+ax*e*.008-dor*.010*(1-.3*e*e) for e in (-1,-.5,0,.5,1)]
                st(None,pts,.0008,-.7*MM,(.2,.2),'s',p3=True,fine=True)
    # wrist + elbow folds
    for x,a in [(.508,.5),(.513,.35)]: st('F',[(x,-.080),(x+.002,-.094),(x+.001,-.106)],.0008,-a*MM,(.3,.3),'s',.0004,.01,fine=True)
    for x,a in [(.226,.8),(.233,.5),(.219,.4)]: st('F',[(x-.006,-.020),(x,-.036),(x+.003,-.054),(x+.001,-.068)],.0011,-a*MM,(.35,.35),'s',.0007,.012,fine=True)

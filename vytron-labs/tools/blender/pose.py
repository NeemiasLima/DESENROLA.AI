from common import *
J=json.load(open('joints.json'))
def nz(v): v=np.asarray(v,float);return v/np.linalg.norm(v)
def frame(d,s):
    d=nz(d);s=np.asarray(s,float);s=nz(s-d*np.dot(s,d));return np.stack([d,s,np.cross(d,s)],1)
def rot(ax,deg):
    return np.array(Matrix.Rotation(math.radians(deg),3,Vector(nz(ax))))
H={b:np.array(J[b][0]) for b in J};T={b:np.array(J[b][1]) for b in J}
D0=lambda b:nz(T[b]-H[b])
# rest landmarks
he=nz(np.cross(D0('upperarm02.L'),D0('lowerarm01.L')))
hd0=nz(H['finger3-1.L']-H['wrist.L'])
kn0=nz(H['finger2-1.L']-H['finger5-1.L'])      # pinky->index
pn0=nz(np.cross(hd0,kn0))                      # +/- palm normal
# palm side = where fingers curl to
if np.dot(pn0,D0('finger3-3.L')-D0('finger3-1.L'))<0: pn0=-pn0
def targets(p):
    """p: dict of pose params -> global rotation per bone"""
    Rg={}
    u=nz(p['upper']);f=nz(p['fore'])
    hinge=nz(np.cross(u,f))
    Ru=frame(u,hinge)@frame(D0('upperarm02.L'),he).T
    for b in ['clavicle.L','shoulder01.L']: Rg[b]=np.array(Quaternion().slerp(Matrix(Ru.tolist()).to_quaternion(),p.get('sh',.75)).to_matrix())
    Rg['upperarm01.L']=np.array(Quaternion().slerp(Matrix(Ru.tolist()).to_quaternion(),1).to_matrix());Rg['upperarm02.L']=Ru
    Rf0=frame(f,hinge)@frame(D0('lowerarm01.L'),he).T   # no pronation change
    Rh=frame(p['hand'],p['palm'])@frame(hd0,pn0).T
    # twist between forearm-neutral and hand about forearm axis
    q=Matrix((Rh@Rf0.T).tolist()).to_quaternion();ax=Vector(f)
    tw=2*math.degrees(math.atan2(Vector((q.x,q.y,q.z)).dot(ax),q.w));tw=(tw+180)%360-180
    Rg['_tw']=tw
    Rg['lowerarm01.L']=rot(f,tw*.3)@Rf0;Rg['lowerarm02.L']=rot(f,tw*.78)@Rf0;Rg['wrist.L']=Rh
    for i in range(1,5): Rg[f'metacarpal{i}.L']=rot(Rh@hd0,p['cup'][i-1])@Rh
    for k in range(1,6):
        fl=p['fing'][k-1];par=Rh if k==1 else Rg[f'metacarpal{k-1}.L']
        for s in range(1,4):
            b=f'finger{k}-{s}.L'
            if k==1:
                # thumb hinge from its own curl plane
                t=nz(np.cross(D0('finger1-2.L'),D0('finger1-3.L')))
                R=par@rot(t,fl[s])
                if s==1: R=par@rot(hd0,p['thumb'][0])@rot(pn0,p['thumb'][1])@rot(t,fl[s])
            else:
                fax=nz(np.cross(hd0,pn0))              # flex axis: hand dir -> palm normal
                R=par@rot(fax,fl[s]) if s>1 else par@rot(pn0,fl[0])@rot(fax,fl[1])
            Rg[b]=R;par=R
    return Rg
def fk(Rg,root):
    """returns head positions + 4x4 global deform per bone"""
    P={};order=[b for b in J if b.startswith('clav')]
    M={}
    todo=list(J);done=set()
    while todo:
        for b in list(todo):
            pr=J[b][2]
            if pr in J and pr not in done: continue
            R=Rg[b]
            if pr not in J: pos=np.array(root)
            else: pos=M[pr][:3,:3]@H[b]+M[pr][:3,3]
            m=np.eye(4);m[:3,:3]=R;m[:3,3]=pos-R@H[b];M[b]=m;P[b]=pos;done.add(b);todo.remove(b)
    return M,P
POINT=dict(upper=(.955,.12,-.2),fore=(.975,-.19,.0),hand=(.955,-.03,-.27),palm=(-.24,.50,-.83),
  cup=[0,2,5,9],sh=.75,
  fing=[(0,6,18,20),(-3,-24,-8,-4),(1,34,26,16),(5,44,30,18),(9,50,32,18)],thumb=(14,-10))
def load_joints(f):
    """switch the module to another body (same skeleton, other proportions)"""
    global H,T,he,hd0,kn0,pn0
    J.clear();J.update(json.load(open(f)));H={b:np.array(J[b][0]) for b in J};T={b:np.array(J[b][1]) for b in J}
    he=nz(np.cross(D0('upperarm02.L'),D0('lowerarm01.L')));hd0=nz(H['finger3-1.L']-H['wrist.L']);kn0=nz(H['finger2-1.L']-H['finger5-1.L']);pn0=nz(np.cross(hd0,kn0))
    if np.dot(pn0,D0('finger3-3.L')-D0('finger3-1.L'))<0: pn0=-pn0
def skin(V,W,M):
    n=len(V);out=np.zeros((n,3));tot=np.zeros(n);Vh=np.c_[V,np.ones(n)]
    for b,w in W.items():
        out+=w[:,None]*(Vh@M[b].T)[:,:3];tot+=w
    return out/tot[:,None]

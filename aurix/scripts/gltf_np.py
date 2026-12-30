import numpy as np,pygltflib as G
def acc(g,i):
    a=g.accessors[i];bv=g.bufferViews[a.bufferView];b=g.binary_blob()
    dt={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8,5122:np.int16,5120:np.int8}[a.componentType];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a.type]
    o=(bv.byteOffset or 0)+(a.byteOffset or 0);st=bv.byteStride or dt().itemsize*n
    return np.lib.stride_tricks.as_strided(np.frombuffer(b,np.uint8)[o:],shape=(a.count,dt().itemsize*n),strides=(st,1)).copy().view(dt).reshape(a.count,n)
def qm(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def world(g,over=None):
    par={c:i for i,n in enumerate(g.nodes) for c in (n.children or [])};W={}
    def f(i):
        if i in W:return W[i]
        n=g.nodes[i];M=np.eye(4)
        if n.matrix: M=np.array(n.matrix).reshape(4,4).T
        else:
            t,r,s=(over or {}).get(i,(None,None,None))
            t=t if t is not None else (n.translation or [0,0,0]);r=r if r is not None else (n.rotation or [0,0,0,1]);s=s if s is not None else (n.scale or [1,1,1])
            M[:3,:3]=qm(r)*np.array(s);M[:3,3]=t
        W[i]=(f(par[i])@M) if i in par else M;return W[i]
    for i in range(len(g.nodes)):f(i)
    return W

import pose
from pose import *
V,UV,F,FT=body(True);r,w=rig();G=cubes()
json.dump({b:(jpos(r[b]['head'],V,G).tolist(),jpos(r[b]['tail'],V,G).tolist(),r[b]['parent'],r[b]['roll']) for b in J},open('joints_thin.json','w'))
used=np.load('arm_base.npz')['used'];z=np.load('posed.npz');W={k[2:]:z[k] for k in z.files if k.startswith('W_')}
tipM=np.array(json.load(open('pjoints.json'))['finger2-3.L'][1])
pose.load_joints('joints_thin.json');M,P=pose.fk(pose.targets(pose.POINT),(0,0,0));X=pose.skin(V[used],W,M)
tip=(M['finger2-3.L']@np.r_[pose.T['finger2-3.L'],1])[:3];X+=tipM-tip
np.save('cage_thin.npy',X);print('thin ok',X.min(0),X.max(0))

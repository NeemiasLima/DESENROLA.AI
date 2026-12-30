from w_common import *
import time,sys;t0=time.time();reset()
R=[rock(i) for i in range(1,7)];mat=rockmat('r',(.03,.05,.10),(.07,.11,.19),topc=(.55,.74,1),top=1,rough=.55,topn=.05)
for m in R: m.materials.append(mat)
ice=crystal('ice',(.62,.82,1),.8,.10);Sh=[shard(i) for i in range(6)];I=[icicle(i) for i in range(6)]
for m in Sh+I: m.materials.append(ice)
def edge(a): 
    n=.10*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,3.)))+.05*noise.noise(Vector((math.cos(a)*6,math.sin(a)*6,1.)))
    return (1.02+n)*math.cos(a),(.74+n)*math.sin(a)
for ring in range(7):
    N=26+ring*7
    for i in range(N):
        a=2*math.pi*(i+rg.uniform(-.4,.4))/N;x,z=edge(a);s=rg.uniform(.17,.30)*(1+.22*ring);k=1+(s*.85+ring*.24)/max(.75,math.hypot(x,z))
        put(R[rg.integers(6)],(x*k,.35-ring*.10+rg.uniform(-.12,.12),z*k),(s*rg.uniform(.8,1.3),s,s*rg.uniform(.8,1.3)))
for i in range(34):
    a=rg.uniform(0,2*math.pi);x,z=edge(a);k=1.06+rg.uniform(0,.55);s=rg.uniform(.10,.30);sgn=rg.uniform(-.7,.7)
    put(Sh[rg.integers(6)],(x*k,-.25+rg.uniform(-.2,.1),z*k),(s,s,s),(rg.uniform(.2,1.0),math.atan2(-x,-z)*.8+sgn,rg.uniform(0,6)))
for i in range(34):
    a=rg.uniform(.45,2.7);x,z=edge(a);put(I[i%6],(x*1.03,rg.uniform(-.2,.35),z*1.07+.05),(rg.uniform(.5,1.1),)*2+(rg.uniform(.16,.55),),(0,0,rg.uniform(0,6)))
FR=[frond(i) for i in range(6)];lm=leafmat('leaf',(.30,.50,.86),(.80,.90,1))
for m in FR: m.materials.append(lm)
for i in range(96):
    a=rg.uniform(0,2*math.pi);x,z=edge(a);k=1.04+rg.uniform(0,.75);fern(FR,(x*k,-.42+rg.uniform(-.2,.1),z*k),rg.uniform(.16,.36),int(rg.integers(4,8)),rg)
if 'wall' in sys.argv:   # closed version: the opening is filled with rock further back
    m2=rockmat('back',(.012,.022,.05),(.03,.055,.11),topc=(.30,.48,.85),top=.8,rough=.5,topn=.1);aerial(m2,(.004,.014,.05),4.6,7.4,.93)
    B=[rock(i+30) for i in range(5)]
    for m in B: m.materials.append(m2)
    for i in range(130): s=rg.uniform(.22,.55);put(B[i%5],(rg.uniform(-1.5,1.5),rg.uniform(1.1,2.3),rg.uniform(-1.1,1.1)),(s,s*.8,s))
world((.10,.13,.2),.12)
area((-1.8,-2.2,2.6),(0,0,.2),1.0,75,(.80,.90,1));area((0,1.7,.1),(0,-1,.0),1.2,70,(.12,.45,1));area((2.2,-1.4,-.9),(.6,0,0),1.0,26,(.1,.4,1));area((0,1.2,2.0),(0,0,.4),1.5,90,(.3,.6,1))
sc=cyc(1920,1200,32);sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA';sc.cycles.max_bounces=5;sc.cycles.transmission_bounces=4;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
cam((0,-4.6,0),(0,0,0),42);render(os.getcwd()+('/w_wall.png' if 'wall' in sys.argv else '/w_cave.png'));print('cave',time.time()-t0)

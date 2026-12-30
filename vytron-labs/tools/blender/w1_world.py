from w_common import *
import sys,time;t0=time.time()
P=sys.argv[-2];mode=sys.argv[-1]   # mode: draft|final|hero
reset()
cfg=dict(
 whey=dict(rock=((.035,.055,.10),(.07,.10,.17)),top=((.55,.72,.95),1.0),rough=.6,key=(.80,.90,1),back=(.12,.40,1),kb=1.0,shard='ice'),
 creatine=dict(rock=((.045,.047,.052),(.11,.115,.125)),top=((.72,.74,.78),.75),rough=.7,key=(1,1,1),back=(.80,.88,1),kb=.8,shard='white'),
 pulse=dict(rock=((.012,.010,.010),(.035,.028,.026)),top=((.05,.04,.036),.3),rough=.7,key=(1,.80,.66),back=(1,.20,.04),kb=1.0,shard=None,lava=26),
 hydrate=dict(rock=((.018,.032,.032),(.045,.07,.066)),top=((.035,.12,.055),1.0),rough=.45,key=(.85,1,.97),back=(.05,.80,.72),kb=1.0,shard=None,wet=.35))[P]
R=[rock(i) for i in range(1,7)]
mat=rockmat('r',*cfg['rock'],topc=cfg['top'][0],top=cfg['top'][1],rough=cfg['rough'],lava=cfg.get('lava'),wet=cfg.get('wet',0))
for m in R: m.materials.append(mat)
# pedestal: flat-topped slab, tub stands at the origin
ped=rock(21,7,flat=.42,sq=(1.0,.85,.70));ped.materials.append(mat);o=put(ped,(0,0,0),.62,(0,0,.4));bpy.context.view_layer.update();o.location.z=-max((o.matrix_world@v.co).z for v in ped.vertices)+.004
occ=[]
for i in range(190):
    a=rg.uniform(0,2*math.pi);r=.42+rg.power(1.6)*2.5;x,y=r*math.cos(a)*1.25,r*math.sin(a)*.8
    s=rg.uniform(.16,.42)*(1+.22*r);z=-.10-.60*max(0,r-.42)**.85-s*.62+rg.uniform(-.05,.05)
    if y<-1.6: continue
    put(R[i%6],(x,y,z),(s*rg.uniform(.9,1.5),s*rg.uniform(.9,1.4),s*rg.uniform(.7,1.1)))
# standing rocks framing the sides, far enough to stay secondary
for sx in(-1,1):
    for i in range(13):
        put(R[(i*2+sx)%6],(sx*(2.45+rg.uniform(-.12,.8)),1.0+rg.uniform(-.2,.9),-.75+i*.21),(rg.uniform(.34,.6),rg.uniform(.34,.6),rg.uniform(.42,.75)))
if cfg['shard']:
    ice=crystal('ice',(.62,.82,1),.82,.10) if cfg['shard']=='ice' else crystal('sel',(.88,.90,.93),.35,.22)
    Sh=[shard(i,6 if i%2 else 5) for i in range(8)]
    for m in Sh: m.materials.append(ice)
    for c in range(64):
        a=rg.uniform(0,2*math.pi);r=rg.uniform(.60,1.9);x,y=r*math.cos(a)*1.2,r*math.sin(a)*.75
        if y<-.25 and abs(x)<.42: continue
        for k in range(rg.integers(3,8)):
            s=rg.uniform(.16,.50)*(1.3 if y>0 else .62);tilt=rg.uniform(.05,.75);d=rg.uniform(0,6.28)
            put(Sh[rg.integers(8)],(x+rg.uniform(-.06,.06),y+rg.uniform(-.06,.06),-.12-.60*max(0,r-.42)**.85),(s*rg.uniform(.7,1.2),s*rg.uniform(.7,1.2),s),(tilt*math.cos(d),tilt*math.sin(d),rg.uniform(0,6)))
    if cfg['shard']=='ice':
        I=[icicle(i) for i in range(6)]
        for m in I: m.materials.append(ice)
        for i in range(34):
            x=rg.uniform(-2.9,2.9)
            if abs(x)<1.0: continue
            put(I[i%6],(x,rg.uniform(.5,1.6),1.62+rg.uniform(-.05,.25)),(rg.uniform(.5,1),rg.uniform(.5,1),rg.uniform(.25,.8)),(0,0,rg.uniform(0,6)))
world((.10,.12,.16),.10)
k=cfg['kb'];ky=area((-1.0,-1.3,2.4),(0,-.05,-.05),.5,46,cfg['key']);ky.data.spread=math.radians(46);area((0,2.6,1.7),(0,0,-.3),2.2,330*k,cfg['back'],1.0);area((-2.6,1.4,1.6),(-.2,0,-.2),.8,85*k,cfg['back']);area((2.6,1.4,1.2),(.2,0,-.2),.8,75*k,cfg['back']);area((0,-3,.4),(0,0,-.4),2.5,3.5,cfg['key'])
if mode=='hero': tub('whey',4.3,(0,-.02,0),.10);area((-1.5,-2.2,1.0),(0,0,.3),.35,26,(1,1,1),1.8);area((1.4,-1.7,.8),(0,0,.3),.25,22,(.75,.86,1),1.8)
d=mode=='draft';sc=cyc(*( (960,540) if d else (1920,1080)),16 if d else 40,);sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA';sc.cycles.max_bounces=6;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
cam((0,-4.6,.62),(0,0,.30),42)
# project the standing point so the site can place the live tub on it
from bpy_extras.object_utils import world_to_camera_view as w2c
bpy.context.view_layer.update();u=w2c(sc,sc.camera,Vector((0,-.02,0)));u2=w2c(sc,sc.camera,Vector((0,-.02,.231*2.45)));print('BASE',round(u.x,4),round(1-u.y,4),'TOP',round(1-u2.y,4))
render(os.getcwd()+f'/w_{P}{"_hero" if mode=="hero" else ""}.png');print('time',time.time()-t0)

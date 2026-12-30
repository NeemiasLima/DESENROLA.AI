from pose import *
bpy.ops.wm.open_mainfile(filepath='a6.blend');bpy.data.objects.remove(bpy.data.objects['hi'])
lo=bpy.data.objects['lo'];me=lo.data;print('groups',[g.name for g in lo.vertex_groups][:4],len(lo.vertex_groups))
PJ=json.load(open('pjoints.json'));h=lambda b:np.array(PJ[b][0]);t=lambda b:np.array(PJ[b][1])
ad=bpy.data.armatures.new('ArmRig');ao=bpy.data.objects.new('ArmRig',ad);bpy.context.collection.objects.link(ao)
bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
K=[h(f'finger{k}-1.L') for k in range(2,6)];w0=h('wrist.L')
up=np.cross(K[0]-K[3],K[1]-w0);up/=np.linalg.norm(up);up*=np.sign(up[2])
u=nz(t('upperarm02.L')-h('upperarm02.L'));f=nz(t('lowerarm01.L')-h('lowerarm01.L'));hin=nz(np.cross(u,f))
d=lambda b:nz(t(b)-h(b));th=nz(np.cross(d('finger1-1.L'),d('finger1-3.L')))
ren=lambda b:b.replace('.L','').replace('-','_')
for b in PJ:
    e=ad.edit_bones.new(ren(b));e.head=h(b);e.tail=t(b)
    if b.startswith('finger1'): z=-np.cross(th,d(b))        # dorsal side of thumb
    elif any(b.startswith(q) for q in('finger','meta','wrist')): z=up
    else: z=-np.cross(hin,d(b))                             # flexion = -X everywhere
    e.align_roll(Vector(z))
for b in PJ:
    if PJ[b][2] in PJ: ad.edit_bones[ren(b)].parent=ad.edit_bones[ren(PJ[b][2])]
bpy.ops.object.mode_set(mode='OBJECT')
for g in list(lo.vertex_groups): g.name=ren(g.name)
lo.name='Arm';me.name='Arm';lo.parent=ao;m=lo.modifiers.new('a','ARMATURE');m.object=ao
for l in [l for l in me.uv_layers if l.name!='atlas']: me.uv_layers.remove(l)
for a in [a.name for a in me.attributes if a.name in('vein','red','cav')]: me.attributes.remove(me.attributes[a])
me.materials.clear();me.materials.append(bpy.data.materials.new('skin'))
bpy.ops.wm.save_as_mainfile(filepath=os.getcwd()+'/arm_rigged.blend')
bpy.ops.export_scene.gltf(filepath=os.getcwd()+'/arm_raw.glb',export_format='GLB',export_yup=True,export_tangents=True,export_skins=True,export_animations=False,export_morph=True,export_morph_normal=True,export_try_sparse_sk=False,export_def_bones=False)

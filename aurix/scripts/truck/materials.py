import bpy
def mat(name, color, rough, metal=0, dirt=.5, emit=0, var=.0, coat=0, alpha=1):
    """cor + rugosidade com poeira por altura, frestas (AO) e variação sutil: a mesma rede serve para prévia e para o bake"""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links
    b = N['Principled BSDF']; geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ')
    tc = N.new('ShaderNodeTexCoord'); L.new(geo.outputs['Position'], sep.inputs[0])
    no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3.1; no.inputs['Detail'].default_value = 9; no.inputs['Roughness'].default_value = .62; L.new(tc.outputs['Object'], no.inputs['Vector'])
    fi = N.new('ShaderNodeTexNoise'); fi.inputs['Scale'].default_value = 26; fi.inputs['Detail'].default_value = 6; L.new(tc.outputs['Object'], fi.inputs['Vector'])
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .07; ao.samples = 8
    def math_(op, a, b_=None, c=None, clamp=False):
        n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, v in enumerate((a, b_, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    # poeira de estrada: forte até 0,6 m, some por volta de 1,7 m
    hgt = math_('MULTIPLY', math_('SUBTRACT', 1.75, sep.outputs['Z']), .8, clamp=True); hgt = math_('POWER', hgt, 1.7)
    nz = math_('MULTIPLY_ADD', no.outputs['Fac'], 1.9, -.45, clamp=True)
    cav = math_('MULTIPLY', math_('SUBTRACT', 1, ao.outputs['AO']), .55)
    d = math_('MULTIPLY', math_('ADD', math_('MULTIPLY', hgt, nz), math_('MULTIPLY', cav, math_('ADD', .25, hgt))), dirt, clamp=True)
    base = N.new('ShaderNodeMix'); base.data_type = 'RGBA'; c = (*[pow(int(color[i:i + 2], 16) / 255, 2.2) for i in (1, 3, 5)], 1)
    base.inputs[6].default_value = c; base.inputs[7].default_value = tuple(k * (1 - var) for k in c[:3]) + (1,); L.new(math_('MULTIPLY_ADD', fi.outputs['Fac'], 2.2, -.6, clamp=True), base.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(d, mx.inputs[0]); L.new(base.outputs[2], mx.inputs[6]); mx.inputs[7].default_value = (.17, .145, .115, 1)
    ro = N.new('ShaderNodeMix'); L.new(math_('ADD', d, math_('MULTIPLY', nz, .10), clamp=True), ro.inputs[0]); ro.inputs[2].default_value = rough; ro.inputs[3].default_value = .92
    me = math_('MULTIPLY', metal, math_('SUBTRACT', 1, d))
    L.new(mx.outputs[2], b.inputs['Base Color']); L.new(ro.outputs[0], b.inputs['Roughness']); L.new(me, b.inputs['Metallic'])
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .04
    if emit: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emit
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    m['sock'] = [mx.name, ro.name, me.node.name]; m['emit'] = emit
    return m
def all_mats():
    return dict(
        paint=mat('paint', '#24272b', .22, .0, .24, coat=1), container=mat('container', '#e3e3de', .46, 0, .34, var=.04),
        plastic=mat('plastic', '#1c1d1f', .55, 0, .32, var=.12), black=mat('black', '#0b0c0d', .55, 0, .35), interior=mat('interior', '#2b2c2f', .8, 0, 0),
        chrome=mat('chrome', '#d4d6d8', .12, 1, .35), alu=mat('alu', '#a9adb1', .30, 1, .32, var=.08), chassis=mat('chassis', '#212326', .48, .1, .45, var=.1),
        rubber=mat('rubber', '#1b1b1c', .82, 0, .38, var=.15), glass=mat('glass', '#0a0e11', .03, 0, .10, alpha=.72), light=mat('light', '#eef2f5', .08, 0, .05, emit=.35),
        lens=mat('lens', '#a9b8c2', .06, .85, .05), red=mat('red', '#8e0f0c', .16, 0, .2, emit=.05), orange=mat('orange', '#e23c02', .36, 0, .35), white=mat('white', '#dcdcd8', .5, 0, .4))

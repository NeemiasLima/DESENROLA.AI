import { BufferAttribute, BufferGeometry, Color, NormalBlending, AdditiveBlending, Points, ShaderMaterial, Vector2 } from 'three'

const NOISE = /* glsl */ `
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=0.5; } return s; }`
const VERT = `varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`

/** Moving fog with a light shaft, tinted by the product. Fades up from black. */
export const createFog = () =>
  new ShaderMaterial({
    uniforms: { t: { value: 0 }, k: { value: 0 }, deep: { value: new Color() }, bright: { value: new Color() }, asp: { value: 1.78 } },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `varying vec2 v; uniform float t, k, asp; uniform vec3 deep, bright; ${NOISE}
      void main(){
        vec2 p = (v - 0.5)*vec2(asp, 1.0);
        float f = fbm(p*2.1 + vec2(t*0.018, -t*0.010) + fbm(p*1.7 - t*0.013)*1.1);
        vec2 g = (p - vec2(0.0, -0.10))*vec2(0.95, 1.7);
        float glow = exp(-dot(g, g)*3.4);
        // shaft from the upper left
        vec2 s = p - vec2(-0.5*asp, 0.62); float ang = atan(s.y, s.x);
        float shaft = pow(n(vec2(ang*13.0, t*0.05)), 2.0)*smoothstep(1.7, 0.1, length(s))*smoothstep(-1.45, -0.9, ang)*smoothstep(-0.12, -0.5, ang);
        vec3 c = deep*(0.25 + 0.9*f*f*2.0) + bright*(pow(f, 2.2)*glow*1.35 + shaft*0.34 + exp(-length(s)*3.0)*0.30);
        gl_FragColor = vec4(c*k, 1.0);
      }`,
    depthWrite: false,
  })

/** Low mist that crawls over the foot of the mound, in front of the plate. */
export const createMist = () =>
  new ShaderMaterial({
    uniforms: { t: { value: 0 }, k: { value: 0 }, tint: { value: new Color() }, asp: { value: 1.78 } },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `varying vec2 v; uniform float t, k, asp; uniform vec3 tint; ${NOISE}
      void main(){
        vec2 p = v*vec2(asp, 1.0);
        float f = fbm(p*vec2(2.0, 3.6) + vec2(t*0.035, t*0.012));
        float band = smoothstep(0.0, 0.10, v.y)*smoothstep(0.44, 0.12, v.y);
        gl_FragColor = vec4(tint*0.62, smoothstep(0.42, 0.85, f)*band*0.55*k);
      }`,
    transparent: true, depthWrite: false, depthTest: false, blending: NormalBlending,
  })

/** Embers, frost or droplets, plus a short burst of dust when the tub lands. */
export function createSparks(count: number) {
  const g = new BufferGeometry()
  const seed = new Float32Array(count * 4)
  let a = 91
  const rnd = () => ((a = (a * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < seed.length; i++) seed[i] = rnd()
  g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
  g.setAttribute('seed', new BufferAttribute(seed, 4))
  const m = new ShaderMaterial({
    uniforms: { t: { value: 0 }, k: { value: 0 }, tint: { value: new Color() }, ext: { value: new Vector2(1.78, 1) }, px: { value: 1 }, burst: { value: 0 }, base: { value: new Vector2() } },
    vertexShader: /* glsl */ `attribute vec4 seed; uniform float t, px, burst; uniform vec2 ext, base; varying float vA;
      void main(){
        float life = fract(seed.x + t*(0.018 + 0.035*seed.y));
        vec3 p = vec3((seed.z*2.0 - 1.0)*ext.x + sin(t*0.4 + seed.w*40.0)*0.05, (life*2.1 - 1.05)*ext.y, seed.w*0.9 - 0.45);
        vA = smoothstep(0.0, 0.15, life)*smoothstep(1.0, 0.7, life)*(0.35 + 0.65*seed.y);
        float s = 1.6 + 3.0*seed.y*seed.y; float far = step(0.90, seed.w); s = mix(s, 13.0 + 16.0*seed.x, far); vA *= mix(0.75, 0.085, far);
        if (seed.z < 0.45) { // these are lent to the landing
          float an = (seed.x*2.0 - 1.0)*2.9; float r = (0.10 + 0.55*seed.y)*pow(max(burst, 0.0), 0.4);
          vec3 d = vec3(base.x + sin(an)*r*1.3, base.y + 0.03 + abs(cos(an))*r*0.34, 0.35 + 0.2*cos(an));
          float on = step(0.001, burst)*(1.0 - smoothstep(0.35, 1.0, burst));
          p = mix(p, d, on); vA = mix(vA, 0.8*(1.0 - burst), on);
        }
        vec4 mv = modelViewMatrix*vec4(p, 1.0);
        gl_PointSize = s*px*(4.0/-mv.z); gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: `uniform vec3 tint; uniform float k; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(tint*2.2*smoothstep(0.5, 0.05, d)*vA*k, 1.0); }`,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  })
  const pts = new Points(g, m)
  pts.frustumCulled = false
  return { pts, m }
}

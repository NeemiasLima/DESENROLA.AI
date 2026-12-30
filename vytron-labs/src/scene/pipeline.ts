import { HalfFloatType, LinearFilter, NoBlending, ShaderMaterial, Vector2, WebGLRenderTarget, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import type { Quality } from './quality'

/** Scene in linear HDR -> bloom -> filmic grade, vignette and grain. */
export class Pipeline {
  private main: WebGLRenderTarget
  private bloom: UnrealBloomPass
  private quad: FullScreenQuad
  readonly final: ShaderMaterial
  private size = new Vector2()

  constructor(private gl: WebGLRenderer, q: Quality) {
    this.main = new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, samples: q.msaa })
    this.bloom = new UnrealBloomPass(new Vector2(256, 256), 0.13, 0.65, 1.15)
    this.final = new ShaderMaterial({
      uniforms: { tColor: { value: this.main.texture }, res: { value: new Vector2() }, time: { value: 0 }, exposure: { value: 1 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tColor; uniform vec2 res; uniform float time, exposure; varying vec2 vUv;
        float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
        vec3 curve(vec3 x){ return (x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14); }
        // part per-channel, part luminance curve: highlights roll off without pushing skin to orange
        vec3 grade(vec3 c){
          c *= exposure;
          float l = dot(c, vec3(0.2126,0.7152,0.0722));
          vec3 lum = c*(curve(vec3(l*0.72)).x/max(l, 1e-4));
          return clamp(mix(curve(c*0.72), clamp(lum, 0.0, 1.0), 0.32), 0.0, 1.0);
        }
        void main(){
          vec3 c = texture2D(tColor, vUv).rgb;
          vec2 p = vUv - 0.5; p.x *= mix(1.0, res.x/res.y, 0.35);
          c *= mix(1.0, smoothstep(1.05, 0.25, length(p)), 0.45);
          c = grade(c);
          c = mix(12.92*c, 1.055*pow(max(c, 1e-5), vec3(1.0/2.4)) - 0.055, step(0.0031308, c));
          c += (hash(gl_FragCoord.xy + fract(time)*61.7) - 0.5)*mix(0.018, 0.011, c.g);
          gl_FragColor = vec4(c, 1.0);
        }`,
      depthTest: false, depthWrite: false, blending: NoBlending,
    })
    this.quad = new FullScreenQuad(this.final)
  }

  setSize(w: number, h: number) {
    if (this.size.x === w && this.size.y === h) return
    this.size.set(w, h)
    this.main.setSize(w, h)
    this.bloom.setSize(w >> 1, h >> 1)
    this.final.uniforms.res.value.set(w, h)
  }

  render(scene: Scene, cam: PerspectiveCamera) {
    const gl = this.gl, auto = gl.autoClear
    gl.autoClear = false
    gl.setRenderTarget(this.main)
    gl.clear(true, true, false)
    gl.render(scene, cam)
    this.bloom.render(gl, this.main, this.main, 0, false)
    gl.setRenderTarget(null)
    this.quad.render(gl)
    gl.autoClear = auto
  }

  dispose() {
    this.main.dispose(); this.bloom.dispose(); this.final.dispose(); this.quad.dispose()
  }
}

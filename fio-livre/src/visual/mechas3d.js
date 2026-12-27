import * as THREE from 'three';

/** Cortina de mechas em 3D. A curvatura é calculada na placa de vídeo e interpola entre os tipos de fio. */
const VERT = /* glsl */`
attribute vec4 aMecha; attribute vec3 aCor; // aMecha: x, z, fase, variação
uniform float uRaio,uVoltas,uLarg,uComp,uQuebra,uAltura,uTempo,uTopo,uVento;
varying vec3 vT,vN,vPos,vCor; varying vec2 vUv; varying float vSem;
const float PI=3.14159265;
float onda(float a){float s=sin(a);return mix(s,asin(clamp(s,-.999,.999))*2./PI,uQuebra);}
vec3 centro(float s){
  float a=s*uVoltas*(.9+.2*aMecha.w)*2.*PI+aMecha.z, r=uRaio*uAltura*(.85+.3*aMecha.w)*smoothstep(0.,.16,s);
  float solta=s*s*(sin(uTempo*.9+aMecha.z)*uAltura*.006*uVento);
  return vec3(aMecha.x+onda(a+PI*.5)*r+solta, uTopo-s*uAltura*.86*uComp*(.84+.24*fract(aMecha.w*7.3)), aMecha.y+onda(a)*r);
}
void main(){
  float s=position.y, v=position.x*2.*PI, a=s*uVoltas*(.9+.2*aMecha.w)*2.*PI+aMecha.z;
  vec3 c=centro(s), T=normalize(centro(min(s+.004,1.))-centro(max(s-.004,0.)));
  vec3 N=vec3(cos(a),0.,sin(a)); N=normalize(N-T*dot(N,T)); vec3 B=cross(T,N);
  float w=uLarg*uAltura*(.8+.5*fract(aMecha.w*3.7))*(1.-pow(smoothstep(.72,1.,s),1.4)*.93);
  vec3 p=c+B*cos(v)*w+N*sin(v)*w*.13;
  vT=T; vN=normalize(N*sin(v)+B*cos(v)*.42); vCor=aCor; vUv=vec2(cos(v)*.5+.5,s); vSem=aMecha.w; vPos=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const FRAG = /* glsl */`
varying vec3 vT,vN,vPos,vCor; varying vec2 vUv; varying float vSem; uniform float uVao; uniform vec3 uLuz;
float h(float n){return fract(sin(n*91.7+vSem*311.)*43758.5453);}
void main(){
  float q=vUv.x*5.; float borda=abs(fract(q)-.5)*2.;               // cinco fios por mecha, com vão entre eles
  float lim=1.-uVao*smoothstep(.05,.25,vUv.y), fw=max(fwidth(q)*2.,.0001), al=1.-smoothstep(lim-fw*.5,lim+fw*.5,borda); if(al<.06)discard;
  if(h(floor(q)+9.)<smoothstep(.93,1.,vUv.y))discard;                // pontas desfiadas
  vec3 V=normalize(cameraPosition-vPos),L=normalize(uLuz),H=normalize(L+V),T=normalize(vT),N=normalize(vN); if(dot(N,V)<0.)N=-N;
  float th=dot(T,H), esp=pow(max(0.,1.-th*th),46.), esp2=pow(max(0.,1.-pow(dot(T,H)+.18,2.)),16.);
  float dif=.34+.66*pow(max(0.,dot(N,L)*.5+.5),1.6), fio=.82+.3*h(floor(vUv.x*42.)), rel=1.-.45*borda*borda;
  vec3 c=vCor*dif*fio*rel*1.25 + mix(vec3(1.),vCor*3.,.55)*esp*.42*rel + vCor*esp2*.7;
  gl_FragColor=vec4(c,al);
  #include <colorspace_fragment>
}`;

export function criarCortina(quantas = 24, leve = false) {
  const SEG = leve ? 216 : 300, LADO = leve ? 6 : 10, pos = [], idx = [];
  for (let i = 0; i <= SEG; i++) for (let j = 0; j <= LADO; j++) pos.push(j / LADO, i / SEG, 0);
  for (let i = 0; i < SEG; i++) for (let j = 0; j < LADO; j++) { const a = i * (LADO + 1) + j, b = a + LADO + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.instanceCount = quantas;
  const m = new Float32Array(quantas * 4), c = new Float32Array(quantas * 3);
  const cores = ['#4a1d14', '#24100d', '#f0107d', '#3a1611', '#5c2718', '#2b100d', '#c40862', '#4a1d14'].map(h => new THREE.Color(h));
  const acaso = i => { const x = Math.sin(i * 78.233 + 4.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < quantas; i++) cores[(i * 5 + (i % 3)) % cores.length].toArray(c, i * 3);
  const aM = new THREE.InstancedBufferAttribute(m, 4); g.setAttribute('aMecha', aM); g.setAttribute('aCor', new THREE.InstancedBufferAttribute(c, 3));
  const u = { uRaio: { value: .02 }, uVoltas: { value: 2 }, uLarg: { value: .02 }, uComp: { value: 1 }, uQuebra: { value: 0 }, uVao: { value: .1 }, uAltura: { value: 900 }, uTempo: { value: 0 }, uTopo: { value: 450 }, uVento: { value: 1 }, uLuz: { value: new THREE.Vector3(-.5, .55, .8) } };
  const malha = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: THREE.DoubleSide, alphaToCoverage: true })); malha.frustumCulled = false;
  const MAPA = { uRaio: 'raio', uVoltas: 'voltas', uLarg: 'larg', uComp: 'comp', uQuebra: 'quebra', uVao: 'vao' };
  return {
    malha,
    /** Distribui as mechas entre x0 e x1 (px a partir do centro). */
    dispor(x0, x1, altura, topo, z) {
      u.uAltura.value = altura; u.uTopo.value = topo;
      for (let i = 0; i < quantas; i++) m.set([x0 + (x1 - x0) * ((i + .5) / quantas) + (acaso(i) - .5) * altura * .012, z + (i % 3 - 1) * altura * .05, acaso(i + 50) * 6.28, acaso(i + 99)], i * 4);
      aM.needsUpdate = true;
    },
    aplicar(forma, k) { for (const n in MAPA) u[n].value += (forma[MAPA[n]] - u[n].value) * k; },
    tempo(t, vento) { u.uTempo.value = t; u.uVento.value = vento; },
  };
}

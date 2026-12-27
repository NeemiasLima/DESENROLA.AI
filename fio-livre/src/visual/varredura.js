/** Transição de mechas: fios largos atravessam a tela, cobrem a cena e saem revelando a próxima. */
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;uniform float P,A,N,S;uniform vec3 C1,C2,C3;
float h(float n){return fract(sin(n*127.1+S)*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
float ease(float t){t=clamp(t,0.,1.);return 1.-pow(1.-t,2.4);}
void main(){
  float x=v.x*A,y=v.y+.034*sin(x*2.7+S)+.016*sin(x*6.1+1.7+S);
  vec4 o=vec4(0.);
  for(int k=-1;k<=1;k++){
    float b=floor(y*N)+float(k),l=y*N-b;                       // l: posição dentro da mecha
    float cy=l+.12*sin(x*1.9+b*2.1);
    float q=(cy+.32)/1.64; if(q<0.||q>1.)continue;
    float d=mod(b,2.)<1.?v.x:1.-v.x;                             // mechas alternam o lado de entrada
    float at=h(b+3.)*.34;
    float rag=.20*n1(q*17.+b*9.)+.10*n1(q*61.+b*31.)+.16*abs(q-.5);
    float cab=ease(P/.46-at)*1.62-rag-.02*sin(q*40.);
    float cau=ease((P-.54)/.46*1.34-at)*1.62-rag;
    if(d>cab||d<cau)continue;
    float flui=q*13.+.7*sin(x*2.3+b)+.35*sin(x*5.+b*3.);
    float fio=n1(flui+b*7.)*.55+n1(flui*3.1+b*17.)*.3+n1(q*150.+b*5.)*.15;
    float vol=sin(3.1416*q);
    float luz=smoothstep(.46,.70,fio)*smoothstep(.12,.55,vol)*(.55+.45*sin(x*2.2+b*1.3+q*3.));
    vec3 c=mix(C3,C1,clamp(smoothstep(.0,.62,vol)*(.30+1.05*fio),0.,1.));
    c=mix(c,C2,clamp(luz,0.,1.)*.92);
    float sulco=smoothstep(.035,.0,abs(fract(flui*.5)-.5)-.0)*.5; c=mix(c,C3,sulco*.7);
    float al=smoothstep(0.,.012,min(cab-d,d-cau+step(P,.54)));
    float z=1.-step(.5,abs(l-.5)); if(z>o.a*.5||o.a<.5)o=mix(o,vec4(c,1.),al);
  }
  gl_FragColor=vec4(o.rgb*o.a,o.a);
}`;
import { LEVE } from './aparelho.js';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

export function criarVarredura(canvas, { reduzido }) {
  const gl = !reduzido && canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  let u = null;
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      u = Object.fromEntries(['P', 'A', 'N', 'S', 'C1', 'C2', 'C3'].map(n => [n, gl.getUniformLocation(pr, n)]));
    }
  }
  const DUR = 1250; let rodando = false;
  /** Cobre a tela, chama aoCobrir() com tudo escondido e revela. Resolve ao terminar. */
  return {
    get rodando() { return rodando; },
    passar(cores, sentido, aoCobrir) {
      rodando = true;
      if (!u) {   // sem WebGL ou com movimento reduzido: dissolve curto
        const fixo = canvas.parentElement; fixo.classList.add('dissolve');
        return new Promise(ok => setTimeout(() => { aoCobrir(); fixo.classList.remove('dissolve'); setTimeout(() => { rodando = false; ok(); }, 160); }, 160));
      }
      const e = LEVE ? .7 : .75 * Math.min(devicePixelRatio, 1.5); canvas.width = canvas.clientWidth * e; canvas.height = canvas.clientHeight * e;
      gl.viewport(0, 0, canvas.width, canvas.height); canvas.style.transform = sentido < 0 ? 'scaleX(-1)' : '';
      gl.uniform1f(u.A, canvas.width / canvas.height); gl.uniform1f(u.N, canvas.width > canvas.height ? 4.6 : 6.4); gl.uniform1f(u.S, Math.random() * 6);
      gl.uniform3fv(u.C1, rgb(cores[0])); gl.uniform3fv(u.C2, rgb(cores[1])); gl.uniform3fv(u.C3, rgb(cores[2]));
      canvas.hidden = false;
      return new Promise(ok => {
        let ini = null, cobriu = false, ant = 0, p = 0;
        const passo = t => {
          if (ini === null) { ini = t; ant = t; }
          p = Math.min(1, p + Math.min(t - ant, 50) / DUR); ant = t;   // quadro lento não pula a parte coberta
          if (!cobriu && p >= .5) { cobriu = true; p = .5; aoCobrir(); }
          gl.uniform1f(u.P, p); gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (p < 1) requestAnimationFrame(passo); else { canvas.hidden = true; rodando = false; ok(); }
        };
        requestAnimationFrame(passo);
      });
    },
  };
}

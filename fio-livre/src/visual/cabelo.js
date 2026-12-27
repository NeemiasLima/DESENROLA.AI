import { imagem } from './recurso.js';
import { LEVE } from './aparelho.js';

/** Balanço do cabelo: distorce só a região marcada em modelo-mapa.webp; rosto, mãos e roupa ficam parados. */
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D I,M;uniform float T,S,E;
void main(){float w=texture2D(M,v).r;
 vec2 d=vec2(S*.060+sin(v.y*9.-T*8.+v.x*5.)*E*.012+sin(T*1.1+v.y*3.5)*.0026,
             abs(S)*-.020+sin(v.x*12.+T*9.)*E*.009+cos(T*.9+v.x*4.)*.0020)*w;
 gl_FragColor=texture2D(I,v-d);}`;

export async function criarCabelo(caixa, img) {
  await img.decode().catch(() => {}); const arquivo = 'assets/img/' + (img.currentSrc || img.src).split('/').pop().split('?')[0];
  const [foto, mapa] = await Promise.all([imagem(arquivo), imagem(img.dataset.mapa)]);
  const c = document.createElement('canvas'); c.width = Math.min(foto.width, Math.round(caixa.clientWidth * Math.min(devicePixelRatio, LEVE ? 1.4 : 2)) || foto.width); c.height = Math.round(c.width * foto.height / foto.width); c.setAttribute('aria-hidden', 'true');
  const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) throw new Error('sem WebGL');
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n), uT = u('T'), uS = u('S'), uE = u('E');
  [foto, mapa].forEach((im, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const [k, v] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  });
  gl.uniform1i(u('I'), 0); gl.uniform1i(u('M'), 1); gl.viewport(0, 0, c.width, c.height);
  let t = 0, ant = 0, id = 0, ligado = false, quando = -9, sobra = 0, vel = 0, alvo = 0;
  const quadro = agora => {
    id = requestAnimationFrame(quadro);
    // modo leve: sem balanço em curso, a imagem fica parada e não gasta bateria
    if (LEVE && (agora - ant < 14 || (t - quando > 4 && Math.abs(vel) + Math.abs(alvo) < .004))) { if (agora - ant > 60) ant = agora; return; }
    const dt = Math.min(.05, (agora - ant) / 1000); ant = agora; if (document.hidden) return; t += dt;
    vel += ((alvo - sobra) * 60 - vel * 7) * dt; sobra += vel * dt; alvo *= Math.exp(-3 * dt);
    const q = t - quando, forca = q < 4 ? Math.exp(-1.15 * q) * Math.min(1, (4 - q) * 2) : 0;
    gl.uniform1f(uT, t); gl.uniform1f(uS, Math.sin(q * 10.5) * forca + sobra); gl.uniform1f(uE, forca + Math.min(.5, Math.abs(vel) * .15)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  gl.drawArrays(gl.TRIANGLES, 0, 3); caixa.append(c); img.style.opacity = 0;
  return {
    balancar() { quando = t; },
    puxar(v) { alvo = Math.max(-.35, Math.min(.35, alvo + v)); },
    ligar(sim) { if (sim === ligado) return; ligado = sim; if (sim) { ant = performance.now(); id = requestAnimationFrame(quadro); } else cancelAnimationFrame(id); },
  };
}

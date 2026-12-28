/**
 * Estúdio de luz e vidro em GLSL.
 *
 * `estudio()` é um ambiente analítico: clarão radial atrás do frasco, tiras de
 * softbox laterais e uma chave frontal. O mesmo código pinta o fundo, o piso e
 * tudo o que o vidro reflete ou refrata, então a luz é sempre coerente.
 */
export const ESTUDIO = /* glsl */ `
uniform vec3 uHaloCor, uHaloBorda, uLuzA, uLuzB;
uniform vec4 uHalo;      // xyz = centro, w = raio
uniform float uHaloForca;
uniform float uVarredura; // desloca as tiras de luz com o scroll
uniform float uTempo;

float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y); }

vec3 clarao(vec2 q){
  float r=length(q*vec2(1.,1.08))/uHalo.w;
  float g=pow(max(0.,1.-r),2.3);
  return mix(uHaloBorda,uHaloCor,smoothstep(0.,.55,g))*(g*uHaloForca+.020*max(0.,1.-r*.38));
}
float tira(float a,float c,float l,float s){ return smoothstep(l+s,l,abs(a-c)); }

vec3 estudio(vec3 p,vec3 d){
  vec3 c=vec3(0.);
  float chao=1.;
  if(d.y<-.001 && p.y>-.001){            // raio que desce: rebate no piso espelhado
    float t=p.y/-d.y;
    if(p.z+d.z*t>uHalo.z){ p+=d*t; d.y=-d.y; chao=mix(.30,1.,smoothstep(-.6,-4.,p.z)); }
  }
  if(d.z<-.02){
    float t=(uHalo.z-p.z)/d.z;
    c+=clarao(p.xy+d.xy*t-uHalo.xy);
  }
  float az=atan(d.x,d.z);               // 0 = câmera, +-pi = fundo
  float alt=smoothstep(-.10,.10,d.y)*smoothstep(.95,.55,d.y);
  float v=uVarredura;
  c+=uLuzA*tira(az,-1.95+v*.55,.16,.10)*alt*2.6;
  c+=uLuzB*tira(az, 1.80+v*.55,.10,.08)*alt*3.0;
  c+=vec3(1.,.93,.84)*tira(az,.62+v,.045,.05)*alt*1.5;
  c+=mix(uLuzA,vec3(1.),.6)*smoothstep(.80,.97,d.y)*.55;
  c+=uLuzB*.05*smoothstep(-.3,.9,d.y);
  return c*chao;
}
`;

/** Traçado de raios analítico dentro de um sólido convexo com cavidade convexa. */
export const VIDRO_VERT = /* glsl */ `
varying vec3 vP, vN;
void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
`;

export const VIDRO_FRAG = /* glsl */ `
precision highp float;
uniform vec4 uExt[NE];
uniform vec4 uCav[NC];
uniform float uRaioExt, uRaioCav, uBisel;
uniform vec3 uAbsL, uAbsV;
uniform vec4 uNivel;      // plano do líquido no espaço do frasco
uniform vec4 uRotulo;     // w, h, y, z
uniform vec3 uRotuloVerso;
uniform vec4 uTopo;       // y do ombro, raio da gola, y da ponta do tubo, brilho geral
uniform mat4 uMundo, uInv;
varying vec3 vP, vN;
${ESTUDIO}

vec3 amb(vec3 p,vec3 d){ return estudio((uMundo*vec4(p,1.)).xyz, normalize(mat3(uMundo)*d)); }

float saiCilindro(vec3 p,vec3 d,float R){
  float a=dot(d.xy,d.xy); if(a<1e-6) return 1e5;
  float b=dot(p.xy,d.xy), c=dot(p.xy,p.xy)-R*R;
  return (-b+sqrt(max(0.,b*b-a*c)))/a;
}
float saiExt(vec3 p,vec3 d){
  float t=1e5;
  for(int i=0;i<NE;i++){ float k=dot(uExt[i].xyz,d); if(k>1e-5) t=min(t,(uExt[i].w-dot(uExt[i].xyz,p))/k); }
  #ifdef DISCO
  t=min(t,saiCilindro(p,d,uRaioExt));
  #endif
  return max(t,0.);
}
float saiCav(vec3 p,vec3 d){
  float t=1e5;
  for(int i=0;i<NC;i++){ float k=dot(uCav[i].xyz,d); if(k>1e-5) t=min(t,(uCav[i].w-dot(uCav[i].xyz,p))/k); }
  #ifdef DISCO
  t=min(t,saiCilindro(p,d,uRaioCav));
  #endif
  return max(t,0.);
}
bool entraCav(vec3 p,vec3 d,out float t){
  float a=0.,b=1e5;
  for(int i=0;i<NC;i++){
    float k=dot(uCav[i].xyz,d), h=uCav[i].w-dot(uCav[i].xyz,p);
    if(abs(k)<1e-6){ if(h<0.) return false; }
    else if(k<0.) a=max(a,h/k); else b=min(b,h/k);
  }
  #ifdef DISCO
  float qa=dot(d.xy,d.xy), qb=dot(p.xy,d.xy), qc=dot(p.xy,p.xy)-uRaioCav*uRaioCav, D=qb*qb-qa*qc;
  if(D<0.) return false;
  if(qa>1e-6){ D=sqrt(D); a=max(a,(-qb-D)/qa); b=min(b,(-qb+D)/qa); }
  #endif
  t=a; return a<b && a>1e-4;
}
// normal com quinas arredondadas: planos vizinhos se misturam perto da aresta
vec3 nExt(vec3 p){
  vec3 n=vec3(0.);
  for(int i=0;i<NE;i++) n+=uExt[i].xyz*exp((dot(uExt[i].xyz,p)-uExt[i].w)/uBisel*1.5);
  #ifdef DISCO
  float r=length(p.xy); n+=vec3(p.xy/r,0.)*exp((r-uRaioExt)/uBisel*1.5);
  #endif
  return normalize(n);
}
vec3 nCav(vec3 p){
  vec3 n=vec3(0.);
  for(int i=0;i<NC;i++) n+=uCav[i].xyz*exp((dot(uCav[i].xyz,p)-uCav[i].w)*70.);
  #ifdef DISCO
  float r=length(p.xy); n+=vec3(p.xy/r,0.)*exp((r-uRaioCav)*70.);
  #endif
  return normalize(n);
}
float fresnel(float c,float eta){
  // eta = n1/n2, incidência com cosseno c
  float g=1.-eta*eta*(1.-c*c); if(g<=0.) return 1.;
  g=sqrt(g); float a=(eta*c-g)/(eta*c+g), b=(c*eta-g*eta*eta)/(c*eta+g*eta*eta);
  a=(eta*c-g)/(eta*c+g); b=(c-eta*g)/(c+eta*g);
  return .5*(a*a+b*b);
}
bool tubo(vec3 p,vec3 d,float tMax,out float t,out float lado){
  // cápsula vertical fina no eixo do frasco
  float R=.013;
  vec2 q=p.xz-vec2(.018*smoothstep(uTopo.x,uTopo.z,p.y),0.);
  float a=dot(d.xz,d.xz), b=dot(q,d.xz), c=dot(q,q)-R*R, D=b*b-a*c;
  if(D<0.||a<1e-6) return false;
  t=(-b-sqrt(D))/a; float y=p.y+d.y*t;
  lado=sqrt(D/a)/R;
  return t>1e-3 && t<tMax && y>uTopo.z;
}

vec3 traca(vec3 p,vec3 d){
  vec3 T=vec3(1.), L=vec3(0.);
  bool dentro=false, liq=false, viuTubo=false;
  for(int i=0;i<REBOTES;i++){
    if(!dentro){
      float tE=saiExt(p,d), tC; bool h=entraCav(p,d,tC)&&tC<tE;
      float t=h?tC:tE;
      T*=exp(-uAbsV*t); p+=d*t;
      if(h){
        vec3 n=nCav(p); if(dot(n,d)>0.) n=-d;
        liq=dot(uNivel.xyz,p)<uNivel.w;
        float eta=liq?1.5/1.36:1.5, F=fresnel(-dot(d,n),eta);
        vec3 r=refract(d,n,eta);
        if(dot(r,r)<.5){ d=reflect(d,n); p+=n*2e-3; }
        else { if(F>.02) L+=T*F*amb(p,reflect(d,n))*.8; T*=1.-F; d=r; p-=n*1e-3; dentro=true; }
      } else {
        if(p.z>uRotulo.w-.003 && abs(p.x)<uRotulo.x*.5 && abs(p.y-uRotulo.z)<uRotulo.y*.5
          #ifdef DISCO
          && length(p.xy-vec2(0.,uRotulo.z))<uRotulo.x*.5
          #endif
        ) return L+T*uRotuloVerso*(.10+.5*amb(p,vec3(0.,.3,-.95)));
        if(p.y>uTopo.x-.004 && length(p.xz)<uTopo.y) return L+T*vec3(.95,.60,.24)*(.03+.5*amb(p,vec3(d.x,-.35,d.z)));
        vec3 n=nExt(p); if(dot(n,d)<0.) n=d;
        vec3 r=refract(d,-n,1.5);
        if(dot(r,r)<.5){ d=reflect(d,-n); p-=n*2e-3; }
        else return L+T*(1.-fresnel(dot(d,n),1.5))*amb(p,r);
      }
    } else {
      float t=saiCav(p,d), k=dot(uNivel.xyz,d), tN=1e5, tT, lado;
      float h=uNivel.w-dot(uNivel.xyz,p);
      if(abs(k)>1e-5) tN=h/k;
      bool cruza=tN>1e-3 && tN<t;
      if(cruza) t=tN;
      if(!viuTubo && tubo(p,d,t,tT,lado)){
        viuTubo=true;
        vec3 q=p+d*tT;
        L+=T*(liq?exp(-uAbsL*tT):vec3(1.))*(1.-lado)*.55*amb(q,vec3(d.x+.6,.1,d.z));
        T*=mix(.45,.92,lado);
      }
      if(liq) T*=exp(-uAbsL*t);
      p+=d*t;
      if(cruza){
        vec3 n=k>0.?-uNivel.xyz:uNivel.xyz;
        float eta=liq?1.36:1./1.36, F=fresnel(-dot(d,n),eta);
        vec3 r=refract(d,n,eta);
        if(dot(r,r)<.5) { d=reflect(d,n); p+=n*2e-3; }
        else { L+=T*F*amb(p,reflect(d,n))*(liq?0.:1.); T*=1.-F; d=r; liq=!liq; p-=n*2e-3; }
      } else {
        vec3 n=-nCav(p); if(dot(n,d)>0.) n=-d;
        d=refract(d,n,(liq?1.36:1.)/1.5); p-=n*2e-3; dentro=false;
      }
    }
    if(max(T.r,max(T.g,T.b))<.01) return L;
  }
  return L+T*amb(p,d)*.6;
}

void main(){
  vec3 o=(uInv*vec4(cameraPosition,1.)).xyz;
  // supersampling: arestas e refrações são mais finas que um pixel
  vec3 px=dFdx(vP), py=dFdy(vP), nx=dFdx(vN), ny=dFdy(vN), cor=vec3(0.);
  for(int i=0;i<AMOSTRAS;i++){
    float k=float(i);
    vec2 s=AMOSTRAS==1?vec2(0.):vec2(fract((k+.5)*.754877),fract((k+.5)*.569840))-.5;
    vec3 P=vP+px*s.x+py*s.y, n=normalize(vN+nx*s.x+ny*s.y), d=normalize(P-o);
    float c=max(1e-3,-dot(d,n)), F=fresnel(c,1./1.5);
    vec3 q=traca(P-n*2e-3,refract(d,n,1./1.5))*(1.-F)+amb(P,reflect(d,n))*F;
    cor+=min(q,vec3(3.));   // brilho extremo de uma amostra não vira ponto solto
  }
  cor/=float(AMOSTRAS);
  gl_FragColor=vec4(cor*uTopo.w,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(hash12(gl_FragCoord.xy)-.5)/255.;
}
`;

export const FUNDO_VERT = /* glsl */ `
varying vec3 vW;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }
`;

export const FUNDO_FRAG = /* glsl */ `
precision highp float;
varying vec3 vW;
uniform float uNevoa;
${ESTUDIO}
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*ruido(p); p=p*2.03+vec2(7.1,3.3); a*=.5; } return s; }
void main(){
  vec2 q=vW.xy-uHalo.xy;
  vec3 c=clarao(q);
  // fumaça discreta, sempre dentro do clarão
  vec2 s=q*vec2(.55,.32)+vec2(uTempo*.012,-uTempo*.026);
  float f=fbm(s+1.7*fbm(s*1.6+uTempo*.01));
  f=smoothstep(.46,.92,f)*exp(-dot(q,q)/(uHalo.w*uHalo.w*.55));
  c+=mix(uHaloBorda*1.6,uHaloCor,.30)*f*uNevoa*1.5;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(hash12(gl_FragCoord.xy+uTempo)-.5)/200.;
}
`;

export const PISO_VERT = /* glsl */ `
uniform mat4 textureMatrix;
varying vec4 vUv4; varying vec3 vW;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vUv4=textureMatrix*vec4(position,1.); gl_Position=projectionMatrix*viewMatrix*w; }
`;

/** Piso espelhado: reflexo real da cena (Reflector) com desfoque que cresce com a distância. */
export const PISO_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tDiffuse; uniform vec3 color; uniform float uTem;
varying vec4 vUv4; varying vec3 vW;
${ESTUDIO}
void main(){
  vec3 d=normalize(vW-cameraPosition);
  float F=mix(.10+.70*pow(1.-max(0.,-d.y),4.),1.,smoothstep(-.8,-4.,vW.z));
  vec2 onda=(vec2(ruido(vW.xz*3.+uTempo*.10),ruido(vW.xz*3.+9.-uTempo*.08))-.5)*.010*smoothstep(-4.,-1.,vW.z);
  vec2 g=vec2(hash12(gl_FragCoord.xy),hash12(gl_FragCoord.yx+17.))-.5;
  vec3 c;
  if(uTem>.5){
    vec2 uv=vUv4.xy/vUv4.w+onda; c=vec3(0.);
    float b=.0015+.004*smoothstep(0.,3.,abs(vW.z)+abs(vW.x)*.4);
    for(int i=-2;i<=2;i++) for(int j=-1;j<=1;j++) c+=texture2D(tDiffuse,uv+(vec2(float(i),float(j)*2.)+g*vec2(1.,2.))*b).rgb;
    c/=15.;
  } else c=estudio(vW+vec3(0.,.01,0.),normalize(vec3(d.x+onda.x,-d.y,d.z)));
  c*=F*color;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.a=1.;
  gl_FragColor.rgb+=(hash12(gl_FragCoord.xy)-.5)/255.;
}
`;

import { BufferAttribute, Color, DoubleSide, InstancedMesh, MeshStandardMaterial, Object3D, type BufferGeometry, type Texture } from "three";

interface Folha { x: number; y: number; z: number; r: [number, number, number]; v: [number, number, number]; cai: number; fase: number; t: number }

/** Pétalas em 3D que caem em volta do frasco: passam por trás e pela frente dele. */
export class Petalas {
  readonly malha: InstancedMesh;
  private folhas: Folha[];
  private apoio = new Object3D();
  private material: MeshStandardMaterial;

  constructor(private geo: BufferGeometry, ambiente: Texture, n: number, private retrato: boolean) {
    // base escura e ponta clara, pela distância até a base da pétala
    const p = geo.getAttribute("position"), cores = new Float32Array(p.count * 3), c = new Color();
    const base = new Color("#7d0f2e"), ponta = new Color("#f3a3a4");
    for (let i = 0; i < p.count; i++) {
      const k = Math.min(1, Math.max(0, p.getX(i) + 0.5));
      c.copy(base).lerp(ponta, k ** 1.4).toArray(cores, i * 3);
    }
    geo.setAttribute("color", new BufferAttribute(cores, 3));
    this.material = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.55, envMap: ambiente, envMapIntensity: 1.5, emissive: "#5a0b1e", emissiveIntensity: 0.35 });
    this.malha = new InstancedMesh(geo, this.material, n);
    this.malha.frustumCulled = false;
    this.folhas = Array.from({ length: n }, (_, i) => this.nova(i / n));
  }

  private nova(progresso: number): Folha {
    const a = () => Math.random() * Math.PI * 2, larg = this.retrato ? 1.5 : 3.6;
    // duas camadas: a do fundo é mais cheia; na frente passam poucas
    const frente = Math.random() < 0.28;
    return {
      x: (Math.random() - 0.5) * 2 * larg - (this.retrato ? 0 : 0.7), y: 3.1 - progresso * 4.6, z: frente ? 0.75 + Math.random() * 1.1 : -0.7 - Math.random() * 2.2,
      r: [a(), a(), a()], v: [0.4 + Math.random() * 0.9, 0.3 + Math.random() * 0.6, 0.5 + Math.random() * 0.8],
      cai: 0.16 + Math.random() * 0.20, fase: a(), t: 0.10 + Math.random() * 0.13,
    };
  }

  /** `sopro` acelera a queda quando a câmera avança. */
  passo(t: number, dt: number, sopro: number) {
    const o = this.apoio;
    this.folhas.forEach((f, i) => {
      f.y -= f.cai * dt * (1 + sopro * 2.5);
      if (f.y < -1.5) Object.assign(f, this.nova(0));
      // plana de um lado para o outro e gira mais no fim de cada balanço
      const b = Math.sin(t * 0.9 * f.v[1] + f.fase);
      o.position.set(f.x + b * 0.32, f.y + Math.abs(b) * 0.07, f.z + Math.cos(t * 0.6 + f.fase) * 0.10);
      o.rotation.set(f.r[0] + t * f.v[0] * 0.6, f.r[1] + b * 0.9, f.r[2] + t * f.v[2] * 0.35);
      o.scale.setScalar(f.t);
      o.updateMatrix();
      this.malha.setMatrixAt(i, o.matrix);
    });
    this.malha.instanceMatrix.needsUpdate = true;
  }

  descartar() { this.malha.removeFromParent(); this.malha.dispose(); this.material.dispose(); this.geo.dispose(); }
}

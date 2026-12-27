// Os potes têm a mesma forma: gera pote.glb (corpo, tampa, rótulo sem textura) e creme.glb, usados por todas as linhas.
// uso: node separar-pote.mjs <pote-do-blender.glb> <assets/modelos>   (mesmas dependências de compactar-glb.mjs)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, weld } from '@gltf-transform/functions';
import fs from 'node:fs';
const [ent, sai] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const [nome, partes] of [['pote', ['corpo', 'tampa', 'rotulo']], ['creme', ['creme']]]) {
  const d = await io.read(ent), base = n => n.getName().split('.')[0];
  for (const n of d.getRoot().listNodes()) if (n.getMesh() && !partes.includes(base(n))) n.dispose();
  for (const m of d.getRoot().listMaterials()) m.setBaseColorTexture(null);
  for (const n of d.getRoot().listNodes()) if (n.getMesh() && base(n) !== 'rotulo') for (const p of n.getMesh().listPrimitives()) for (const s of p.listSemantics()) if (s.startsWith('TEXCOORD')) p.setAttribute(s, null);
  await d.transform(weld(), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }), dedup(), prune({ keepAttributes: true }));
  await io.write(`${sai}/${nome}.glb`, d); console.log(nome, fs.statSync(`${sai}/${nome}.glb`).size >> 10, 'KB');
}

// Compacta os GLBs exportados pelo Blender. uso: node compactar-glb.mjs <entrada> <saida>
// requer: npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, weld } from '@gltf-transform/functions';
import fs from 'node:fs';
const [ent, sai] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const f of fs.readdirSync(ent).filter(f => f.endsWith('.glb'))) {
  const d = await io.read(`${ent}/${f}`);
  for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) if (!p.getMaterial()?.getBaseColorTexture()) for (const s of p.listSemantics()) if (s.startsWith('TEXCOORD')) p.setAttribute(s, null);
  await d.transform(weld(), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }), dedup(), prune());
  await io.write(`${sai}/${f}`, d); console.log(f, fs.statSync(`${ent}/${f}`).size >> 10, '->', fs.statSync(`${sai}/${f}`).size >> 10, 'KB');
}

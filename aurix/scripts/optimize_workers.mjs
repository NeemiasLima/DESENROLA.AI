// Uso: node scripts/optimize_workers.mjs <pasta com _engineer/_operator> <rig original> <saida>
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,simplify,prune,dedup,textureCompress,meshopt} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready,MeshoptSimplifier.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const [src,rig,out]=process.argv.slice(2);
const tex=[textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:86})];
for(const n of ['engineer','operator']){const d=await io.read(`${src}/_${n}.glb`);await d.transform(prune(),dedup(),weld(),...tex,meshopt({encoder:MeshoptEncoder,level:'medium'}));await io.write(`${out}/${n}.glb`,d)}
{const d=await io.read(rig);for(const a of d.getRoot().listAnimations())a.dispose();await d.transform(prune(),weld(),simplify({simplifier:MeshoptSimplifier,ratio:.1,error:.004}),...tex,meshopt({encoder:MeshoptEncoder,level:'medium'}));await io.write(`${out}/foreman.glb`,d);let t=0;d.getRoot().listMeshes().forEach(m=>m.listPrimitives().forEach(p=>t+=p.getIndices().getCount()/3));console.log('foreman tris',t)}

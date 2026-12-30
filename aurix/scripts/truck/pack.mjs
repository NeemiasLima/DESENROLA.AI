// Junta os conjuntos assados, simplifica a malha, liga as texturas e comprime.
// node scripts/truck/pack.mjs <pasta dos brutos> <saida.glb> <sombra.webp>
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,prune,dedup,meshopt,mergeDocuments,unpartition} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready,MeshoptSimplifier.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const [src,out,sh]=process.argv.slice(2);
const R={tractor:[.3,.004],trailer:[.5,.004],container:[.7,.003],wheels:[.5,.003]};
// simplificação que respeita as normais: preserva os vincos e bordas arredondadas das chapas
const reduce=(q,ratio,error)=>{const ix=q.getIndices(),I=new Uint32Array(ix.getArray()),P=new Float32Array(q.getAttribute('POSITION').getArray()),N=new Float32Array(q.getAttribute('NORMAL').getArray());
 const [o]=MeshoptSimplifier.simplifyWithAttributes(I,P,3,N,3,[.6,.6,.6],null,Math.floor(I.length*ratio/3)*3,error,['LockBorder','ErrorAbsolute']);ix.setArray(o)};
const doc=new Document();const scene=doc.createScene('semi');doc.getRoot().setDefaultScene(scene);
for(const [k,[ratio,error]] of Object.entries(R)){const d=await io.read(`${src}/${k}.glb`);await d.transform(weld());for(const m of d.getRoot().listMeshes())for(const q of m.listPrimitives())reduce(q,ratio,error);mergeDocuments(doc,d)}
const root=doc.getRoot();for(const s of root.listScenes())if(s!==scene){for(const n of s.listChildren())scene.addChild(n);s.dispose()}
const size={tractor:2048,trailer:1024,container:1024,wheel_front:512,wheel_drive:512,wheel_trailer:512};
for(const m of root.listMaterials()){const n=m.getName().replace(/^m_/,'').replace(/\.\d+$/,'');
 if(n.endsWith('_glass')){m.setBaseColorFactor([.003,.0045,.0056,.78]).setAlphaMode('BLEND').setRoughnessFactor(.03).setMetallicFactor(0);continue}
 if(n.endsWith('_light')){m.setBaseColorFactor([.88,.91,.93,1]).setRoughnessFactor(.1).setMetallicFactor(0).setEmissiveFactor([.7,.74,.78]);continue}
 const c=await sharp(`${src}/${n}_c.png`).resize(size[n]).webp({quality:88,smartSubsample:true}).toBuffer();
 // oclusão levemente aberta no meio-tom; ruído do bake suavizado
 const o=await sharp(`${src}/${n}_orm.png`).median(3).resize(size[n]).webp({quality:86,smartSubsample:true}).toBuffer();
 const t=doc.createTexture(n+'_c').setImage(c).setMimeType('image/webp'),u=doc.createTexture(n+'_orm').setImage(o).setMimeType('image/webp');
 m.setBaseColorTexture(t).setBaseColorFactor([1,1,1,1]).setMetallicRoughnessTexture(u).setOcclusionTexture(u).setRoughnessFactor(1).setMetallicFactor(1).setDoubleSided(false)}
await doc.transform(prune({keepLeaves:true}),unpartition(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
let T=0;for(const n of root.listNodes()){const m=n.getMesh();if(m){let t=0;m.listPrimitives().forEach(p=>t+=p.getIndices().getCount()/3);T+=t;console.log(n.getName(),t,m.listPrimitives().length)}}
await io.write(out,doc);console.log('total',T);
await sharp(`${src}/shadow_loaded.png`).blur(1.2).greyscale().webp({quality:80}).toFile(sh);

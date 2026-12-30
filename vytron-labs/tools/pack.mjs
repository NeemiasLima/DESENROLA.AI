// raw GLB/PNG (Blender output) -> web assets: meshopt geometry, WebP textures, one mobile LOD of the arm
import {NodeIO,PropertyType} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {dedup,prune,weld,simplify,meshopt} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptSimplifier,MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs'
const src=process.argv[2];await MeshoptEncoder.ready;await MeshoptSimplifier.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
const go=async(i,o,ratio)=>{const d=await io.read(`${src}/${i}`);const t=[dedup({propertyTypes:[PropertyType.ACCESSOR,PropertyType.MESH]}),prune({keepLeaves:true,keepAttributes:true}),weld()];if(ratio)t.push(simplify({simplifier:MeshoptSimplifier,ratio,error:.0006}))
 t.push(meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:16,quantizeNormal:10,quantizeTexcoord:14}));await d.transform(...t);await io.write(`public/models/${o}`,d);let n=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())n+=p.getIndices().getCount()/3;console.log(o,(fs.statSync(`public/models/${o}`).size/1024|0)+'KB',n,'tris')}
await go('arm_raw.glb','arm.glb');await go('arm_raw.glb','arm-lite.glb',.35);await go('pot_raw.glb','tub.glb')
const PR=['whey','creatine','pulse','hydrate']
const tx=async(im,o,w,q,opt={})=>{const h=opt.h;await sharp(im).resize(w,h).webp({quality:q,effort:5,smartSubsample:true,...opt.w}).toFile(`public/textures/${o}`);console.log(o,(fs.statSync(`public/textures/${o}`).size/1024|0)+'KB')}
const ao=await sharp(`${src}/b_ao.png`).resize(2048).extractChannel(0).raw().toBuffer(),ro=await sharp(`${src}/b_rou.png`).extractChannel(0).raw().toBuffer()
const orm=Buffer.alloc(2048*2048*3);for(let i=0;i<2048*2048;i++){orm[i*3]=ao[i];orm[i*3+1]=ro[i]}
const O=()=>sharp(orm,{raw:{width:2048,height:2048,channels:3}}).png().toBuffer();const ormP=await O()
await Promise.all([tx(`${src}/b_col.png`,'skin-color.webp',4096,94),tx(`${src}/b_col.png`,'skin-color-2k.webp',2048,90),tx(`${src}/b_nrm.png`,'skin-normal.webp',4096,84),tx(`${src}/b_nrm.png`,'skin-normal-2k.webp',2048,88),tx(ormP,'skin-orm.webp',2048,84),tx(ormP,'skin-orm-1k.webp',1024,82),
...PR.map(p=>tx(`${src}/label_${p}_col.png`,`label-${p}.webp`,3072,90,{h:948})),...PR.map(p=>tx(`${src}/label_${p}_mr.png`,`label-${p}-mr.webp`,1024,90,{h:316}))])

// Cycles plates: transparent, so the live tub, fog and embers sit inside them
const plate=async(i,o,w,q)=>{if(!fs.existsSync(`${src}/${i}`))return;await sharp(`${src}/${i}`).resize(w).webp({quality:q,alphaQuality:88,effort:5}).toFile(`public/worlds/${o}`);console.log(o,(fs.statSync(`public/worlds/${o}`).size/1024|0)+'KB')}
fs.mkdirSync('public/worlds',{recursive:true})
for(const p of PR){await plate(`w_${p}.png`,`${p}.webp`,1920,84);await plate(`w_${p}.png`,`${p}-m.webp`,1280,80)}
await plate('w_cave.png','cave.webp',1920,84);await plate('w_whey_hero.png','finale.webp',1920,86)

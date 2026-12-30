import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dequantize,weld,simplify,prune,dedup,resample,textureCompress} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,MeshoptSimplifier.ready]);
export const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
if(process.argv[2]){const d=await io.read(process.argv[2]);await d.transform(dequantize());for(const e of d.getRoot().listExtensionsUsed())if(e.extensionName.includes('meshopt'))e.dispose();await io.write(process.argv[3],d)}

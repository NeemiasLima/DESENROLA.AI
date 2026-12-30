// Extrai HDRIs CC0 (Poly Haven, via pacote @pmndrs/assets) para arquivos .exr locais.
import fs from 'fs';const [src,out,...names]=process.argv.slice(2);for(const n of names){const m=await import('file://'+src+'/'+n+'.exr.js');fs.writeFileSync(`${out}/${n}.exr`,Buffer.from(m.default.split(',')[1],'base64'))}

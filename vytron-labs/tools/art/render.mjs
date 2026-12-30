// Renders the four labels (colour + metal/rough) from real type.
import {createRequire} from 'module';import path from 'path';import {pathToFileURL} from 'url'
const require=createRequire(import.meta.url);const {chromium}=require(process.env.PLAYWRIGHT||'playwright')
const out=process.argv[2];const here=path.dirname(new URL(import.meta.url).pathname)
const b=await chromium.launch();const shot=async(f,h,w,hh,o)=>{const p=await b.newPage({viewport:{width:w,height:hh}});await p.goto(pathToFileURL(f)+h);await p.waitForFunction(()=>document.title=='ok');await p.waitForTimeout(200);await p.screenshot({path:`${out}/${o}`});await p.close()}
for(const p of ['whey','creatine','pulse','hydrate']){await shot(`${here}/label.html`,`?p=${p}`,4096,1264,`label_${p}_col.png`);await shot(`${here}/label.html`,`?p=${p}#mr`,4096,1264,`label_${p}_mr.png`)}
await b.close()

// node dev/page.mjs <saida.jpg> <cols> <w> <h> <query> secao:frac ...
import pw from '/opt/node22/lib/node_modules/playwright/index.js';import {execFileSync} from 'child_process';import fs from 'fs';import os from 'os';import path from 'path';
const [out,cols,w,h,query,...jobs]=process.argv.slice(2);const N=Math.min(+(process.env.N||3),jobs.length);const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pg-'));const base=process.env.BASE||'http://localhost:5199/';
const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all([...Array(N)].map(async(_,k)=>{const c=await b.newContext({viewport:{width:+w,height:+h},hasTouch:+w<900,isMobile:+w<900,reducedMotion:process.env.RM?'reduce':'no-preference'});const p=await c.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('ERR',m.text().slice(0,400)));p.on('requestfailed',r=>console.log('FAIL',r.url()));
await p.goto(base+'?'+query);await p.waitForFunction(()=>!document.querySelector('.ld'),null,{timeout:45000});
for(let i=k;i<jobs.length;i+=N){const [id,f]=jobs[i].split(':');const go=()=>p.evaluate(([id,f])=>{const e=document.getElementById(id);const y=e.getBoundingClientRect().top+scrollY+f*Math.max(0,e.offsetHeight-innerHeight);(window.__jump||((y)=>scrollTo(0,y)))(y)},[id,+f||0]);await go();
await p.waitForTimeout(+(process.env.WAIT||2600));await go();await p.waitForTimeout(500);await p.screenshot({path:`${tmp}/${String(i).padStart(2,'0')}.png`,timeout:45000})}}));
await b.close();execFileSync('montage',[...fs.readdirSync(tmp).sort().map(f=>tmp+'/'+f),'-tile',cols+'x','-geometry','+3+3','-quality','86',out]);

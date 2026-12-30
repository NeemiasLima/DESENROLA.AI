import pw from '/opt/node22/lib/node_modules/playwright/index.js';import fs from 'fs';
const jobs=JSON.parse(fs.readFileSync(process.argv[2]));const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const page=await b.newPage({viewport:{width:1500,height:560}});page.on('console',m=>m.type()=='error'&&console.log(m.text()));page.on('pageerror',e=>console.log(e.message));
await page.goto('http://localhost:5199/dev/view.html');await page.waitForFunction('window.ready');
for(const j of jobs){const r=await page.evaluate(j=>window.show(j.u,j.v,j.o),j);console.log(j.n,JSON.stringify(r));await page.screenshot({path:process.argv[3]+'/'+j.n+'.png'})}
await b.close();

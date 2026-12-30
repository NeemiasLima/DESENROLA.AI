// custo por quadro ao longo da página: node dev/cost.mjs  → chamadas de desenho, triângulos e ms de JavaScript (sem GPU)
import pw from '/opt/node22/lib/node_modules/playwright/index.js';
const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const J=process.argv.slice(2);const g=await b.newPage({viewport:{width:320,height:200}});await g.goto('http://localhost:5199/dev/scene.html?q='+(process.env.Q||'high'));await g.waitForFunction('window.ready');
for(const j of J){const [id,p]=j.split('@');console.log(j.padEnd(26),JSON.stringify(await g.evaluate(([a,b])=>window.cost(a,b),[id,isNaN(+p)?p:+p])))}await b.close();

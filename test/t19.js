const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:400,height:850}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async n => n==='sample' ? Object.assign(async()=>({text:''}),{ limits: async()=>({images:true}), json: async (pr,o) => { window.__pr = pr; return {lesbar:true,haendler:'Muster Druckerei',datum:'2026-12-11',positionen:[{satz:19,brutto:15.9}],kategorie:'Porto',betrieblich:'sicher',drehung:0, rahmen:{x0:0.12,y0:0.095,x1:0.87,y1:0.82}}; } }) : null }; });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(500);
  await p.setInputFiles('#fCam', 'fixtures/beleg.jpg'); await p.waitForTimeout(1500); await p.click('[data-act=accept]'); await p.waitForSelector('#bform', {timeout:20000}); await p.waitForTimeout(500);
  console.log('prompt has drehung:', (await p.evaluate(()=>window.__pr)).includes('drehung'));
  console.log(await p.$eval('details pre', e=>e.textContent)); await p.screenshot({path:'s_crop1.png'});
  await p.click('[data-act=rotb]'); await p.waitForTimeout(800); const d = await p.$eval('.prev img', i=>[i.naturalWidth,i.naturalHeight]); console.log('after manual rotate', d);
  console.log(errs); await b.close(); })();

const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:400,height:850}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async n => n==='sample' ? Object.assign(async()=>({text:''}),{ limits: async()=>({images:true}), json: async () => ({lesbar:true,haendler:'Muster Druckerei',belegnummer:'ON-09936219',datum:'2026-12-11',positionen:[{satz:19,brutto:15.9}],kategorie:'Porto',betrieblich:'sicher'}) }) : null }; });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(500);
  for (let i=0;i<2;i++){ await p.setInputFiles('#fUp', 'fixtures/beleg.jpg'); await p.waitForSelector('#bform', {timeout:20000}); await p.waitForTimeout(400);
    const w = await p.$$eval('.warn', a=>a.map(x=>x.textContent.replace(/\s+/g,' ').slice(0,140))); console.log('scan', i+1, w);
    if (i===1) await p.screenshot({path:'s_dup.png'}); else await p.click('[data-close]'); }
  await p.click('[data-act=nodup]'); await p.waitForTimeout(300); console.log('after nodup', await p.$$eval('.warn', a=>a.length));
  console.log(errs); await b.close(); })();

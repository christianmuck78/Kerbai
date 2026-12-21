const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(() => { window.__mode = 'upstream_error'; window.__calls = [];
    window.claude = { use: async n => n==='sample' ? Object.assign(async()=>({text:''}),{ limits: async()=>({images: window.__mode!=='noimg'}), json: async (pr,o) => { window.__calls.push(o); const m = window.__mode;
      if (m==='ok') return {lesbar:true,haendler:'Muster Druckerei',datum:'2026-12-11',positionen:[{satz:19,brutto:15.9}],kategorie:'Porto',betrieblich:'sicher',vorsteuer_abziehbar:true};
      if (m==='badjson') throw {code:'invalid_json',message:'x',text:'Hier: {"haendler":"Muster","datum":"2026-12-11","positionen":[{"satz":19,"brutto":15.9}]} fertig'};
      throw {code:m,message:m}; } }) : null }; });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(500);
  await p.setInputFiles('#fUp', 'warm.jpg'); await p.waitForTimeout(2500);
  await p.screenshot({path:'s_warm_prev.png'});
  if (await p.$('[data-act=accept]')) { await p.click('[data-act=accept]'); await p.waitForTimeout(1500); }
  console.log('err:', (await p.textContent('.warn')).replace(/\s+/g,' '));
  await p.screenshot({path:'s_err.png'});
  await p.evaluate(()=>window.__mode='ok'); await p.click('.warn [data-act=reread]'); await p.waitForTimeout(1500);
  console.log('after retry warn:', await p.$('.warn')!==null, 'haendler:', await p.inputValue('#b_h'), 'cache:', JSON.stringify(await p.evaluate(()=>window.__calls.map(c=>c.cache))));
  for (const m of ['badjson','noimg','not_granted']) { await p.evaluate(x=>window.__mode=x, m); await p.click('[data-act=reread]'); await p.waitForTimeout(1200);
    const w = await p.$('.warn'); console.log(m, w ? (await w.textContent()).replace(/\s+/g,' ').slice(0,140) : 'no warn, haendler='+await p.inputValue('#b_h')); }
  console.log('errors', errs); await b.close();
})();

const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:400,height:850}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(600); await p.screenshot({path:'s_m0.png'});
  await p.click('.mmenu'); await p.waitForTimeout(300); await p.screenshot({path:'s_m1.png'});
  await p.click('.mlist a[href="#einstellungen"]'); await p.waitForTimeout(500); console.log(location=await p.evaluate(()=>location.hash), await p.evaluate(()=>document.querySelector('dialog').open), !!await p.$('[data-act=aitest]'));
  const d = await (await b.newContext({viewport:{width:1200,height:800}})).newPage(); await d.goto('http://localhost:8765/index.html'); await d.waitForTimeout(500); console.log('desktop visible:', await d.isVisible('.mmenu'));
  console.log(errs); await b.close(); })();

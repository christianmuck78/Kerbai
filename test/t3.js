const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:390,height:844}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://' + process.cwd() + '/../app/index.html'); await p.waitForTimeout(600);
  await p.click('[data-act=demo]'); await p.waitForTimeout(300);
  await p.screenshot({path:'m1.png', fullPage:true});
  await p.evaluate(()=>location.hash='ust'); await p.waitForTimeout(300); await p.screenshot({path:'m2.png', fullPage:true});
  console.log(errs); await b.close(); })();

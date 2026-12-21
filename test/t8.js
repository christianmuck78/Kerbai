const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:1000}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/, r => r.abort());
  // alte Version mit Daten
  await p.goto('http://localhost:8765/index.before-mandant.html'); await p.waitForTimeout(500);
  await p.click('[data-act=demo]'); await p.waitForTimeout(400);
  // neue Version: Migration
  await p.goto('http://localhost:8765/index.html#rechnungen'); await p.waitForTimeout(600);
  console.log('migrated brand:', await p.textContent('#brandFirm'), '| invoices:', (await p.$$('#view [data-re]')).length);
  await p.evaluate(()=>location.hash='einstellungen'); await p.waitForTimeout(300);
  await p.click('[data-act=ttest]'); await p.waitForTimeout(600);
  console.log('test brand:', await p.textContent('#brandFirm'));
  await p.fill('#tName','Zweite Firma GbR'); await p.click('[data-act=tadd]'); await p.waitForTimeout(600);
  console.log('new brand:', await p.textContent('#brandFirm'), 'hash', await p.evaluate(()=>location.hash));
  await p.evaluate(()=>location.hash='belege'); await p.waitForTimeout(300); console.log('belege in new:', (await p.$$('#view [data-be]')).length);
  await p.evaluate(()=>location.hash='einstellungen'); await p.waitForTimeout(300);
  const first = await p.$$eval('input[name=tenant]', e=>e.map(x=>x.value)); await p.check(`input[data-tenant="${first[0]}"]`); await p.waitForTimeout(600);
  console.log('back brand:', await p.textContent('#brandFirm'));
  await p.reload(); await p.waitForTimeout(600); console.log('after reload:', await p.textContent('#brandFirm'), '| list:', await p.$$eval('input[name=tenant]', e=>e.length));
  await p.screenshot({path:'s_mandant.png'});
  // remove test company
  await p.click('[data-act=tdel] >> nth=0'); await p.click('[data-act=tdel2]'); await p.waitForTimeout(500); console.log('after remove list:', await p.$$eval('input[name=tenant]', e=>e.length));
  console.log(errs); await b.close(); })();

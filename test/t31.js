// Fehler einer Rechnung einzeln akzeptieren
const { chromium } = require('playwright'); const V = process.env.VAL || 'val';
(async () => { const b = await chromium.launch(); const errs=[];
  const p = await (await b.newContext({viewport:{width:1100,height:900}})).newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? V+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? V+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : V+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript', headers:{'access-control-allow-origin':'*'}}); });
  await p.goto('http://localhost:8765/app/index.html'); await p.waitForTimeout(500); await p.click('[data-act=ttest]'); await p.waitForTimeout(500);
  await p.goto('http://localhost:8765/app/index.html#eingang'); await p.waitForTimeout(400);
  await p.setInputFiles('#fUp', ['test/fixtures/inv_wrong.pdf']); await p.waitForTimeout(3000); await p.click('[data-act=einall]'); await p.waitForTimeout(4000); await p.goto('http://localhost:8765/app/index.html#rechnungen'); await p.waitForTimeout(500); await p.click('#view [data-task^="FEHLER"]'); await p.waitForTimeout(1500);
  const st = async () => (await p.textContent('#dlgBody .sig.s-r, #dlgBody .sig.s-g')).replace(/\s+/g,' ').slice(0,90);
  console.log('vorher:', await st(), '| Fehler:', (await p.$$('[data-eacc]')).length);
  const n = (await p.$$('#dlgBody .chip.c-r')).length;
  for (let i = 0; i < n; i++) { const bt = await p.$('#dlgBody .item:has(.chip.c-r) [data-eacc]'); if (!bt) break; await bt.click(); await p.waitForTimeout(200); }
  console.log('nachher:', await st(), '| akzeptiert:', (await p.$$('#dlgBody .chip.c-n')).length);
  await p.click('[data-act=esave]'); await p.waitForTimeout(800);
  console.log('gespeichert:', await st(), '| export aktiv:', await p.$eval('[data-act=ezugferd]', x=>!x.disabled));
  await p.click('#dlgBody .item:has(.chip.c-n) [data-eacc]'); await p.waitForTimeout(300); console.log('rückgängig:', await st());
  console.log(errs); await b.close(); })();

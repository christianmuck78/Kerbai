// Vorschaubilder im Bereich Hochladen und im Rechnungsdialog
const { chromium } = require('playwright'); const V = process.env.VAL || 'val';
(async () => { const b = await chromium.launch(); const errs=[];
  const p = await (await b.newContext({viewport:{width:400,height:850}})).newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? V+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? V+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : V+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript', headers:{'access-control-allow-origin':'*'}}); });
  await p.goto('http://localhost:8765/app/index.html'); await p.waitForTimeout(500); await p.click('[data-act=ttest]'); await p.waitForTimeout(500);
  await p.goto('http://localhost:8765/app/index.html#eingang'); await p.waitForTimeout(400);
  await p.setInputFiles('#fUp', ['test/fixtures/RE-2026-035.pdf','test/fixtures/receipt.jpg','test/fixtures/unklar.pdf']); await p.waitForTimeout(7000);
  console.log('invprev img:', !!await p.$('[data-invprev] img')); await p.screenshot({path:'/tmp/v1.png'});
  await p.click('[data-close]'); await p.waitForTimeout(1500);
  console.log('thumbs:', await p.$$eval('img[data-inth]', a=>a.map(x=>x.naturalWidth)));
  await p.screenshot({path:'/tmp/v2.png'});
  await p.click('[data-einview]'); await p.waitForTimeout(2000); console.log('big:', !!await p.$('#einBig img'), (await p.textContent('#dlgBody')).replace(/\s+/g,' ').slice(0,120));
  await p.screenshot({path:'/tmp/v3.png'});
  await p.click('#einRowBig [data-ein$="|beleg"]').catch(e=>console.log('no beleg btn')); await p.waitForTimeout(2500); await p.click('[data-close]').catch(()=>{}); await p.waitForTimeout(800);
  console.log('rows:', await p.$$eval('#view .item', a=>a.map(x=>x.textContent.replace(/\s+/g,' ').trim().slice(0,60))));
  console.log(errs); await b.close(); })();

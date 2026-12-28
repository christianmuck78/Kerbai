// Neuer Ablauf: alles nach "Zu klären", bestätigen, Prüfung in Belege/Rechnungen, kein Arbeitsvorrat
const { chromium } = require('playwright'); const V = process.env.VAL || 'val'; const ORDNER = process.env.ORDNER;
(async () => { const b = await chromium.launch(); const errs=[];
  const p = await (await b.newContext({viewport:{width:400,height:900}})).newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? V+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? V+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : V+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript', headers:{'access-control-allow-origin':'*'}}); });
  const rows = () => p.$$eval('#view .item', a=>a.map(x=>x.textContent.replace(/\s+/g,' ').trim().slice(0,100)));
  await p.goto('http://localhost:8765/app/index.html'); await p.waitForTimeout(500); await p.click('[data-act=ttest]'); await p.waitForTimeout(500);
  console.log('tabbar:', await p.$$eval('#tabbar a span', a=>a.map(x=>x.textContent)), '| side:', await p.$$eval('#sideLinks a span:first-of-type', a=>a.map(x=>x.textContent)).catch(()=>'-'));
  const nRe0 = await p.evaluate(()=>0);
  await p.click('.tabbar .fab'); await p.waitForTimeout(300);
  await p.setInputFiles('#fUp', ['test/fixtures/RE-2026-035.pdf','test/fixtures/receipt.jpg','test/fixtures/unklar.pdf','test/fixtures/beleg.jpg']); await p.waitForTimeout(4000);
  console.log('toast:', await p.$$eval('.toast',a=>a.map(x=>x.textContent).slice(-1))); console.log('zu klären:', (await rows()).slice(0,4));
  // Löschen mit Rückgängig
  await p.click('#view .item:has-text("beleg.jpg") [data-eindel]'); await p.waitForTimeout(300); console.log('nach löschen:', (await p.$$('[data-eindel]')).length);
  // unklar.pdf als Beleg, Rest per Vorschlag
  await p.click('#view .item:has-text("unklar.pdf") [data-ein$="|beleg"]'); await p.waitForTimeout(2500); await p.click('[data-close]').catch(()=>{});
  await p.click('[data-act=einall]'); await p.waitForTimeout(6000); await p.click('[data-close]').catch(()=>{}); await p.waitForTimeout(500);
  console.log('dialog offen nach übernahme:', await p.evaluate(()=>document.querySelector('dialog').open), '| zu klären übrig:', (await p.$$('[data-eindel]')).length);
  console.log('zuletzt:', (await rows()).slice(-4));
  await p.goto('http://localhost:8765/app/index.html#rechnungen'); await p.waitForTimeout(600);
  console.log('rechnungen prüfen:', (await p.textContent('#view .card h2')).trim(), (await rows()).slice(0,3));
  const btn = await p.$('#view .card:first-of-type [data-task]'); if (btn) { await btn.click(); await p.waitForTimeout(1500); console.log('dialog:', (await p.textContent('#dlgBody')).replace(/\s+/g,' ').slice(0,160)); await p.click('[data-act=esave]').catch(e=>console.log('kein esave')); await p.waitForTimeout(600); await p.click('[data-close]').catch(()=>{}); }
  await p.goto('http://localhost:8765/app/index.html#belege'); await p.waitForTimeout(800); console.log('belege-karte:', await p.$$eval('#view .card h2', a=>a.map(x=>x.textContent.trim()).slice(0,2)));
  await p.goto('http://localhost:8765/app/index.html#uebersicht'); await p.waitForTimeout(500); console.log('start zu erledigen:', await p.$$eval('#view .card:has(h2:text("Zu erledigen")) .item b', a=>a.map(x=>x.textContent)));
  await p.goto('http://localhost:8765/app/index.html#vorrat'); await p.waitForTimeout(300); console.log('vorrat ->', await p.textContent('#view h1'));
  // Ordner (Browser ohne Ordner-Merken): webkitdirectory
  await p.goto('http://localhost:8765/app/index.html#eingang'); await p.waitForTimeout(400); console.log('ordner-knopf:', await p.$$eval('[data-act^=dir]', a=>a.map(x=>x.textContent)));
  if (ORDNER) { await p.setInputFiles('#fDir', ORDNER); await p.waitForTimeout(3000); console.log('ordner 1:', await p.$$eval('.toast',a=>a.map(x=>x.textContent).slice(-1))); await p.setInputFiles('#fDir', ORDNER); await p.waitForTimeout(1500); console.log('ordner 2:', await p.$$eval('.toast',a=>a.map(x=>x.textContent).slice(-1))); }
  await p.screenshot({path:'/tmp/u1.png', fullPage:true}); console.log(errs); await b.close(); })();

// Rechnungen: Mehrfachauswahl löschen und Einzellöschen mit Rückfrage
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs=[];
  const p = await (await b.newContext({viewport:{width:400,height:900}})).newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/app/index.html'); await p.waitForTimeout(500); await p.click('[data-act=ttest]'); await p.waitForTimeout(500);
  await p.goto('http://localhost:8765/app/index.html#rechnungen'); await p.waitForTimeout(400); await p.click('[data-ref=alle]'); await p.waitForTimeout(200);
  const n = async () => p.$$eval('#view .list .item[data-re]', a=>a.length); const n0 = await n(); console.log('start', n0);
  await p.click('[data-act=rselon]'); const it = await p.$$('#view .list .item[data-re]'); await it[0].click(); await (await p.$$('#view .list .item[data-re]'))[1].click();
  console.log('bar:', (await p.textContent('.selbar')).replace(/\s+/g,' '), 'dialog offen:', await p.evaluate(()=>document.querySelector('dialog').open));
  await p.click('[data-act=rseldel]'); console.log('frage:', (await p.textContent('#dlgBody')).replace(/\s+/g,' ').slice(0,80)); await p.click('[data-act=rseldel2]'); await p.waitForTimeout(300);
  console.log('nach löschen', await n(), await p.$$eval('.toast',a=>a.map(x=>x.textContent).slice(-1)));
  await p.click('[data-act=rselon]'); await p.click('[data-act=rselall]'); console.log('alle:', (await p.textContent('.selbar')).replace(/\s+/g,' '));
  await p.click('[data-act=rseldel]'); await p.click('[data-act=rseldel2]'); await p.waitForTimeout(300); console.log('nach alle löschen', await n());
  await p.reload(); await p.waitForTimeout(500); await p.click('[data-ref=alle]'); console.log('nach reload', await n(), errs); await b.close(); })();

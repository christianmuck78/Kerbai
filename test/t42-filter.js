// Filter bei „Zu klären“ (unsicher / mit Vorschlag / Rechnung / Beleg), Übernehmen nur für den Filter, Neu erkennen
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:420,height:1100}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  const VAL = process.env.VAL||'val';
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? VAL+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? VAL+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : VAL+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript'}); });
  await p.goto('http://localhost:8765/app/index.html?selftest#eingang'); await p.waitForTimeout(800);
  await p.setInputFiles('#fUp', ['test/fixtures/unklar.pdf', 'test/fixtures/fremd.pdf', 'test/fixtures/beleg.jpg']); await p.waitForTimeout(3000);
  const segs = async () => (await p.locator('[data-einf]').allInnerTexts()).join(' | '); console.log('Filter:', await segs());
  await p.click('[data-einf=unsicher]'); await p.waitForTimeout(200); console.log('unsicher zeigt:', await p.locator('[data-eindel]').count(), 'Übernehmen-Knopf:', await p.locator('[data-act=einall]').count());
  await p.click('[data-einf=beleg]'); await p.waitForTimeout(200); console.log('beleg zeigt:', await p.locator('[data-eindel]').count(), await p.locator('[data-act=einall]').innerText());
  await p.locator('.card', { hasText:'Zu klären' }).first().screenshot({ path: process.env.SHOT || '/tmp/t42.png' });
  // Stammdaten nachtragen, dann neu erkennen: das unsichere PDF bekommt einen Vorschlag
  await p.evaluate(() => window.__kt.run("S.profile.stnr = '214/5678/0000'; S.profile.ustid = 'DE123456789'; save();"));
  await p.click('[data-einf=alle]'); await p.click('[data-act=einneu]'); await p.waitForTimeout(3000); console.log('nach Neu erkennen:', await segs());
  await p.click('[data-einf=beleg]'); await p.click('[data-act=einall]'); await p.waitForTimeout(3000);
  await p.click('[data-einf=alle]').catch(()=>{}); await p.waitForTimeout(300);
  console.log('nach Übernehmen (nur Belege), offen:', await p.locator('[data-eindel]').count());
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();

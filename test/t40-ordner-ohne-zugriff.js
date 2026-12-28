// Browser ohne gemerkten Ordnerzugriff (Safari, Handy, Artefakt): Ordnerliste, Frage beim Hinzufügen, Entfernen, erneut hinzufügen
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:420,height:1000}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  const VAL = process.env.VAL||'val', D = process.env.DIRS;
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? VAL+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? VAL+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : VAL+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript'}); });
  await p.addInitScript(() => { delete window.showDirectoryPicker; });
  await p.goto('http://localhost:8765/app/index.html#eingang'); await p.waitForTimeout(800);
  const box = () => p.locator('.src', { hasText:'Ordner auf diesem Gerät' });
  console.log('leer:', (await box().innerText()).replace(/\n/g,' | '));
  await p.setInputFiles('#fDir', D + '/Belege Q4'); await p.waitForTimeout(500);
  console.log('Frage:', await p.locator('#dlg h2').innerText()); await p.click('[data-dirmode=alles]'); await p.waitForTimeout(1800);
  console.log('zu klären:', await p.locator('[data-eindel]').count());
  await p.setInputFiles('#fDir', D + '/Belege Q3'); await p.waitForTimeout(500); await p.click('[data-dirmode=merken]'); await p.waitForTimeout(800);
  console.log('zwei Ordner, zu klären:', await p.locator('[data-oldel]').count(), await p.locator('[data-eindel]').count());
  await box().screenshot({ path: process.env.SHOT || '/tmp/t40.png' });
  await p.click('[data-oldel="0"]'); await p.waitForTimeout(300); console.log('nach Entfernen:', await p.locator('[data-oldel]').count());
  // Q4 erneut hinzufügen: Frage erscheint wieder, "Auch vorhandene" liest die bekannte Datei noch einmal
  await p.locator('[data-eindel]').first().click(); await p.waitForTimeout(600); // löschen aus Zu klären
  console.log('zu klären nach Löschen:', await p.locator('[data-eindel]').count());
  await p.setInputFiles('#fDir', D + '/Belege Q4'); await p.waitForTimeout(500); console.log('Frage erneut:', await p.locator('#dlg[open] [data-dirmode]').count());
  await p.click('[data-dirmode=alles]'); await p.waitForTimeout(1800); console.log('nach erneutem Hinzufügen zu klären:', await p.locator('[data-eindel]').count(), 'Ordner:', await p.locator('[data-oldel]').count());
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();

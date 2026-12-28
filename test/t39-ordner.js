// Mehrere Ordner auf dem Gerät: hinzufügen, gemeinsam einlesen, nur neue Dateien, entfernen
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:420,height:1000}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  const VAL = process.env.VAL||'val';
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? VAL+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? VAL+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : VAL+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript'}); });
  const pdf = [...fs.readFileSync('test/fixtures/unklar.pdf')];
  await p.addInitScript(bytes => { const mk = (name, files) => ({ kind:'directory', name, files,
      async *entries(){ for (const n of this.files) yield [n, { kind:'file', getFile: async () => new File([new Uint8Array(bytes)], n, { type:'application/pdf', lastModified: 1 }) }]; },
      queryPermission: async () => 'granted', requestPermission: async () => 'granted', isSameEntry: async function(o){ return o.name === this.name; } });
    window.__dirs = [mk('Belege Q3', ['a.pdf']), mk('Belege Q4', ['b.pdf']), mk('Belege Q3', ['a.pdf'])]; window.showDirectoryPicker = async () => window.__dirs.shift(); }, pdf);
  await p.goto('http://localhost:8765/app/index.html#eingang'); await p.waitForTimeout(800);
  console.log('Knopf:', await p.locator('[data-act=dirpick]').innerText());
  await p.click('[data-act=dirpick]'); await p.waitForTimeout(600); await p.click('[data-dirmode=alles]'); await p.waitForTimeout(2000); console.log('nach Q3: zu klären', await p.locator('[data-eindel]').count());
  await p.click('[data-act=dirpick]'); await p.waitForTimeout(600); await p.click('[data-dirmode=alles]'); await p.waitForTimeout(2000); console.log('nach Q4: zu klären', await p.locator('[data-eindel]').count(), 'Ordner:', await p.locator('[data-dirdel]').count());
  await p.click('[data-act=dirpick]'); await p.waitForTimeout(600); console.log('Frage bei doppelt:', await p.locator('#dlg h2').innerText()); await p.click('[data-dirmode=neu]'); await p.waitForTimeout(1000); console.log('Q3 doppelt: Ordner', await p.locator('[data-dirdel]').count());
  await p.click('[data-act=dirscan]'); await p.waitForTimeout(1500); console.log('alle einlesen, keine neuen: zu klären', await p.locator('[data-eindel]').count());
  await p.locator('.src', { hasText:'Ordner auf diesem Gerät' }).screenshot({ path: process.env.SHOT || '/tmp/t39.png' });
  await p.click('[data-dirdel="0"]'); await p.waitForTimeout(300); console.log('nach Entfernen Ordner:', await p.locator('[data-dirdel]').count(), await p.locator('.src', { hasText:'Ordner auf diesem Gerät' }).innerText().then(t=>t.includes('Q4')));
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();

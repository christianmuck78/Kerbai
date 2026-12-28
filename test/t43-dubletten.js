// Dubletten: gleiche Datei beim Hochladen, identische Belege/Rechnungen, nur ähnliche bleiben, zurückholen, alle löschen
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:420,height:1100}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  const VAL = process.env.VAL||'val';
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? VAL+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? VAL+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : VAL+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript'}); });
  await p.goto('http://localhost:8765/app/index.html?selftest#eingang'); await p.waitForTimeout(800);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  await p.setInputFiles('#fUp', ['test/fixtures/fremd.pdf', 'test/fixtures/unklar.pdf']); await p.waitForTimeout(2500);
  await p.setInputFiles('#fUp', ['test/fixtures/fremd.pdf']); await p.waitForTimeout(1500);
  console.log('gleiche Datei: zu klären', await p.locator('[data-eindel]').count(), 'Dubletten', await R('DUP().length'), await R('DUP()[0].of.label'));
  // Daten-Dubletten
  await R(`S.belege.push(
    {id:'b1',created:'2026-12-01',haendler:'Copyshop Nord',datum:'2026-12-01',belegnr:'A-1001',pos:[{satz:19,brutto:23.8}],betrieblich:true,kategorie:'Bürobedarf'},
    {id:'b2',created:'2026-12-20',haendler:'Copyshop Nord',datum:'2026-12-01',belegnr:'A-1001',pos:[{satz:19,brutto:23.8}],betrieblich:null},
    {id:'b3',created:'2026-12-02',haendler:'Bäckerei',datum:'2026-12-02',pos:[{satz:7,brutto:4.2}],betrieblich:true},
    {id:'b4',created:'2026-12-02',haendler:'Bäckerei',datum:'2026-12-02',pos:[{satz:7,brutto:4.2}],betrieblich:true});
    S.rechnungen.push({id:'r1',nummer:'RE-2026-060',kunde:'Atelier Nord',datum:'2026-12-03',netto19:1000,ungeprueft:true},{id:'r2',nummer:'RE-2026-060',kunde:'Atelier Nord',datum:'2026-12-03',netto19:1000});
    saveNow(); 0`);
  await p.waitForTimeout(800);
  console.log('Belege übrig:', await R("S.belege.map(b=>b.id).join(',')"), 'Rechnungen übrig:', await R("S.rechnungen.map(r=>r.id).join(',')"), 'Dubletten:', await R("DUP().map(d=>d.kind+':'+d.id).join(',')"));
  await p.goto('http://localhost:8765/app/index.html?selftest#dubletten'); await p.waitForTimeout(800);
  console.log('Seite:', (await p.locator('#view').innerText()).replace(/\n+/g,' | ').slice(0,400));
  await p.screenshot({ path: process.env.SHOT || '/tmp/t43.png', fullPage:true });
  await p.click('[data-dupback="b2"]'); await p.waitForTimeout(800);
  console.log('nach Zurückholen: b2 da', await R("!!S.belege.find(b=>b.id==='b2')"), 'bleibt nach Speichern', await R("saveNow(); !!S.belege.find(b=>b.id==='b2')"));
  await p.click('[data-act=dupdelall]'); await p.click('[data-act=dupdelall2]'); await p.waitForTimeout(500);
  console.log('nach alle löschen:', await R('DUP().length'));
  // Neuladen: Backfill bewegt nichts doppelt
  await p.goto('http://localhost:8765/app/index.html?selftest#eingang'); await p.waitForTimeout(2500); console.log('nach Neuladen Dubletten:', await R('DUP().length'), 'zu klären', await p.locator('[data-eindel]').count());
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();

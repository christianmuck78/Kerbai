// Anschriftenfeld lernen (ohne Claude) und Kunden bei vorhandenen Rechnungen neu erkennen; Rechnungsnummer wie gedruckt
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1280,height:900}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  const VAL = process.env.VAL||'val';
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? VAL+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? VAL+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : VAL+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript'}); });
  await p.goto('http://localhost:8765/app/index.html?selftest#rechnungen'); await p.waitForTimeout(800);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  const pdfs = ['031','035','039'].map(n => fs.readFileSync(`test/fixtures/RE-2026-${n}.pdf`).toString('base64'));
  // drei Rechnungen anlegen: 031 und 035 geprüft mit richtigem Kunden, 039 ungeprüft mit falsch gelesenem Kunden
  await p.evaluate(async (P) => { const k = window.__kt; await k.run(`(async () => { const P = ${JSON.stringify(P)};
      const mk = async (i, nr, kunde, ung) => { const id = 'r' + i; await putImg('pdf_'+id, P[i]); S.rechnungen.push({ id, quelle:'pdf', nummer:nr, kunde, datum:'2026-11-0'+(i+1), netto19:100, ungeprueft: ung }); };
      await mk(0, 'RE-2026-031', 'Atelier Nord', false); await mk(1, 'RE-2026-035', 'Verlag Ostwind', false); await mk(2, 'RE-2026-039', 'Leistungszeitraum November', true); save(); })()`); }, pdfs);
  await p.evaluate(() => window.__kt.run('ansBackfill()')); await p.waitForTimeout(2500);
  console.log('gelernt:', JSON.stringify(await R('ANS()')));
  await R("UI.rsel = new Set(['r2','r0']); render(); 0"); await p.click('[data-act=rselkunde]'); await p.waitForTimeout(2500);
  console.log('r2 jetzt:', await R("JSON.stringify((({kunde,kStrasse,kPlz,kOrt,kZusatz,nummer})=>({kunde,kStrasse,kPlz,kOrt,kZusatz,nummer}))(S.rechnungen.find(r=>r.id==='r2')))"));
  console.log('r0 unverändert:', await R("S.rechnungen.find(r=>r.id==='r0').kunde"), '| Meldung:', await p.locator('.toast').last().innerText().catch(()=>''));
  console.log('Nummer wie gedruckt:', await R("nrAsPrinted('Rechnung Nr. RE 2026 / 039  vom 1.11.', 'RE2026/039', '')"), '|', await R("nrAsPrinted('Rechnungsnummer: 2026-039', 'RE-2026-039', '2026-039')"));
  const ok = (await R("S.rechnungen.find(r=>r.id==='r2').kunde")) === 'Kanzlei Weber';
  console.log(err || !ok ? 'FEHLER' : 'ALLES OK'); await b.close(); })();

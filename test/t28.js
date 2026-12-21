// Lokaler Rechnungsleser gegen die Muster-PDFs (ohne Claude)
const { chromium } = require('playwright'); const fs = require('fs');
const V = process.env.VAL || 'val';
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? V+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? V+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : V+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript', headers:{'access-control-allow-origin':'*'}}); });
  await p.goto('http://localhost:8765/app/index.html?selftest'); await p.waitForTimeout(500);
  if (process.argv[2] === 'kunden') { await p.click('[data-act=ttest]'); await p.waitForTimeout(400); }
  let bad = 0;
  for (const n of (process.env.SET==='glyph'?['RE-2026-031-glyph','RE-2026-035-glyph','RE-2026-039-glyph']:['RE-2026-031','RE-2026-035','RE-2026-039'])) {
    const bytes = [...fs.readFileSync(`test/fixtures/${n}.pdf`)]; const exp = JSON.parse(fs.readFileSync(`test/fixtures/${n.replace('-glyph','')}.json`));
    const got = await p.evaluate(async by => { const t = await window.__kt.pdfText(new Uint8Array(by)); const red = window.__kt.bankLocal(t.text).red; return { text: t.text, red, j: window.__kt.invLocal(red), fits: window.__kt.invFits(window.__kt.invLocal(red)) }; }, bytes);
    const j = got.j, cmp = [];
    for (const k of ['rechnungsnummer','datum','leistung_von','leistung_bis','faellig']) if ((exp[k]||'') !== (j[k]||'')) cmp.push(`${k}: ${j[k]} ≠ ${exp[k]}`);
    for (const k of ['name','strasse','plz','ort','kundennummer']) if ((exp.kunde[k]||'') !== (j.kunde[k]||'')) cmp.push(`kunde.${k}: ${j.kunde[k]} ≠ ${exp.kunde[k]}`);
    if (exp.positionen.length !== j.positionen.length) cmp.push(`positionen: ${j.positionen.length} ≠ ${exp.positionen.length} ${JSON.stringify(j.positionen.map(x=>x.text))}`);
    else exp.positionen.forEach((e,i) => { const g = j.positionen[i]; for (const k of ['text','menge','einheit','einzelpreis_netto','betrag_netto','gruppe']) if (String(e[k]??'') !== String(g[k]??'')) cmp.push(`pos${i}.${k}: ${g[k]} ≠ ${e[k]}`); if ((e.rabatt_prozent||0) !== (g.rabatt_prozent||0)) cmp.push(`pos${i}.rabatt: ${g.rabatt_prozent} ≠ ${e.rabatt_prozent}`); });
    if (Math.abs((exp.summen.netto||0) - (j.summen.netto||0)) > 0.005) cmp.push(`netto: ${j.summen.netto} ≠ ${exp.summen.netto}`);
    if ((exp.summen.rabatt_prozent||0) !== (j.summen.rabatt_prozent||0)) cmp.push(`rabatt: ${j.summen.rabatt_prozent} ≠ ${exp.summen.rabatt_prozent}`);
    if (got.red.includes('DE89')) cmp.push('IBAN nicht entfernt!');
    bad += cmp.length; console.log(n, got.fits ? 'Summe passt' : 'SUMME PASST NICHT', cmp.length ? '\n  ' + cmp.join('\n  ') : '✓ alles gleich');
    if (process.env.SHOW) console.log(got.text);
  }
  console.log(errs, 'Abweichungen:', bad); await b.close(); })();

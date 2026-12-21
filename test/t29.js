// Rechnungs-PDF ohne Claude (GitHub-Seite) und mit lückenhafter Claude-Antwort
const { chromium } = require('playwright'); const V = process.env.VAL || 'val';
(async () => { const b = await chromium.launch(); const errs=[];
  for (const mode of ['ohne', 'luecke']) {
    const p = await (await b.newContext({viewport:{width:1100,height:900}})).newPage(); p.on('pageerror',e=>errs.push(e.message));
    if (mode === 'luecke') await p.addInitScript(() => { window.claude = { use: async n => n==='sample' ? Object.assign(async()=>({text:''}),{ limits: async()=>({images:true}), json: async () => ({rechnungsnummer:'RE-2026-035',datum:'2026-10-05',kunde:{name:'Verlag Ostwind'},absender:{},positionen:[{text:'Umschlaggestaltung',menge:1,einzelpreis_netto:1700,betrag_netto:1700,satz:19}],summen:{netto:2769.25}}) }) : null }; });
    await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? V+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? V+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : V+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript', headers:{'access-control-allow-origin':'*'}}); });
    await p.goto('http://localhost:8765/app/index.html'); await p.waitForTimeout(500); await p.click('[data-act=ttest]'); await p.waitForTimeout(500);
    await p.goto('http://localhost:8765/app/index.html#eingang'); await p.waitForTimeout(400);
    await p.setInputFiles('#fUp', ['test/fixtures/RE-2026-035-glyph.pdf']); await p.waitForTimeout(5000);
    const body = (await p.textContent('#dlgBody')).replace(/\s+/g,' ');
    const vals = await p.$$eval('#dlgBody input', a => a.map(x=>x.value).filter(Boolean).slice(0,30));
    console.log(mode, '|', body.slice(0,160)); console.log('  felder:', vals.join(' | ').slice(0,500));
  }
  console.log(errs); await b.close(); })();

const { chromium } = require('playwright'); const path=require('path'); const fs=require('fs');
const T = path.resolve('../val/tess');
const map = u => { const m = u.match(/cdn\.jsdelivr\.net\/npm\/(.+)$/); if (!m) return null; let r = m[1];
  r = r.replace(/^tesseract\.js@7\.0\.0\//, 'tesseract.js-7.0.0/package/').replace(/^tesseract\.js-core@7\.0\.0\//, 'tesseract.js-core-7.0.0/package/').replace(/^@tesseract\.js-data\/deu@1\.0\.0\//,'tesseract.js-data-deu-1.0.0/package/'); return path.join(T, r); };
(async () => {
  const b = await chromium.launch();
  for (const mode of (process.argv[2]||'second,upstream,noimg,not_granted').split(',')) {
    const ctx = await b.newContext({viewport:{width:400,height:850}});
    await ctx.route('https://cdn.jsdelivr.net/**', async r => { const f = map(r.request().url()); if (f && fs.existsSync(f)) { const ct = f.endsWith('.wasm')?'application/wasm':f.endsWith('.js')?'text/javascript':'application/octet-stream'; return r.fulfill({path:f, headers:{'content-type':ct,'access-control-allow-origin':'*'}}); } console.log('MISS', r.request().url()); r.abort(); });
    const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.addInitScript(() => { const f = window.fetch; window.fetch = (u,...a) => String(u).startsWith('data:') ? Promise.reject(new TypeError('Failed to fetch')) : f(u,...a); });
    await p.addInitScript(m => { window.__n = 0; window.__log=[];
      const good = {lesbar:true,haendler:'Muster Druckerei',datum:'2026-12-11',positionen:[{satz:19,brutto:15.9}],kategorie:'Porto',betrieblich:'sicher',vorsteuer_abziehbar:true};
      window.claude = { use: async n => (m==='usehang' && n==='sample') ? new Promise(()=>{}) : n==='sample' ? Object.assign(async()=>({text:''}),{ limits: async()=>({images: m!=='noimg'}), json: async (pr,o) => { window.__n++; const img = !!(o&&o.images); window.__log.push(img?'img':'text:'+ (pr.includes('DE00')?'IBAN!':'ok')); if(!img) window.__pr = pr.slice(-700);
        if (m==='second') { if (window.__n===1) throw {code:'upstream_error'}; return good; }
        if (m==='upstream') { if (img) throw {code:'upstream_error'}; return {...good, haendler:'Muster (aus Text)'}; }
        if (m==='noimg') return {...good, haendler:'Muster (Text)'};
        if (m==='hang') { if (img) return new Promise(()=>{}); return {...good, haendler:'Muster (Text nach Timeout)'}; }
        throw {code:m}; } }) : null }; }, mode);
    await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(500);
    const t0=Date.now(); await p.setInputFiles('#fUp', 'fixtures/beleg.jpg'); await p.waitForTimeout(1500); console.log(' dialog open while reading:', await p.evaluate(()=>document.querySelector('dialog').open), '| chip:', await p.evaluate(()=>document.body.innerText.includes('wird gelesen')));
    await p.waitForSelector('#bform', {timeout:150000});
    const w = await p.$('.warn'); console.log(' secs', Math.round((Date.now()-t0)/1000));
    console.log(mode, '| calls', JSON.stringify(await p.evaluate(()=>window.__log)), '| H:', await p.inputValue('#b_h'), '| D:', await p.inputValue('#b_d'), '| B:', await p.$eval('.p_b', e=>e.value).catch(()=>'-'), '|', w ? (await w.textContent()).replace(/\s+/g,' ').slice(0,160) : 'kein Hinweis', errs);
    if (process.argv[3]) console.log(await p.evaluate(()=>window.__pr)); console.log(await p.$eval('details pre', e=>e.textContent).catch(()=>'no log'));
    if (mode==='not_granted') await p.screenshot({path:'s_lokal.png'});
    await ctx.close(); }
  await b.close();
})();

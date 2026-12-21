const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(() => { window.__saved = [];
    window.claude = { use: async (n) => {
      if (n==='downloads') return { save: async ({filename,data}) => { const buf = new Uint8Array(await data.arrayBuffer()); let s=''; for (const c of buf) s+=String.fromCharCode(c); window.__saved.push({filename, b64: btoa(s)}); } };
      if (n==='sample') { const f = async()=>({text:''}); f.json = async () => ({lesbar:true,haendler:'Testhändler',datum:'2026-12-1'+Math.floor(Math.random()*9),positionen:[{satz:19,brutto:+(Math.random()*90+5).toFixed(2)}],kategorie:'Sonstiges',betrieblich:'sicher',vorsteuer_abziehbar:true}); return f; }
      return null; } }; });
  await p.goto('file://' + process.cwd() + '/../app/index.html'); await p.waitForTimeout(600);
  for (const f of ['receipt.jpg','a4.jpg','receipt.jpg','receipt.jpg','a4.jpg','receipt.jpg','receipt.jpg']) { await p.setInputFiles('#fUp', f); await p.waitForTimeout(900); await p.click('[data-act=saveb]'); await p.waitForTimeout(200); }
  await p.evaluate(()=>location.hash='export'); await p.waitForTimeout(300);
  await p.screenshot({path:'v_export2.png', fullPage:true});
  await p.click('[data-act=print]'); await p.waitForTimeout(2000);
  const saved = await p.evaluate(()=>window.__saved); const fs=require('fs');
  for (const s of saved) fs.writeFileSync('t2_'+s.filename, Buffer.from(s.b64,'base64'));
  console.log(saved.map(s=>s.filename), errs); await b.close(); })();

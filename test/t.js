const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.addInitScript(() => {
    window.__saved = [];
    window.claude = { use: async (n) => {
      if (n==='downloads') return { save: async ({filename,data}) => { const buf = new Uint8Array(await data.arrayBuffer()); window.__saved.push({filename, size:buf.length, head:String.fromCharCode(...buf.slice(0,8)), b64: btoa(String.fromCharCode(...buf)) }); } };
      if (n==='sample') { const f = async()=>({text:''}); f.json = async () => ({lesbar:true,haendler:'Trattoria Sole',datum:'2026-12-18',positionen:[{satz:19,brutto:86.40}],kategorie:'Bewirtung',begruendung:'Restaurant',betrieblich:'unsicher',grund_betrieb:'Restaurant ohne Anlass',vorsteuer_abziehbar:true,hinweise:''}); f.limits = async()=>({images:true}); return f; }
      return null; } };
  });
  await p.goto('file://' + process.cwd() + '/../app/index.html');
  await p.waitForTimeout(800);
  await p.click('[data-act=ttest]'); await p.waitForTimeout(300);
  await p.screenshot({path:'s1.png', fullPage:true});
  // scan
  await p.setInputFiles('#fCam', 'blurry.jpg'); await p.waitForTimeout(1200);
  console.log('blurry dialog:', (await p.textContent('#dlgBody')).slice(0,80));
  await p.click('[data-act=retake]').catch(()=>{});
  await p.setInputFiles('#fCam', 'receipt.jpg'); await p.waitForTimeout(1200);
  console.log('sharp dialog:', (await p.textContent('#dlgBody')).slice(0,60));
  await p.screenshot({path:'s2.png'});
  await p.click('[data-act=accept]'); await p.waitForTimeout(1500);
  await p.screenshot({path:'s3.png'});
  await p.click('[data-act=saveb]'); await p.waitForTimeout(300);
  for (const h of ['vorrat','belege','rechnungen','ust','export','stammdaten']) { await p.evaluate(h=>location.hash=h,h); await p.waitForTimeout(300); await p.screenshot({path:`v_${h}.png`, fullPage:true}); }
  await p.evaluate(()=>location.hash='export'); await p.waitForTimeout(300);
  await p.click('[data-act=print]'); await p.waitForTimeout(1500);
  await p.click('[data-act=csvb]'); await p.waitForTimeout(300);
  await p.click('[data-act=backup]'); await p.waitForTimeout(500);
  const saved = await p.evaluate(()=>window.__saved);
  const fs=require('fs'); for (const s of saved){ console.log('saved', s.filename, s.size, s.head); if (s.filename.endsWith('.pdf')) fs.writeFileSync(s.filename, Buffer.from(s.b64,'base64')); }
  // mobile
  await p.setViewportSize({width:390,height:844}); await p.evaluate(()=>location.hash='uebersicht'); await p.waitForTimeout(300); await p.screenshot({path:'m1.png', fullPage:true});
  // reload persistence
  await p.reload(); await p.waitForTimeout(800); console.log('after reload belege text:', (await p.textContent('#view')).includes('Trattoria'));
  console.log('errors:', errs);
  await b.close();
})();

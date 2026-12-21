const { chromium } = require('playwright');
(async () => {
  for (const mode of ['fake','denied']) {
    const b = await chromium.launch({ args: mode==='fake' ? ['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'] : [] });
    const ctx = await b.newContext({ viewport:{width:400,height:800}, permissions: mode==='fake' ? ['camera'] : [] });
    const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.addInitScript(() => { window.claude = { use: async n => n==='sample' ? { json: async () => ({lesbar:true,haendler:'Test',datum:'2026-12-20',positionen:[{satz:19,brutto:10}],kategorie:'Porto',betrieblich:'sicher',vorsteuer_abziehbar:true}) } : null }; });
    await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(500);
    await p.click('#tabbar .fab'); await p.waitForTimeout(2000);
    if (mode==='fake') { await p.screenshot({path:'s_cam.png'}); console.log('live video:', await p.$eval('#camV', v=>v.videoWidth+'x'+v.videoHeight).catch(()=>'none'));
      await p.click('[data-act=snap]'); await p.waitForTimeout(2500); console.log('after snap:', (await p.textContent('#dlgBody')).replace(/\s+/g,' ').slice(0,80)); }
    else { console.log('fallback:', (await p.textContent('#dlgBody')).replace(/\s+/g,' ').slice(0,90)); await p.screenshot({path:'s_cam_fb.png'}); }
    console.log(mode, errs); await b.close(); }
})();

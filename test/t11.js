const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:1000}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/, r => r.abort());
  await p.addInitScript(() => { window.claude = { use: async n => n==='sample' ? { json: async () => ({lesbar:true,haendler:'Telekom Deutschland GmbH',datum:new Date().toISOString().slice(0,10),positionen:[{satz:19,brutto:49.99}],kategorie:'Telefon und Internet',begruendung:'',betrieblich:'unsicher',grund_betrieb:'Telefon',vorsteuer_abziehbar:true,hinweise:''}) } : null }; });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(500);
  await p.click('[data-act=ttest]'); await p.waitForTimeout(500);
  await p.evaluate(()=>location.hash='vorrat'); await p.waitForTimeout(300);
  const tasks = await p.$$eval('#view .item', e=>e.map(x=>x.textContent.replace(/\s+/g,' ').trim().slice(0,110))); console.log(tasks.filter(t=>/STANDARD|PRÜFEN/.test(t)));
  await p.screenshot({path:'s_vorrat_std.png'});
  // Miete ohne Beleg
  await p.click('[data-sbno] >> nth=0'); await p.waitForTimeout(300); console.log('toast:', await p.textContent('.toast'));
  // Upload für nächsten offenen
  const up = await p.$('[data-sbup]'); const key = await up.getAttribute('data-sbup'); console.log('upload for', key);
  await up.click(); await p.setInputFiles('#fUp','a4.jpg'); await p.waitForTimeout(2500);
  console.log('beleg dlg std:', await p.$eval('#b_std', s=>s.options[s.selectedIndex].text), '| betrieblich chip:', (await p.textContent('#dlgBody')).includes('✓ bestätigt'), '| abw:', (await p.textContent('#dlgBody')).includes('weicht vom Standard ab'));
  await p.click('[data-act=saveb]'); await p.waitForTimeout(300);
  await p.evaluate(()=>location.hash='belege'); await p.waitForTimeout(300); await p.screenshot({path:'s_belege_std.png', fullPage:true});
  await p.click('[data-sb] >> nth=0'); await p.waitForTimeout(300); await p.screenshot({path:'s_std_dlg.png', fullPage:true});
  console.log(errs); await b.close(); })();

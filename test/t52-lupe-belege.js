// Lupe bei Belegen: Belegdetail und Dubletten öffnen den Bildbetrachter
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1280,height:900}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/app/index.html?selftest#belege'); await p.waitForTimeout(700);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  await R(`(async()=>{ const c=document.createElement('canvas'); c.width=300; c.height=500; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,300,500); g.fillStyle='#000'; g.font='20px sans-serif'; g.fillText('Testbeleg 59,50',20,60);
    const u = c.toDataURL('image/jpeg',0.8); S.belege = [{id:'z1',created:'2026-12-01',haendler:'Soft GmbH',datum:'2026-12-01',kategorie:'Bürobedarf',pos:[{satz:19,brutto:59.5}],betrieblich:true,vorsteuer:true},{id:'z2',created:'2026-12-02',haendler:'Soft GmbH',datum:'2026-12-01',kategorie:'Bürobedarf',pos:[{satz:19,brutto:59.5}],betrieblich:true,vorsteuer:true}];
    await putImg('z1', u); await putImg('z2', u); S.dismissed = {}; render(); return 1; })()`);
  await R("openBeleg('z1'); 0"); await p.waitForTimeout(300);
  await p.click('#dlg .prev [data-zoom]'); await p.waitForTimeout(300);
  console.log('Belegdetail → Betrachter offen:', await p.evaluate(() => !!document.getElementById('viewer')?.open));
  await p.screenshot({ path: process.argv[2] + '/lupe.png' }); await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press('Escape');
  await p.goto('http://localhost:8765/app/index.html?selftest#dubletten'); await p.waitForTimeout(700);
  const n = await p.locator('#view [data-zoom]').count(); console.log('Lupen unter Dubletten:', n);
  if (n) { await p.locator('#view [data-zoom]').first().click(); await p.waitForTimeout(300); console.log('Dubletten → Betrachter offen:', await p.evaluate(() => !!document.getElementById('viewer')?.open)); }
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();

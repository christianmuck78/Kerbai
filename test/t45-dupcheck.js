// Knopf „Dublettenprüfung durchführen“: Ergebnis auch ohne Fund, mögliche Dubletten verschieben oder verwerfen
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1280,height:900}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.goto('http://localhost:8765/app/index.html?selftest#dubletten'); await p.waitForTimeout(700);
  const R = src => p.evaluate(s => window.__kt.run(s), src);
  await p.click('[data-act=dupcheck]'); await p.waitForTimeout(800); console.log('leer:', (await p.locator('.sig').first().innerText()).replace(/\n/g,' '));
  await R(`S.belege.push(
    {id:'b1',created:'2026-12-01',haendler:'Copyshop Nord',datum:'2026-12-01',belegnr:'A-1001',pos:[{satz:19,brutto:23.8}],betrieblich:true},
    {id:'b2',created:'2026-12-20',haendler:'Copyshop Nord',datum:'2026-12-01',belegnr:'A-1001',pos:[{satz:19,brutto:23.8}],betrieblich:null},
    {id:'b3',created:'2026-12-02',haendler:'Bäckerei Krume',datum:'2026-12-02',pos:[{satz:7,brutto:4.2}],betrieblich:true},
    {id:'b4',created:'2026-12-05',haendler:'Bäckerei Krume',datum:'2026-12-02',pos:[{satz:7,brutto:4.2}],betrieblich:true},
    {id:'b5',created:'2026-12-03',haendler:'Tankstelle',datum:'2026-12-03',pos:[{satz:19,brutto:60}],betrieblich:true},
    {id:'b6',created:'2026-12-06',haendler:'Tankstelle',datum:'2026-12-03',pos:[{satz:19,brutto:60}],betrieblich:true}); 0`);
  await p.click('[data-act=dupcheck]'); await p.waitForTimeout(800);
  console.log('mit Daten:', (await p.locator('.sig').first().innerText()).replace(/\n/g,' '), '| mögliche:', await p.locator('[data-dupmove]').count());
  await p.screenshot({ path: process.env.SHOT || '/tmp/t45.png' });
  await p.click('[data-dupmove^="b4|"]'); await p.waitForTimeout(300); await p.click('[data-dupno="b6"]'); await p.waitForTimeout(300);
  console.log('danach mögliche:', await p.locator('[data-dupmove]').count(), 'Dubletten:', await R("DUP().map(d=>d.id).join(',')"), 'Belege:', await R("S.belege.map(b=>b.id).join(',')"));
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();

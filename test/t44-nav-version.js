// Dubletten immer im Menü, Versionsanzeige, Hinweis auf neue Version
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1280,height:800}})).newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  await p.route(/index\.html\?v=/, r => r.fulfill({ contentType:'text/html', body: fs.readFileSync('app/index.html','utf8').replace(/const KVER = '[^']+'/, "const KVER = '2099-01-01.1'") }));
  await p.goto('http://localhost:8765/app/index.html'); await p.waitForTimeout(800);
  console.log('Menü:', (await p.locator('#sideLinks').innerText()).replace(/\n+/g,' | '));
  await p.click('#sideLinks a[href="#dubletten"]'); await p.waitForTimeout(300); console.log('Seite:', await p.locator('#view h1, #view h2').first().innerText(), '|', await p.locator('.empty').first().innerText());
  console.log('Version:', await p.locator('#saveState').innerText());
  await p.waitForTimeout(5500); console.log('Neue Version erkannt:', await p.locator('[data-act=reload]').count(), await p.locator('.toast').first().innerText().catch(()=>''));
  await p.screenshot({ path: process.env.SHOT || '/tmp/t44.png' });
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();

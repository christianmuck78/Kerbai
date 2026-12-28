// E-Mails: .eml hochladen und Postfach-Abruf über (vorgetäuschten) Worker
const { chromium } = require('playwright'); const fs = require('fs'); const V = process.env.VAL || 'val';
(async () => { const b = await chromium.launch(); const errs=[];
  const p = await (await b.newContext({viewport:{width:400,height:900}})).newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('crash',()=>console.log('CRASH')); p.on('console', m => { if (!/ERR_TUNNEL/.test(m.text())) console.log('console:', m.text().slice(0,120)); }); p.on('dialog', d => console.log('DIALOG', d.message())); p.on('close',()=>console.log('CLOSE'));
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? V+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? V+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : V+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript', headers:{'access-control-allow-origin':'*'}}); });
  let calls = []; await p.route('https://kontor-postfach.test.workers.dev/**', async route => { const body = JSON.parse(route.request().postData()); calls.push({...body, pass: body.pass ? '***' : ''});
    if (body.pass !== 'geheim') return route.fulfill({ status:401, contentType:'application/json', body: JSON.stringify({error:'login_failed', message:'NO AUTH'}) });
    const mails = body.lastUid >= 9 ? [] : [{uid:7, raw: fs.readFileSync('test/fixtures/mail_rechnung.eml').toString('base64')}];
    route.fulfill({ contentType:'application/json', body: JSON.stringify({ ok:true, uidvalidity:4711, lastUid:9, more:false, mails }) }); });
  const rows = () => p.$$eval('#view .item', a=>a.map(x=>x.textContent.replace(/\s+/g,' ').trim().slice(0,110)));
  await p.goto('http://localhost:8765/app/index.html'); await p.waitForTimeout(500); await p.click('[data-act=ttest]'); await p.waitForTimeout(500);
  await p.goto('http://localhost:8765/app/index.html#eingang'); await p.waitForTimeout(400);
  await p.setInputFiles('#fUp', ['test/fixtures/mail_zwei.eml','test/fixtures/mail_ohne.eml']); await p.waitForTimeout(6000);
  console.log('toasts:', await p.$$eval('.toast',a=>a.map(x=>x.textContent))); await p.click('[data-close]').catch(()=>{}); await p.waitForTimeout(400);
  console.log('nach eml:', await rows());
  await p.setInputFiles('#fUp', ['test/fixtures/mail_zwei.eml']); await p.waitForTimeout(1500); console.log('nochmal gleiche mail:', await p.$$eval('.toast',a=>a.map(x=>x.textContent).slice(-1)));
  await p.click('[data-close]').catch(()=>{});
  await p.screenshot({path:'/tmp/m1.png', fullPage:true}); console.log(errs); await b.close(); })();

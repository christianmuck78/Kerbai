// Dropbox-Anbindung mit vorgetäuschten Dropbox-Endpunkten: Einrichtung, PKCE-Rückkehr, Ordnerwahl, nur neue Dateien
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({viewport:{width:400,height:900}}); const p = await ctx.newPage(); let err = 0;
  p.on('pageerror', e => { err++; console.log('ERR', e.message); });
  const VAL = process.env.VAL||'val';
  await p.route('https://cdnjs.cloudflare.com/**', route => { const u = route.request().url(); const f = u.includes('pdf-lib') ? VAL+'/pdf-lib-1.17.1/package/dist/pdf-lib.min.js' : u.includes('worker') ? VAL+'/pdfjs-dist-3.11.174/package/build/pdf.worker.min.js' : VAL+'/pdfjs-dist-3.11.174/package/build/pdf.min.js'; route.fulfill({path:f, contentType:'application/javascript'}); });
  let authUrl = null, tokenBody = null, listCalls = 0, round = 1, dl = [];
  await p.route('https://www.dropbox.com/**', r => { authUrl = r.request().url(); const q = new URL(authUrl).searchParams; r.fulfill({ status:302, headers:{ location: q.get('redirect_uri') + '?code=CODE1&state=' + q.get('state') } }); });
  const J = (r, o) => r.fulfill({ contentType:'application/json', headers:{'access-control-allow-origin':'*'}, body: JSON.stringify(o) });
  const pdf = fs.readFileSync('test/fixtures/unklar.pdf');
  await p.route('https://api.dropboxapi.com/**', r => { const u = r.request().url(), body = r.request().postData() || '';
    if (u.endsWith('/oauth2/token')) { tokenBody = body; return J(r, { access_token:'AT', refresh_token:'RT', expires_in:14400 }); }
    if (u.endsWith('users/get_current_account')) return J(r, { email:'test@example.com' });
    const j = body ? JSON.parse(body) : {};
    if (u.endsWith('files/list_folder') && j.recursive === false) return J(r, { entries: j.path === '' ? [{'.tag':'folder', name:'Belege 2026', path_display:'/Belege 2026'}] : [{'.tag':'folder', name:'Januar', path_display:'/Belege 2026/Januar'}], cursor:'c0', has_more:false });
    if (u.endsWith('get_latest_cursor')) return J(r, { cursor:'CUR1' });
    if (u.endsWith('list_folder/continue')) { listCalls++; return J(r, { entries: round === 1 ? [{'.tag':'file', id:'id:1', rev:'r1', name:'Rechnung Ä.pdf', path_lower:'/belege 2026/rechnung ä.pdf', path_display:'/Belege 2026/Rechnung Ä.pdf', size:pdf.length},{'.tag':'file', id:'id:2', rev:'r1', name:'notiz.txt', path_lower:'/x/notiz.txt', path_display:'/x/notiz.txt', size:5}] : [], cursor:'CUR'+(round+1), has_more:false }); }
    r.fulfill({ status:400, body:'unexpected ' + u }); });
  await p.route('https://content.dropboxapi.com/**', r => { dl.push(r.request().headers()['dropbox-api-arg']); r.fulfill({ body: pdf, contentType:'application/octet-stream', headers:{'access-control-allow-origin':'*'} }); });
  await p.goto('http://localhost:8765/app/index.html#eingang'); await p.waitForTimeout(700);
  console.log('Quelle sichtbar:', await p.locator('text=Dropbox').first().isVisible());
  await p.click('[data-act=dbxsetup]'); await p.waitForTimeout(200);
  console.log('Redirect in Anleitung:', await p.locator('#dlg code').nth(3).textContent());
  await p.fill('#dbx_key', 'KEY123'); await p.click('[data-act=dbxsavekey]');
  await p.waitForURL(/#eingang/); await p.waitForTimeout(1500);
  const q = new URL(authUrl).searchParams; console.log('auth:', q.get('client_id'), q.get('code_challenge_method'), q.get('token_access_type'), q.get('scope'), 'challenge', q.get('code_challenge').length);
  console.log('token body hat verifier:', /code_verifier=/.test(tokenBody), 'kein secret:', !/client_secret/.test(tokenBody), 'url:', p.url());
  await p.click('[data-dbxgo="/Belege 2026"]'); await p.waitForTimeout(300);
  await p.click('[data-dbxadd="/Belege 2026"]'); await p.waitForTimeout(200);
  await p.click('[data-dbxadd2="/Belege 2026|neu"]'); await p.waitForTimeout(500);
  console.log('Ordner:', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>localStorage.getItem(k).includes('dropbox'))) || '{}').toString().length)));
  await p.click('[data-act=dbxscan]'); await p.waitForTimeout(2500);
  const n1 = await p.locator('[data-eindel]').count(); console.log('Zu klären nach Abruf 1:', n1, 'Downloads:', dl);
  round = 2; await p.click('[data-act=dbxscan]'); await p.waitForTimeout(1500);
  console.log('Zu klären nach Abruf 2 (keine neuen):', await p.locator('[data-eindel]').count(), 'Downloads gesamt:', dl.length, 'continue-Aufrufe:', listCalls);
  await p.reload(); await p.waitForTimeout(2500); console.log('nach Neuladen verbunden:', await p.locator('[data-act=dbxscan]').count() === 1, 'Downloads:', dl.length);
  await p.screenshot({ path: process.env.SHOT || '/tmp/t37.png' });
  console.log(err ? 'FEHLER' : 'ALLES OK'); await b.close(); })();

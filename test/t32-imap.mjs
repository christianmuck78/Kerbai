// IMAP-Client des Workers gegen einen Schein-IMAP-Server
import net from 'node:net'; import fs from 'node:fs'; import { Duplex } from 'node:stream';
import { Imap, fetchMails } from '../worker/src/imap.js';
const mails = { 5: fs.readFileSync('test/fixtures/mail_ohne.eml'), 7: fs.readFileSync('test/fixtures/mail_rechnung.eml'), 9: fs.readFileSync('test/fixtures/mail_zwei.eml') };
const bs = { 5: '("text" "plain" ("charset" "utf-8") NIL NIL "7bit" 20 1)', 7: '(("text" "plain" NIL NIL NIL "qp" 10 1)("application" "pdf" ("name" "Rechnung.pdf") NIL NIL "base64" 9000) "mixed")', 9: '(("text" "plain" NIL NIL NIL "qp" 10 1)("application" "pdf" ("name" {14}\r\nRE-2026-050.pdf) NIL NIL "base64" 9000)("image" "jpeg" NIL NIL NIL "base64" 9000 NIL ("attachment" ("filename" "q.jpg"))) "mixed")' };
let lastLogin = '';
const srv = net.createServer(s => { s.write('* OK fake IMAP ready\r\n'); let buf = '';
  s.on('data', d => { buf += d.toString('latin1'); let i; while ((i = buf.indexOf('\r\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 2); const [tag, cmd, ...rest] = l.split(' '); const R = rest.join(' ');
    if (cmd === 'LOGIN') { lastLogin = R; if (R.includes('"falsch"')) s.write(`${tag} NO [AUTHENTICATIONFAILED] Invalid credentials\r\n`); else s.write(`${tag} OK LOGIN done\r\n`); }
    else if (cmd === 'EXAMINE') s.write(`* 3 EXISTS\r\n* OK [UIDVALIDITY 4711] ok\r\n${tag} OK [READ-ONLY] done\r\n`);
    else if (cmd === 'UID' && rest[0] === 'SEARCH') { const ids = R.includes('SINCE') ? [5,7,9] : [5,7,9].filter(x => x > +R.match(/UID (\d+):/)[1]); s.write(`* SEARCH ${ids.join(' ')}\r\n${tag} OK\r\n`); }
    else if (cmd === 'UID' && rest[0] === 'FETCH' && R.includes('BODYSTRUCTURE')) { for (const u of rest[1].split(',')) s.write(`* ${u} FETCH (UID ${u} RFC822.SIZE ${mails[u].length} BODYSTRUCTURE ${bs[u]})\r\n`); s.write(`${tag} OK\r\n`); }
    else if (cmd === 'UID' && rest[0] === 'FETCH') { const u = rest[1]; s.write(`* ${u} FETCH (UID ${u} BODY[] {${mails[u].length}}\r\n`); s.write(mails[u]); s.write(`)\r\n${tag} OK\r\n`); }
    else if (cmd === 'LOGOUT') { s.write(`* BYE\r\n${tag} OK\r\n`); s.end(); }
    else s.write(`${tag} BAD\r\n`); } }); });
await new Promise(ok => srv.listen(0, ok)); const port = srv.address().port;
const run = async o => { const sock = net.connect(port, '127.0.0.1'); await new Promise(ok => sock.once('connect', ok)); const { readable, writable } = Duplex.toWeb(sock); return fetchMails(new Imap(readable, writable), o).finally(() => sock.destroy()); };
const r1 = await run({ user: 'buero@example.de', pass: 'ge"heim\\1' });
console.log('erster Abruf:', r1.uidvalidity, r1.lastUid, r1.mails.map(m => [m.uid, Buffer.from(m.raw, 'base64').length]), 'login quoted:', lastLogin);
const ok1 = r1.mails.length === 2 && r1.mails[0].uid === 7 && Buffer.from(r1.mails[1].raw, 'base64').equals(mails[9]);
const r2 = await run({ user: 'x', pass: 'y', uidvalidity: 4711, lastUid: 7 }); console.log('folgeabruf:', r2.mails.map(m => m.uid), r2.lastUid);
const r3 = await run({ user: 'x', pass: 'y', uidvalidity: 4711, lastUid: 9 }); console.log('nichts neu:', r3.mails.length, r3.lastUid);
let r4 = ''; try { await run({ user: 'x', pass: 'falsch' }); } catch (e) { r4 = e.message + ' imap=' + e.imap; } console.log('falsches passwort:', r4);
console.log(ok1 && r2.mails.length === 1 && r3.mails.length === 0 && r4.includes('AUTHENTICATIONFAILED') ? 'ALLES OK' : 'FEHLER'); srv.close();

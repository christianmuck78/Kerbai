// Kontor-Postfach-Worker: holt auf Anfrage neue Mails mit Anhang per IMAP (z. B. Strato) und gibt sie an die Kontor-App.
// Speichert nichts. Zugangsdaten kommen entweder mit jeder Anfrage aus der App (nur für die Sitzung) oder aus Worker-Secrets.
import { connect } from 'cloudflare:sockets';
import { Imap, fetchMails } from './imap.js';

const cors = (env, origin) => { const allow = (env.ALLOWED_ORIGINS || 'https://christianmuck78.github.io').split(',').map(s => s.trim());
  return { 'Access-Control-Allow-Origin': allow.includes(origin) || allow.includes('*') ? origin || '*' : allow[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type, authorization', 'Vary': 'Origin', 'Cache-Control': 'no-store' }; };
const json = (o, status, h) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...h } });

export default {
  async fetch(req, env) {
    const h = cors(env, req.headers.get('origin') || '');
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    if (req.method !== 'POST') return json({ ok: true, info: 'Kontor-Postfach-Worker. Nur POST.' }, 200, h);
    let b; try { b = await req.json(); } catch (_) { return json({ error: 'bad_json' }, 400, h); }
    let user = b.user, pass = b.pass;
    if (!user || !pass) { // gespeicherte Zugangsdaten nur mit Zugangsschlüssel
      if (!env.IMAP_USER || !env.IMAP_PASS) return json({ error: 'no_credentials' }, 400, h);
      if (!env.ACCESS_TOKEN || req.headers.get('authorization') !== 'Bearer ' + env.ACCESS_TOKEN) return json({ error: 'unauthorized' }, 401, h);
      user = env.IMAP_USER; pass = env.IMAP_PASS; }
    const host = env.IMAP_HOST || 'imap.strato.de', port = +(env.IMAP_PORT || 993); // fest eingestellt: der Worker ist kein offener Proxy
    let sock;
    try { sock = connect({ hostname: host, port }, { secureTransport: env.IMAP_TLS === 'off' ? 'off' : 'on', allowHalfOpen: false });
      const im = new Imap(sock.readable, sock.writable);
      const res = await Promise.race([ fetchMails(im, { user, pass, box: b.box || 'INBOX', uidvalidity: +b.uidvalidity || 0, lastUid: +b.lastUid || 0, days: Math.min(+b.days || 60, 365), max: Math.min(+b.max || 15, 30) }),
        new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('Zeitüberschreitung'), { code: 'timeout' })), 25000)) ]);
      return json({ ok: true, ...res }, 200, h);
    } catch (e) { const code = e.code || (e.imap ? (/AUTH|LOGIN|credential|password/i.test(e.message) ? 'login_failed' : 'imap_error') : 'connect_failed');
      return json({ error: code, message: String(e.message || e).slice(0, 200) }, code === 'login_failed' ? 401 : 502, h);
    } finally { try { sock && sock.close(); } catch (_) {} }
  }
};

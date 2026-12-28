// Kleiner IMAP-Client (nur Lesen) über einen Byte-Stream. Läuft in Cloudflare Workers (cloudflare:sockets) und in Node (Tests).
const enc = new TextEncoder();
const latin1 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return s; };
const q = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';

export class Imap {
  constructor(readable, writable, { log = () => {} } = {}) { this.r = readable.getReader(); this.w = writable.getWriter(); this.buf = new Uint8Array(0); this.n = 0; this.log = log; }
  async more() { const { value, done } = await this.r.read(); if (done) throw new Error('Verbindung beendet'); const b = new Uint8Array(this.buf.length + value.length); b.set(this.buf); b.set(value, this.buf.length); this.buf = b; }
  async line() { for (;;) { const i = this.buf.indexOf(10); if (i >= 0) { const l = latin1(this.buf.subarray(0, i)).replace(/\r$/, ''); this.buf = this.buf.subarray(i + 1); return l; } await this.more(); } }
  async bytes(n) { while (this.buf.length < n) await this.more(); const out = this.buf.slice(0, n); this.buf = this.buf.subarray(n); return out; }
  // Eine Antwortzeile samt eingebetteten Literalen {n}
  async resp() { let text = '', lits = []; for (;;) { const l = await this.line(); const m = l.match(/\{(\d+)\}$/); if (!m) { text += l; return { text, lits }; } text += l + '\u0000' + lits.length + '\u0000'; lits.push(await this.bytes(+m[1])); } }
  async greet() { const g = await this.resp(); if (!/^\* (OK|PREAUTH)/i.test(g.text)) throw new Error('Kein IMAP-Gruß: ' + g.text.slice(0, 80)); }
  async cmd(c, { secret = false } = {}) { const tag = 'k' + (++this.n); this.log('> ' + (secret ? tag + ' LOGIN ***' : tag + ' ' + c)); await this.w.write(enc.encode(tag + ' ' + c + '\r\n')); const untagged = [];
    for (;;) { const r = await this.resp(); if (r.text.startsWith(tag + ' ')) { if (!/^\S+ OK/i.test(r.text)) { const e = new Error(r.text.slice(tag.length + 1, 200)); e.imap = true; throw e; } return untagged; } untagged.push(r); } }
  login(user, pass) { return this.cmd(`LOGIN ${q(user)} ${q(pass)}`, { secret: true }); }
  async select(box) { const u = await this.cmd(`EXAMINE ${q(box)}`); const v = u.map(x => x.text.match(/UIDVALIDITY (\d+)/i)).find(Boolean); const ex = u.map(x => x.text.match(/^\* (\d+) EXISTS/i)).find(Boolean); return { uidvalidity: v ? +v[1] : 0, exists: ex ? +ex[1] : 0 }; }
  async search(crit) { const u = await this.cmd(`UID SEARCH ${crit}`); const l = u.find(x => /^\* SEARCH/i.test(x.text)); return l ? l.text.replace(/^\* SEARCH/i, '').trim().split(/\s+/).filter(Boolean).map(Number) : []; }
  // BODYSTRUCTURE als Text (Literale eingesetzt), um Mails ohne passenden Anhang zu überspringen
  async structures(uids) { if (!uids.length) return {}; const u = await this.cmd(`UID FETCH ${uids.join(',')} (UID RFC822.SIZE BODYSTRUCTURE)`); const out = {};
    for (const r of u) { const t = r.text.replace(/\u0000(\d+)\u0000/g, (m, i) => q(latin1(r.lits[+i]))); const id = t.match(/UID (\d+)/i), sz = t.match(/RFC822\.SIZE (\d+)/i); if (id) out[+id[1]] = { size: sz ? +sz[1] : 0, bs: t }; } return out; }
  async raw(uid) { const u = await this.cmd(`UID FETCH ${uid} (UID BODY.PEEK[])`); for (const r of u) if (r.lits.length) return r.lits[r.lits.length - 1]; return null; }
  async logout() { try { await this.cmd('LOGOUT'); } catch (_) {} try { this.w.releaseLock(); this.r.releaseLock(); } catch (_) {} }
}
export const hasAttachment = bs => /"application" "(pdf|octet-stream)"|"image" "(jpeg|jpg|png|heic|webp)"[^)]*"(attachment|name)"|\.pdf"/i.test(bs) || /"attachment"/i.test(bs) && /\.(pdf|jpe?g|png)"/i.test(bs);
export const imapDate = d => `${d.getUTCDate()}-${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]}-${d.getUTCFullYear()}`;
export const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };

// Ein Abruf: neue Mails mit Anhang seit lastUid (oder seit "days" Tagen), höchstens max Stück
export async function fetchMails(im, { user, pass, box = 'INBOX', uidvalidity = 0, lastUid = 0, days = 60, max = 15, maxBytes = 12e6 }) {
  await im.greet(); await im.login(user, pass); const sel = await im.select(box);
  const fresh = !lastUid || (uidvalidity && sel.uidvalidity !== uidvalidity);
  let uids = fresh ? await im.search(`SINCE ${imapDate(new Date(Date.now() - days * 864e5))}`) : await im.search(`UID ${lastUid + 1}:*`);
  uids = uids.filter(u => fresh || u > lastUid).sort((a, b) => a - b);
  const todo = uids.slice(0, 200), st = await im.structures(todo), mails = []; let bytes = 0, last = fresh ? 0 : lastUid, more = uids.length > todo.length;
  for (const uid of todo) { const s = st[uid]; if (!s) { last = uid; continue; }
    if (!hasAttachment(s.bs)) { last = uid; continue; }
    if (mails.length >= max || bytes + s.size > maxBytes) { more = true; break; }
    if (s.size > maxBytes) { mails.push({ uid, tooBig: true, size: s.size }); last = uid; continue; }
    const raw = await im.raw(uid); if (raw) { mails.push({ uid, raw: b64(raw) }); bytes += raw.length; } last = uid; }
  await im.logout();
  return { uidvalidity: sel.uidvalidity, lastUid: last, more, mails };
}

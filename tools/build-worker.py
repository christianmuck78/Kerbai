#!/usr/bin/env python3
"""Baut worker/kontor-postfach.js: eine einzige Datei zum Einfügen im Cloudflare-Dashboard."""
import pathlib, re
w = pathlib.Path(__file__).resolve().parent.parent / 'worker'
imap = (w/'src/imap.js').read_text().replace('export class', 'class').replace('export const', 'const').replace('export async function', 'async function')
idx = re.sub(r"^import \{ Imap, fetchMails \} from './imap.js';\n", '', (w/'src/index.js').read_text(), flags=re.M)
out = idx.replace("import { connect } from 'cloudflare:sockets';\n", "import { connect } from 'cloudflare:sockets';\n\n" + imap + "\n")
(w/'kontor-postfach.js').write_text('// Automatisch gebaut aus worker/src (tools/build-worker.py). Diese Datei im Cloudflare-Dashboard einfügen.\n' + out)
print('worker/kontor-postfach.js gebaut')

#!/usr/bin/env python3
"""Baut den schlanken Belegleser (leser/index.html) aus app/index.html."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
s = (root/'app/index.html').read_text()
s = s.replace('<title>Kontor – Büro-App für kleine Unternehmen</title>', '<title>Kontor – Belegleser</title>\n<script>window.KONTOR_LESER=true</script>', 1)
assert 'KONTOR_LESER=true' in s
(root/'leser').mkdir(exist_ok=True); (root/'leser/index.html').write_text(s)
print('leser/index.html gebaut')

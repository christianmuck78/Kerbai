# Kontor – Büro-App für kleine Unternehmen (Prototyp)

Eine Web-App (eine einzige HTML-Datei) für Belege, Rechnungen und die Umsatzsteuer-Voranmeldung.
Alle Daten bleiben lokal im Browser (IndexedDB). Läuft als Claude-Artefakt; Claude liest Belege und Rechnungen aus.

## Inhalt

- `app/index.html` – die komplette App (HTML, CSS, JavaScript in einer Datei)
- `test/` – Playwright-Testskripte (`t*.js`) und Testdateien in `test/fixtures/`
- `tools/` – Python-Skripte, die Beispielrechnungen als PDF erzeugen (reportlab)

## Funktionen (Auszug)

- Belege fotografieren oder hochladen; Claude liest Händler, Datum, Beträge, Kategorie, Belegnummer
  - Rückfall: zweiter Versuch, Texterkennung auf dem Gerät (Tesseract), lokale Erkennung
  - automatischer Zuschnitt auf die Belegkanten, Drehen, Licht- und Kontrastausgleich
  - Erkennung doppelter Scans
- Arbeitsvorrat: bestätigen, nachtragen, Doppelbelege, Standardbelege (Miete, Abos …)
- Umsatzsteuer-Voranmeldung: Werte für ELSTER, Ausfüllhilfe, welche Belege in die Vorsteuer zählen
- Ausgangsrechnungen: eigenes PDF hochladen → Prüfung gegen Kundenstamm → ZUGFeRD (PDF/A-3b) bzw. XRechnung 3.0
- Vorlage aus 2–6 alten Rechnungen lernen und neue Rechnungen im eigenen Design schreiben
- Mandanten, Testunternehmen, Rechnungsnummern-Schemata, Leistungskatalog, Rabatte und Gruppen
- Sicherung und verschlüsselter Umzug auf ein neues Gerät

## Datenschutz

- Bankdaten kommen nicht in die App: Die IBAN wird nur lokal aus dem eigenen Rechnungs-PDF gelesen,
  vor jeder Anfrage an Claude entfernt und nie gespeichert.
- An Claude geht nur das Dokument (Belegbild bzw. Rechnungstext ohne Bankdaten), keine Stammdaten.

## Lokal ausprobieren und testen

Externe Bibliotheken (pdf.js, pdf-lib, fontkit, tesseract.js) lädt die App zur Laufzeit von cdnjs bzw. jsDelivr.

```bash
cd app && python3 -m http.server 8765 &
cd ../test && node t5.js      # Beispiel: Rechnungsprüfung, ZUGFeRD, XRechnung
```

Die Tests erwarten Playwright und lokale Kopien der Bibliotheken unter `../val/`
(werden über `page.route` statt der CDN-Adressen ausgeliefert). Ohne `window.claude` simulieren die
Tests Claude-Antworten.

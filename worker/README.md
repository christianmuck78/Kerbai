# Kontor-Postfach-Worker

Der Worker holt auf Anfrage der Kontor-App neue Mails mit PDF- oder Bild-Anhang per IMAP aus deinem Postfach (voreingestellt: Strato, `imap.strato.de:993`) und gibt sie an die App zurück. Er speichert nichts. Das Passwort tippst du in Kontor ein. Es bleibt nur im Arbeitsspeicher der geöffneten App und geht bei jedem Abruf verschlüsselt an diesen Worker.

## Einrichten im Cloudflare-Dashboard (ohne Kommandozeile)

1. Auf dash.cloudflare.com: **Workers & Pages → Erstellen → Worker → „Hello World“**. Als Namen `kontor-postfach` eintragen und auf **Bereitstellen** klicken.
2. **Code bearbeiten** öffnen. Den gesamten Inhalt durch die Datei `worker/kontor-postfach.js` aus diesem Repository ersetzen und auf **Bereitstellen** klicken.
3. Unter **Einstellungen → Variablen und Geheimnisse** diese Variablen anlegen (Typ „Text“):
   - `IMAP_HOST` = `imap.strato.de`
   - `IMAP_PORT` = `993`
   - `ALLOWED_ORIGINS` = `https://christianmuck78.github.io`
4. Die Adresse des Workers kopieren, zum Beispiel `https://kontor-postfach.<dein-name>.workers.dev`.
5. In Kontor auf GitHub unter **Hochladen → E-Mail-Postfach → Einrichtung** die Worker-Adresse eintragen. Dann E-Mail-Adresse und Passwort eingeben und auf **Postfach jetzt prüfen** klicken.

## Mit Kommandozeile

```
cd worker
npx wrangler deploy
```

## Was der Worker tut

- Er meldet sich mit den übergebenen Zugangsdaten an, öffnet den Ordner nur lesend (`EXAMINE`) und markiert nichts als gelesen.
- Beim ersten Mal liest er die letzten 60 Tage, danach nur Mails, die neuer sind als die zuletzt gelesene.
- Er schaut erst in den Aufbau jeder Mail und lädt nur Mails, die wirklich einen PDF- oder Bild-Anhang haben, höchstens 15 pro Abruf.
- Er verbindet sich nur mit dem eingestellten `IMAP_HOST`, damit er nicht für andere Server missbraucht werden kann.

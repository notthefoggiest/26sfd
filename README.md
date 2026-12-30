# MENÜ · Jahresrückblick 2026 – 8bit Flaschendreh

Virtuelles Flaschendrehen fürs Tablet: Startbild → Klick → Menü mit Spieler*innen-Namen.
Am Kreis **mit dem Finger flicken** (Intensität wird erkannt) oder „DREHEN!" drücken.
Danach Kartenhand: **REFLEXION** (Gehirn) oder **AKTION** (Strichmännchen im Kopfstand) –
die ausgewählte Person liest die Karte, „FERTIG" → nächster Dreh.
40 Reflektionsfragen (Du-Form) + 35 Aktionen, Ziehen mit Wiederholung.
Nichts wird gespeichert – rein mündlich.

## Live spielen
Einfach `index.html` im Browser öffnen – 100 % offline, keine externen Aufrufe.
Oder über GitHub Pages: `https://<github-user>.github.io/<repo>/`
(Settings → Pages → Branch `main`, Folder `/ (root)`)

## Dateien
- `index.html` – Einstieg (Startbild, Menü, Spielscreen, Kartenhand)
- `style.css` – 80er-8bit-Look (CRT-Scanlines, Neon, Pixelfont, Querformat)
- `app.js` – Spiellogik (Flick-Steuerung mit Reibung, Zufallsdreh, Karten, Musik/Sounds)
- `data.js` – alle 75 Karten
- `splash.png` – Startbild (Klick → Menü)
- `menu-music.mp3` – Musik (KI-generiert, siehe CREDITS), läuft durchgehend, SOUND-Button unten links
- `VT323-Regular.ttf` + `OFL.txt` – Pixelfont (SIL Open Font License – OFL.txt bitte mitführen!)

## Als App aufs Tablet
Browser-Menü → „Zum Startbildschirm hinzufügen".

## Android-APK (optional)
Capacitor: `npx cap init ... --web-dir .` → `npx cap add android` → Android Studio → Build APK;
Querformat-Sperre via `android:screenOrientation="landscape"` in der AndroidManifest.xml.

## CREDITS
Erstellt mit **Mistral 4.0** und **Claude Sonnet 5.6**.
Titelbild (splash.png): KI-generiert (Claude Sonnet 5.6).
Musik (menu-music.mp3): KI-generiert (NDW-Stil) – Nutzung laut Tool-Lizenz erlaubt.
Font: VT323 (OFL, siehe OFL.txt).

## Anpassungen
- Karten: `data.js` (Reflexionen in Du-Form)
- Farben: `COLORS` in `app.js`
- Schriftgröße: `style.css` (`body { font-size: 28px; }` + Einzelfälle)
- Flick-Physik: `onFlickUp()` in `app.js` (Schwelle 150°/s, Reibung `exp(-1.7*dt)`)
- Kartenhand (Piktogramme, Abstand): `index.html` + `.hand`/`.choice-card` in `style.css`

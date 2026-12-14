# Aeronix – statische Demo-Seite

## Inhalt
- `index.html` – eigenständige Aeronix-Demoseite (HTML, CSS und JavaScript in einer Datei).

## Wichtig
Diese Seite ist eine lokale Demo-Oberfläche. Die Regler verändern nur die Anzeige im Browser
und senden keine Befehle an einen Scooter. Sie enthält keine Firmware-Flash-, Entsperr- oder
Geschwindigkeitsbegrenzungs-Umgehungsfunktion.

## Veröffentlichung mit GitHub Pages
1. ZIP entpacken.
2. `index.html` in den Ordner legen, den GitHub Pages tatsächlich veröffentlicht.
3. Wenn Pages aus dem Repository-Root veröffentlicht wird, kann die Datei dort als `index.html`
   verwendet werden.
4. Wenn das Repository stattdessen per GitHub Actions/Vite gebaut wird, wird diese Datei durch
   den Build-Workflow möglicherweise nicht als fertige Website veröffentlicht. Dann muss die
   Veröffentlichungskonfiguration angepasst werden, damit genau dieser statische Ordner
   veröffentlicht wird.

Das Hochladen/Committen ins Repository ist ein eigener Schritt; das Herunterladen der ZIP-Datei
ändert die bereits veröffentlichte Website nicht automatisch.

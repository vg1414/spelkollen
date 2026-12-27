# Spelkollen

En gemensam översikt över Davids småspel: hur många som spelar, per dag och per spel.

## Funktioner
- Flikar: alla spel, Hörnsten och Passbit. Byt med tryck, svep eller piltangenter.
- Spelare totalt, idag och senaste veckan, nya spelare, hemskärm och notiser. Diagram av glasbitar, 30 dagar (14 i mobilen).
- Meddelanden som spelarna har skickat från spelen (`meddelanden/<spelare>/<dagnummer>-<0–4>`), med prick på fliken tills de är markerade som lästa.
- Pågående partier och matcher, och hur långt spelarna har kommit i Passbits Resan.

## Teknik
Vanlig HTML, CSS och JavaScript utan byggsteg. Läser bara. Det enda den kan ändra är att ta bort meddelanden.
- `js/spelen.js`: spelen och hur deras siffror räknas. Nytt spel: lägg till en post där. `js/data.js` hämtar ur varje spels Firebase, `js/diagram.js` staplarna, `js/bakgrund.js` bitarna bakom, `js/glas.js` ritar glaset.
- Spelens regler och Firebase-inställningar importeras från deras egna publicerade filer (`../hornsten/js/`, `../passbit/js/`). Byts en fil ut där måste sidan kontrolleras.
- Tillgång: varje enhet får ett id per spel, som läggs in för hand under `admin/<id>` = true i spelets databas. Sidan är öppen men siffrorna skyddas av spelens regler.
- Räknaren: `besok/<spelare>` och `dagar/<dagnummer>/<spelare>` i varje spel, utan namn.

- `tjanst/spelpost.js`: notis till mobilen (Pushover) när någon skriver. Körs på Pi:n som användartjänsten `spelpost`, med ett eget konto per spel i `~/.config/spelkollen/spelpost.json`. Texten skickas aldrig med i notisen. Högst en notis var tionde minut och 15 per dygn, resten samlas ihop. Logg: `journalctl --user -u spelpost`.

## Säkerhet
- Meddelanden kan bara läsas av konton under `admin/`, som bara kan läggas in för hand. De får också ta bort meddelanden, men inte ändra dem. En spelare kan inte läsa ens sina egna, inte ändra dem och skicka högst fem per dag på högst 500 tecken.
- All text från spelarna visas med `textContent`, aldrig som HTML. Sidans CSP stoppar främmande kod.
- Alla sidor på vg1414.github.io delar lagring i webbläsaren. Lägg därför aldrig upp främmande kod på den adressen.

## Test
`node test/post.test.mjs` provar notisernas logik, `node test/kontakt.test.cjs <port> <bildmapp>` Skriv till David i båda spelen.

Servera hela `~/projekt`. `node test/webb.test.cjs <port> <bildmapp>` med påhittade siffror (samma som med `?test` i adressen), `node test/ikon.cjs` ritar ikonerna.

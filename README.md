# Spelkollen

En gemensam översikt över Davids småspel: hur många som spelar, per dag och per spel.

## Funktioner
- Flikar: alla spel, Hörnsten och Passbit. Byt med tryck, svep eller piltangenter.
- Spelare totalt, idag och senaste veckan, nya spelare, hemskärm och notiser. Diagram av glasbitar, 30 dagar (14 i mobilen).
- Meddelanden som spelarna har skickat från spelen (`meddelanden/<spelare>/<dagnummer>-<0–4>`), med prick på fliken tills de är markerade som lästa.
- Pågående partier och matcher, och hur långt spelarna har kommit i Passbits Resan.

## Teknik
Vanlig HTML, CSS och JavaScript utan byggsteg. Läser bara, ändrar ingenting.
- `js/spelen.js`: spelen och hur deras siffror räknas. Nytt spel: lägg till en post där. `js/data.js` hämtar ur varje spels Firebase, `js/diagram.js` staplarna, `js/bakgrund.js` bitarna bakom, `js/glas.js` ritar glaset.
- Spelens regler och Firebase-inställningar importeras från deras egna publicerade filer (`../hornsten/js/`, `../passbit/js/`). Byts en fil ut där måste sidan kontrolleras.
- Tillgång: varje enhet får ett id per spel, som läggs in för hand under `admin/<id>` = true i spelets databas. Sidan är öppen men siffrorna skyddas av spelens regler.
- Räknaren: `besok/<spelare>` och `dagar/<dagnummer>/<spelare>` i varje spel, utan namn.

## Test
Servera hela `~/projekt`. `node test/webb.test.cjs <port> <bildmapp>` med påhittade siffror (samma som med `?test` i adressen), `node test/ikon.cjs <port>` ritar ikonen.

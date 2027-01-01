# Ändringar

## 2027-01-01 - Node utan Maglev

- Tjänsten startas med `--no-maglev`. Node 26 kunde ibland byta ut tecken som tankstreck mot skräptecken i text (fel i Maglev, mätt på Pi:n; 26.15.1 har det kvar). Ta bort tillägget när en rättad version finns.

## 2026-12-28
- Passbits flik visar rätt siffror igen. Den läste världarnas former i ett gammalt format, kraschade och lät förra spelets siffror stå kvar.
- Nya världar visas i sin egen färg.
- Går en flik inte att visa syns felet i stället för ett annat spels siffror.

## 2026-12-27
- Första versionen: flikar för alla spel, Hörnsten och Passbit.
- Notisen om nya meddelanden öppnar Spelkollen, och skickas om ifall den inte gick fram.
- Egen ikon: ett förstoringsglas över ett stigande diagram.
- Meddelanden kan tas bort, ett i taget eller alla på en gång.
- Passbit: nivåer och världar efter nivå 100 visas, om någon har kommit dit.

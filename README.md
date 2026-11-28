# Familie Vion Meert — Secret Santa

Familie-website om te zien voor welk kind jij een cadeautje koopt.

1. Open de site.
2. Kies je naam.
3. Vul je persoonlijke kerstwoord in.
4. Je kind verschijnt op het scherm.

De trekking zit versleuteld in de site. Zonder de juiste code is die niet te lezen.

## Wie heeft er al gekeken?

Als iemand een juiste code invoert, komt er een rij in de Google Spreadsheet [Secret Santa - wie heeft gekeken](https://docs.google.com/spreadsheets/d/1ASMDkev7ukxOK8cAZUdbfkaktruYwIfePe9riYT03FY/edit): tijdstip (Brussel), naam en een korte aanduiding van toestel/browser. Het kind en de code worden niet meegestuurd.

### Web-app eenmalig publiceren

1. Open de spreadsheet [Secret Santa - wie heeft gekeken](https://docs.google.com/spreadsheets/d/1ASMDkev7ukxOK8cAZUdbfkaktruYwIfePe9riYT03FY/edit).
2. Kies in het menu **Extensies → Apps Script**.
3. Verwijder de voorbeeldcode en plak de inhoud van [`google-apps-script/Code.gs`](google-apps-script/Code.gs). Klik op **Opslaan**.
4. Klik rechtsboven op **Implementeren → Nieuwe implementatie**. Kies bij het tandwiel **Web-app**.
   - *Uitvoeren als*: **Ik**
   - *Wie heeft toegang*: **Iedereen**
5. Klik **Implementeren**, geef toestemming met je Google-account (bij "Google heeft deze app niet geverifieerd": **Geavanceerd → Ga naar … (onveilig)**; het is je eigen script).
6. Kopieer de **URL van de web-app** (eindigt op `/exec`).
7. Plak die URL in `app.js` bij `const LOG_URL = "";`, commit en push.
8. Test: open de site, kies je naam, vul je code in. In de spreadsheet verschijnt een nieuwe rij. Het kind zie je daar niet.

Zonder die URL doet de site gewoon verder; er wordt dan niets gelogd. Pas je later `Code.gs` aan? Kies dan **Implementeren → Implementaties beheren → bewerken → Nieuwe versie**, zodat de URL hetzelfde blijft.

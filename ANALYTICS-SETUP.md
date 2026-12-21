# DHC GA4 / GTM beállítás

## Azonosítók
- GTM konténer: `GTM-K7JXNLGD`
- GA4 mérési azonosító: `G-RBW9EQS3GP`

## Mit tartalmaz a weboldal kódja?
- Hozzájárulási panel minden HTML-oldalon.
- Analitikai címkék csak az analitikai hozzájárulás után töltődnek be.
- Google Consent Mode v2 alapállapot: analytics és advertising consent denied.
- A látogató a beállításokat később újra megnyithatja.
- Data Layer események: `dhc_phone_click`, `dhc_whatsapp_click`, `dhc_email_click`, `dhc_quote_cta_click`, `dhc_form_submit_attempt`.
- A form submit esemény próbálkozást jelent, nem igazolt sikeres ajánlatkérést. Sikeres lead eseményt a szerver sikeres válasza után kell hozzáadni a chat.js-hez, külön teszteléssel.

## Kötelező GTM-konténer konfiguráció
A konténer azonosító önmagában nem hozza létre a GA4-címkéket. A GTM felületén:
1. Hozz létre egy Google tag címkét a `G-RBW9EQS3GP` azonosítóval.
2. Trigger: Initialization - All Pages (a konténer csak hozzájárulás után töltődik be).
3. Ellenőrizd, hogy a Google tag Consent Settings része az analytics_storage hozzájárulást igényli.
4. Hozz létre GA4 eseménycímkéket a fenti egyedi Data Layer eseményekhez, és rendeld őket a megfelelő Custom Event triggerhez.
5. A `dhc_form_submit_attempt` ne legyen konverziónak jelölve. Csak a később hozzáadott, sikeres backend-válasz után küldött `dhc_lead_success` eseményt jelöld konverziónak.
6. Preview módban teszteld az elfogadást, elutasítást, visszavonást, oldalmegtekintést és kattintási eseményeket. Csak teszt után publikáld a konténert.

## Korlátok / ellenőrzés
- A weboldal forrása csak a GTM konténert tölti be; a Google tag és az eseménycímkék a GTM felületén konfigurálandók.
- A GA4 property és web stream létezését, valamint a tulajdonhoz tartozó hozzáférést a Google Analytics felületén ellenőrizni kell.
- A marketing hozzájárulás jelenleg elő van készítve, de nincs marketing pixel/címke bekötve.
- A sütitájékoztató véglegesítéséhez ellenőrizni kell a Google adatfeldolgozási feltételeit, a tényleges cookie-neveket, megőrzési időket és adattovábbításokat.

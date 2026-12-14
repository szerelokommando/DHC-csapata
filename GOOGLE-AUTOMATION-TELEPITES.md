# DHC e-mail és időpont-egyeztetés telepítése

A kód a DHC weboldal GitHub-tárhelyén található:
- Google Apps Script: `google-apps-script/dhc-automation.gs`
- Cloudflare Worker: `worker/src/index.js`

## 1. Google Apps Script

1. Jelentkezz be a `dhcdhc62@gmail.com` Google-fiókba.
2. Nyisd meg https://script.google.com/ és hozz létre egy új projektet.
3. A szerkesztőben töröld az alapértelmezett kódot, és másold be a GitHubon található `google-apps-script/dhc-automation.gs` teljes tartalmát.
4. A projekt beállításainál állítsd az időzónát `Europe/Budapest` értékre.
5. A Projektbeállítások / Script properties részen hozz létre két tulajdonságot:
   - `DHC_AUTOMATION_SECRET`: hosszú, véletlenszerű titok. Ezt ne tedd közzé, és ne küldd el chatben.
   - `DHC_CALENDAR_ID`: `dhcdhc62@gmail.com`
6. Futtasd le egyszer a `testAuthorization` függvényt, és engedélyezd a Gmail- és Google Naptár-hozzáférést.
7. Telepítés / Új telepítés / Webalkalmazás:
   - Végrehajtás mint: Én
   - Hozzáférés: Bárki
   - Telepítsd, majd másold ki a Webalkalmazás URL-jét, amely `/exec` végződésű.

## 2. Cloudflare Worker

A Cloudflare Dashboardon nyisd meg a Workers & Pages / `dhc-ai-api` / Settings / Variables and Secrets részt.

Hozz létre:
- Text variable: `GOOGLE_AUTOMATION_URL` = az előző pontban kimásolt teljes `/exec` URL.
- Secret: `GOOGLE_AUTOMATION_SECRET` = pontosan ugyanaz a titok, mint a Google Apps Script `DHC_AUTOMATION_SECRET` tulajdonsága.

Mentsd el, majd a Worker új deploy-ját indítsd el.

## 3. Működés

- Minden beérkező ajánlatkérés bekerül a D1 adatbázisba.
- A DHC a `dhcdhc62@gmail.com` címre kap értesítést.
- Az ügyfél automatikus e-mailt kap a beérkezésről.
- Ha az ügyfél az „Amint lehetséges” lehetőséget választotta, a DHC e-mailben külön időpont-ajánló kérdőívet kap.
- A DHC megadja a dátumot, kezdést, időtartamot és megjegyzést.
- Az ügyfél elfogadhatja az időpontot vagy másikat kérhet.
- A DHC Google Naptárába csak az ügyfél elfogadása után kerül be a munkavégzés.
- Az ügyfél visszaigazoló e-mailt és Apple Naptár-kompatibilis ICS mellékletet, valamint Google Naptár-linket kap.

Fontos: a régi Apps Script telepítés nem frissül automatikusan a forráskód módosításától. A friss kódot új verzióként telepíteni kell, és a Cloudflare Workerben az URL-t és titkot is be kell állítani.

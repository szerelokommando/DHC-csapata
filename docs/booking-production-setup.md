# DHC online foglalónaptár – élesítési útmutató

A foglalónaptár csak akkor tekinthető élesnek, ha az alábbi komponensek ugyanazt a foglalási állapotot kezelik: Cloudflare Worker, D1 adatbázis, Google Apps Script és Google Calendar.

## 1. Cloudflare D1

A `dhc-leads` adatbázison egyszer futtasd le a `worker/migrations/0002_booking_holds.sql` migrációt. A `booking_holds` tábla meglétét a `SELECT name FROM sqlite_master WHERE type='table' AND name='booking_holds';` lekérdezéssel ellenőrizheted.

## 2. Cloudflare Worker

A `dhc-ai-api` Workernek az alábbi beállításokra van szüksége:
- D1 binding: `DB` → `dhc-leads`
- `GOOGLE_AUTOMATION_URL`: a telepített Apps Script Web App /exec URL-je
- `GOOGLE_AUTOMATION_SECRET`: ugyanaz a titok, mint az Apps Script `DHC_AUTOMATION_SECRET` Script Property értéke
- a meglévő Gemini API-kulcs és modellbeállítások

A Worker kódot a `worker/` könyvtárból kell deployolni. A `GOOGLE_AUTOMATION_SECRET` értékét titkos változóként kell tárolni, nem szabad a Git repóba írni.

## 3. Google Apps Script

Másold be a teljes `google-apps-script/dhc-automation.gs` fájlt az Apps Script projektbe. A Script Properties között legyen:
- `DHC_AUTOMATION_SECRET`: ugyanaz a titok, mint a Worker titkos változója
- `DHC_CALENDAR_ID`: `dhcdhc62@gmail.com`
- `DHC_WORKER_SYNC_URL`: `https://dhc-ai-api.david-varadi7146.workers.dev/api/booking-sync`

Ezután telepíts új Web App verziót:
- Execute as: Me
- Who has access: Anyone

A telepítés után egyszer futtasd a `testAuthorization()` függvényt, engedélyezd a Gmail-, Calendar- és külső URL-hozzáférést, majd futtasd a `setupExpiryTrigger()` függvényt, és engedélyezd az időzített triggert.

## 4. Weboldal

Az `assets/config.js` fájlban az `apiBase` a Worker URL-je legyen. A jelenlegi érték:
`https://dhc-ai-api.david-varadi7146.workers.dev`

## 5. Kötelező éles tesztek

1. Foglaltság lekérése egy ismert szabad és egy ismert foglalt napra.
2. Új ügyfélfoglalás: D1 pending hold, zöld Google Calendar esemény, admin és ügyfél e-mail.
3. Ütköző második foglalás: 409-es elutasítás, dupla esemény nem jöhet létre.
4. Admin által felajánlott új időpont: a naptár és a D1 hold is az új intervallumot tárolja.
5. Ügyfél elfogadása: D1 confirmed, végleges Google Calendar esemény, visszaigazoló e-mail.
6. 24 órás lejárat: D1 expired, a függő naptáresemény törlődik, az idősáv ismét szabad.
7. ASAP ajánlatkérés, amelynél az ügyfél nem választott előre időpontot: az admin ajánlata hozzon létre D1 holdot és naptáreseményt.

Ne hirdesd élesnek a foglalót addig, amíg mind a hét teszt sikeresen nem futott le.

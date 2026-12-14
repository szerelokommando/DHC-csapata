# DHC weboldal és AI igényfelmérő

A repository többoldalas, mobilbarát weboldalt, Gemini-alapú beszélgető felületet, Cloudflare Worker API-t és D1 adatbázissémát tartalmaz.

## Weboldal
A GitHub Pages a `main` branch gyökérmappájából szolgálja ki az oldalt:
https://szerelokommando.github.io/DHC-csapata/

## AI háttér telepítése és frissítése

1. A Cloudflare Worker neve: `dhc-ai-api`.
2. A D1 adatbázis binding neve: `DB`. A `worker/wrangler.toml` fájlban szereplő adatbázis-azonosítónak a saját D1 adatbázisodra kell mutatnia.
3. A D1 adatbázison futtasd le a `worker/schema.sql` fájlt (csak első telepítéskor szükséges).
4. A Worker titkos változója legyen beállítva: `GEMINI_API_KEY`. Ezt Secretként tárold, ne GitHub-fájlban.
5. A Worker változói: `GEMINI_MODEL=gemini-3.8-flash` és `ALLOWED_ORIGINS=https://dhctakaritas.hu,https://www.dhctakaritas.hu,https://szerelokommando.github.io`.
6. A `worker/wrangler.toml` az engedélyezett webes eredeteket is tartalmazza: `https://dhctakaritas.hu`, `https://www.dhctakaritas.hu` és a GitHub Pages tesztcím. Ha a Cloudflare Dashboardban külön `ALLOWED_ORIGINS` változó van beállítva, annak értékét is egyeztesd ezekkel. Wrangler CLI esetén a `worker` mappából futtasd: `wrangler deploy`. A Cloudflare irányítópulton a Worker új verzióját is telepítheted a friss fájlok feltöltése után.
7. A weboldal az `assets/config.js` fájlban megadott Worker URL-t használja.
8. Ellenőrzés: nyisd meg a Worker `/api/health` végpontját. A válaszban az `ok`, `apiKeyConfigured`, `modelConfigured` és `databaseConfigured` mezőket ellenőrizd. Az utóbbi háromnak éles használatnál `true` értéket kell mutatnia.

## Belső árlista az AI-hoz

A `worker/src/pricing.js` tartalmazza a DHC belső irányárait és az árközlés szabályait. A `worker/src/index.js` ezt a fájlt importálja, és minden AI-beszélgetés rendszerutasításába beilleszti. Ez nem publikus webes árlista. A módosítás csak a Cloudflare Worker újratelepítése után lép életbe.

Az AI kizárólag hozzávetőleges induló árakat közölhet, végleges ajánlatot nem adhat. Üzleti, rendszeres, nagy volumenű és speciális munkáknál egyedi felmérést kell kérnie. A dokumentumban nem szereplő felárat, kedvezményt, óradíjat vagy minimumdíjat nem találhat ki.

## Biztonság és adatvédelem

Az API-kulcsot soha ne tedd GitHubra vagy frontend JavaScriptbe. Az `ALLOWED_ORIGINS` a DHC GitHub Pages pontos originjére van szűkítve. Éles használat előtt szükséges az adatkezelési tájékoztató véglegesítése, megőrzési idő és törlési folyamat meghatározása, valamint rate limit és botvédelem beállítása. A jelenlegi adatkezelési oldal tervezet, nem jogi tanács.

A leadek a D1 adatbázisban tárolódnak; admin felület és automatikus e-mail értesítés jelenleg nincs.

# DHC weboldal és AI igényfelmérő

A repository többoldalas, mobilbarát weboldalt, Gemini-alapú beszélgető felületet, Cloudflare Worker API-t és D1 adatbázissémát tartalmaz.

## Weboldal
A GitHub Pages a `main` branch `/(root)` mappájából szolgálja ki az oldalt. A weboldal címe: https://szerelokommando.github.io/DHC-csapata/

## AI háttér telepítése
1. Cloudflare-fiókban hozz létre egy D1 adatbázist `dhc-leads` néven.
2. Futtasd a `worker/schema.sql` fájlt az adatbázison.
3. A `worker/wrangler.toml` fájlban cseréld a database_id értékét a saját D1 azonosítódra.
4. Telepítsd a Wrangler CLI-t: `npm install -g wrangler`, majd `wrangler login`.
5. A `worker` mappában add meg a titkos kulcsot: `wrangler secret put GEMINI_API_KEY`.
6. Telepítsd: `wrangler deploy`.
7. A Worker URL-jét írd be az `assets/config.js` apiBase mezőjébe, majd commitold a módosítást.
8. Ellenőrzés: a Worker `/api/health` végpontja `ok:true` választ adjon.

## Biztonság és adatvédelem
Az API-kulcsot soha ne tedd GitHubra vagy frontend JavaScriptbe. Az ALLOWED_ORIGINS már a DHC GitHub Pages pontos originjére van szűkítve. Éles használat előtt szükséges a Cloudflare és Gemini adatkezelési feltételeinek ellenőrzése, az adatkezelési tájékoztató véglegesítése, megőrzési idő és törlési folyamat meghatározása, valamint rate limit és botvédelem beállítása. A jelenlegi adatkezelési oldal tervezet, nem jogi tanács.

A rendszer nem ad automatikus árat és nem vállal munkát a vállalkozó nevében. A leadek a D1 adatbázisban tárolódnak; admin felület és automatikus e-mail értesítés jelenleg nincs.
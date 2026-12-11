# DHC – Dirty House Cleaning

A DHC nyilvános, többoldalas weboldala és az AI-alapú igényfelmérő forráskódja.

**Élő oldal:** https://szerelokommando.github.io/DHC-csapata/

## Tartalom
- Többoldalas, mobilbarát weboldal
- Szolgáltatások, céges partnerek, referenciák, karrier, kapcsolat
- AI-ajánlatkérő felület
- Cloudflare Worker backend és D1 adatbázisséma

## AI telepítése
A chat csak a Cloudflare Worker és a Gemini API-kulcs beállítása után működik. Részletes útmutató: [README-TELEPITES.md](README-TELEPITES.md).

Az API-kulcsot tilos a GitHubra vagy a böngészőben futó JavaScriptbe feltölteni. A weboldal jelenleg még nem kapcsolódik működő Workerhez.

## Fontos
Az adatkezelési oldal tervezet, nem végleges jogi dokumentum. Éles ügyféladat-kezelés előtt ki kell tölteni a vállalkozás hivatalos adatait, meg kell határozni a jogalapot és a megőrzési időt, valamint ellenőrizni kell a külső AI-szolgáltató adatkezelési feltételeit.
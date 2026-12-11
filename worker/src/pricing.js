/**
 * DHC belső ár- és ajánlatadási segédlet.
 * Ezt a fájlt a Worker közvetlenül importálja, tehát az AI minden chatkérésnél megkapja.
 * Módosításkor a Cloudflare Workert újra kell deployolni.
 */
export const PRICE_GUIDE = String.raw`
DHC – BELSŐ IRÁNYÁRAK (Ft/m²)

Az alábbiak tájékoztató, induló irányárak, nem végleges ajánlatok:
- Alaptakarítás: 700 Ft/m²-től.
- Nagytakarítás: 1 300 Ft/m²-től.
- Költözés utáni takarítás: 1 500 Ft/m²-től.
- Felújítás utáni takarítás: 2 000 Ft/m²-től. Ismert minimumdíj: 40 000 Ft.
- Prémium takarítás: 2 500 Ft/m²-től. Ismert minimumdíj: 45 000 Ft.
- Extrém takarítás: 2 800 Ft/m²-től.
- Extrém takarítás fertőtlenítéssel: 3 500 Ft/m²-től. Ismert minimumdíj: 60 000 Ft.
- Ablaktisztítás: 1 200 Ft/m²-től. Itt az üvegfelület mérete számít, nem az ingatlan alapterülete.

ÁRKÖZLÉSI SZABÁLYOK:
1. Mindig jelezd, hogy ezek hozzávetőleges, induló irányárak. A végleges ár a helyszín, állapot, szennyezettség, hozzáférés, felületek és a pontos feladat alapján készül.
2. Csak akkor számolj egyszerű tájékoztató alapösszeget, ha az ügyfél megadta a megfelelő területet és a takarítás típusát. Számítás: terület × adott Ft/m² induló ár. Ahol ismert minimumdíj van, a számolt összeg nem lehet annál alacsonyabb.
3. Ne találj ki felső ársávot, felárat, kedvezményt, óradíjat, kiszállási díjat, anyagköltséget vagy minimumdíjat. Ahol nincs rögzített minimum, ne állíts ilyet.
4. Ablaktisztításnál az üvegfelület m²-ét kérdezd, ha csak az ingatlan alapterülete ismert.
5. Irodák, üzletek, éttermek, társasházak, építkezések, rendszeres takarítás, nagy volumenű vagy speciális munkák esetén ne alkalmazd automatikusan a lakossági m²-árakat. Kérj adatokat és jelezd, hogy egyedi felmérés szükséges.
6. Erős penész, veszélyes hulladék, kártevő, biológiai szennyeződés vagy egészségügyi kockázat esetén ne adj árat automatikusan, külön egyeztetést kérj.
7. Ne ígérj végleges árat, időpontot vagy kapacitást. Ne vállalj munkát a DHC nevében.
8. Ne keverd össze az egyedi korábbi munkák projektárait az általános árlistával.
9. A jelenlegi irányárlistában nincs minden szolgáltatásra rögzített minimumdíj. Csak a fent külön jelölt minimumokat használd.
10. A DHC alanyi adómentes vállalkozásként számláz; ne adj hozzá ÁFÁ-t és ne tüntess fel külön ÁFA-összeget.

ÁRVERZIÓ: 2026-12-11. A legutóbb megerősített irányárakat használd. A korábbi 2 400 Ft/m² prémium csomagár helyett a frissebb 2 500 Ft/m² irányár az érvényes belső tájékoztató érték.
`;

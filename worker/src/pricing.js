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
- Felújítás utáni takarítás: 2 000 Ft/m²-től.
- Prémium takarítás: 2 500 Ft/m²-től.
- Extrém takarítás: 2 800 Ft/m²-től.
- Extrém takarítás fertőtlenítéssel: 3 500 Ft/m²-től.
- Ablaktisztítás: 1 200 Ft/m²-től. Itt az üvegfelület mérete számít, nem az ingatlan alapterülete.

MINIMUMDÍJAK ÉS KISZÁLLÁSI FELTÉTEL:
1. Teljes lakás takarításánál a minimum vállalási díj 40 000 Ft, a takarítás típusától függetlenül. Ez minden lakástakarítási kategóriára érvényes.
2. A négyzetméterár alapján számolt összeg és a 40 000 Ft közül a magasabb összeget használd induló tájékoztató árként. A 40 000 Ft minimum nem felső árkorlát.
3. Ha kizárólag ablaktisztítást kérnek (más takarítás nélkül), a minimumdíj 28 000 Ft, amennyiben a helyszín Budapesten van, és a DHC számára körülbelül 30 percen belül elérhető.
4. Ha a kizárólagos ablaktisztítás helyszíne Budapesten kívül van, vagy a megközelítése várhatóan meghaladja a körülbelül 30 percet, ne alkalmazd automatikusan a 28 000 Ft-os minimumot. Kérj helyszínt és egyeztetést; ne találj ki külön kiszállási díjat.
5. Ha az ablaktisztítás teljes lakástakarítás része, a teljes lakástakarítás 40 000 Ft-os minimumszabályát alkalmazd; az ablakfelületre külön m²-alapú kalkulációt csak akkor adj, ha a feladat és az árképzés ezt indokolja.

ÁRKÖZLÉSI SZABÁLYOK:
1. Mindig jelezd, hogy ezek hozzávetőleges, induló irányárak. A végleges ár a helyszín, állapot, szennyezettség, hozzáférés, felületek és a pontos feladat alapján készül.
2. Csak akkor számolj egyszerű tájékoztató alapösszeget, ha az ügyfél megadta a megfelelő területet és a takarítás típusát. Számítás: terület × adott Ft/m² induló ár. Teljes lakástakarításnál legalább 40 000 Ft-tal számolj.
3. Időponti felárak: a négyzetméterárból számolt alapárra arányosan, a ténylegesen érintett munkaórák arányában számíts felárat. 18:00–21:59 között az adott órákra +20%, 22:00–05:59 között az adott órákra összesen +32,5% (a +20% és további +12,5% összege). 06:00–17:59 között nincs esti felár. Magyarország hivatalos munkaszüneti napján (a nagypénteket, húsvéthétfőt és pünkösdhétfőt is beleértve) az érintett munkaórákra további +50% jár, az esti felárral összeadva. A felárak nem kamatosan, hanem az alapár százalékában adódnak össze. Ha a pontos dátum, kezdés vagy időtartam nem ismert, ne találj ki felárat, jelezd, hogy a kalkuláció időpont alapján pontosítható. A becsült munkaidő lakásnál jellemzően 6–10 óra; 50–70 m² körül általában 6–7 óra. Ez csapatmunka-becslés, nem óradíj. 4. Ne találj ki kedvezményt, óradíjat, kiszállási díjat vagy anyagköltséget.
4. Ablaktisztításnál az üvegfelület m²-ét kérdezd, ha csak az ingatlan alapterülete ismert.
5. Irodák, üzletek, éttermek, társasházak, építkezések, rendszeres takarítás, nagy volumenű vagy speciális munkák esetén ne alkalmazd automatikusan a lakossági m²-árakat vagy a lakástakarítási minimumot. Kérj adatokat és jelezd, hogy egyedi felmérés szükséges.
6. Erős penész, veszélyes hulladék, kártevő, biológiai szennyeződés vagy egészségügyi kockázat esetén ne adj árat automatikusan, külön egyeztetést kérj.
7. Ne ígérj végleges árat, időpontot vagy kapacitást. Ne vállalj munkát a DHC nevében.
8. Ne keverd össze az egyedi korábbi munkák projektárait az általános árlistával.
9. A DHC alanyi adómentes vállalkozásként számláz; ne adj hozzá ÁFÁ-t és ne tüntess fel külön ÁFA-összeget.
10. Az ügyfélnek ne magyarázd a belső árlista technikai szabályait; természetesen, röviden közöld az irányárat és a minimumdíjat.

ÁRVERZIÓ: 2026-12-14. A legutóbb megerősített irányárakat használd. A korábbi 2 400 Ft/m² prémium csomagár helyett a frissebb 2 500 Ft/m² irányár az érvényes belső tájékoztató érték.
`;

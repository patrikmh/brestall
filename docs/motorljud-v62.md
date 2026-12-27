# Motorljud i Bre’ställ v62

Kör samma bil först på halv gas, sedan med fullt pådrag och ett snabbt släpp. Växla mellan förarplats och följekamera. I kupén hörs insug och motor genom torpedväggen medan ändröret hamnar längre bort. Kombin får lite mer lågfrekvent ljud bakifrån än sedanen med samma motor. Bilar med samma maskin ska låta släkt.

## Lyssningsprov

Kör från projektroten med Node 24 och ffmpeg.

```sh
node native/audio.mjs motorer.wav --solo 745 745:1 745:2 544 245:3 850:1 1036 1300 1083 2026 2026:1 2026:2
node native/audio.mjs korning.wav 1089 2026:2 960
```

Det första provet ger fem sekunder per motor med ett styrt varvsvep, gasuppsläpp och justerad lyssningsnivå. Motorljudet är isolerat från omgivningen. Elbilarna går från stillastående till 6 800 motorvarv/min följt av regenerering. Det andra provet använder chassit, körning på snö och hela stereomixen i tolv sekunder per bil.

| Tid i första provet | Bil |
| --- | --- |
| 0, 5 och 10 s | Volvo 745 Original, Turbo och Busbygge |
| 15, 20 och 25 s | PV544, 245 D24 och 850 T-5 |
| 30, 35 och 40 s | BMW 325i, Opel Omega 3000 och Ford Granada 2.8i |
| 45, 50 och 55 s | Tesla Model Y Standard, Dual Motor och Performance |

## Motorer och ljudkällor

För de övriga åtta förbränningsbilarna finns en [egen tabell med motordata och körklipp](vinterljud-referenser-v62.md). Klippen i båda tabellerna hittades via beskrivningar och motorkoder. De nya externa klippen har inte avlyssnats, mätts upp eller kopierats in i spelet. Ljudet genereras i realtid och använder delar av [den befintliga ljudbanken](ljud.md) för passande motorfamiljer.

| Bil | Motor och borrning × slag i mm | Teknisk källa och ljudreferens |
| --- | --- | --- |
| Volvo PV544 | B18A, 84,14 × 80, stötstänger | [Verkstadshandbok](https://volvo1800pictures.com/document/servicemanual/servicemanual_part_2a_engine_b18a_1.pdf#page=3) · [PV544 från 1964 med 1,8 liter](https://www.youtube.com/watch?v=CoF7f38q7fc) |
| Volvo 144 och 145 | B20A, 88,9 × 80, stötstänger | [Volvo 1971](https://www.volvoclub.org.uk/pdf/brochures/Volvo1971.pdf#page=9) · [145 med B20](https://www.youtube.com/watch?v=dGdww4fHkUM) |
| Volvo 244, 245, 744 och 745 | B230F, 96 × 80, överliggande kamaxel | [Volvo 1987](https://volvoclub.org.uk/press/pdf/presskits/1987MY-PressKit.pdf#page=28) · [240 på tomgång](https://freesound.org/people/j_soundeffects/sounds/639227/) · [740 B230F](https://www.youtube.com/watch?v=Cs1gekzA6ro) |
| Volvo 940 och 945 | B230FB, 96 × 80 | [Volvos motordata](https://volvoclub.org.uk/tech/data/700-900DataSheet91_94-Sec2a.pdf#page=1) · [940 B230, exakt variant okänd](https://www.youtube.com/watch?v=UqJ0UZk6J1M) |
| Volvo 744, 745, 940 och 945 Turbo | B230FT, 96 × 80 | [Volvo Turbo](https://volvoclub.org.uk/press/pdf/presskits/1995MY-PressKit.pdf#page=26) · [940 B230FT med Garrett](https://www.youtube.com/watch?v=j271TvqPmnE) |
| Volvo 850 och 855 | B5254F, 83 × 90 eller B5234T, 81 × 90 | [Volvo 1994](https://www.volvoclub.org.uk/press/pdf/presskits/1994MY-PressKit.pdf#page=31) · [sugfemma](https://www.youtube.com/watch?v=WbC_4zN1TCc) · [T-5](https://commons.wikimedia.org/wiki/File:5_cylinder_engine_sound.ogg) |
| Volvo 244 och 245 Diesel | D24, 76,5 × 86,4, rak sexa | [Volvos D24-blad](https://www.volvoclub.org.uk/tech/data/200DataSheetSection2e.pdf#page=1) · [samma motor i 740](https://www.youtube.com/watch?v=qWseyKq6P4g) |
| Tesla Model Y | Synkronmotor bak, i AWD även induktionsmotor fram, fast 9:1 | [Tesla, delsystem](https://www.tesla.com/ownersmanual/modely/sv_se/GUID-E414862C-CFA1-4A0B-9548-BE21C32CAA58.html) · [Teslas ljudexempel](https://www.tesla.com/ownersmanual/modely/en_eu/GUID-AA58ED67-9C93-4EE6-8B19-9FDABE018787.html) |

## Sambandet mellan gas och ljud

En fyrtaktsmotor med jämna tändintervall ger vid 3 000 r/min 100, 125 eller 150 förbränningspulser per sekund med fyra, fem respektive sex cylindrar. Det bestämmer pulstakten. Skillnaden mellan den relativt tysta 960 och Granadans V6 kommer bland annat från hur pulserna grupperas. Två cylinderbanker ger en komponent vid halva tändfrekvensen. Omegas dubbla insug ändrar karaktär runt 4 000 r/min. På femman ger en asymmetrisk grupp om tre respektive två cylindrar en annan rytm.

Slag och varvtal bestämmer medelkolvhastigheten i m/s enligt `2 × slag i meter × r/min / 60`. Den påverkar hur tydligt de mekaniska anslagen hörs. Borrningen sätter ett ungefärligt frekvensområde för den breda resonansen i cylindern. Fyllningen beräknas från spelets momentkurva vid aktuellt varv, växel och laddtryck. Den begränsas bland annat på ettan i T-5. Vid snabb gasöppning tillkommer ett kort insugsljud.

- **Original** har dämpat avgasljud. En diesel klapprar särskilt vid kallstart. Varken sugmotorer eller D24 har turboljud.
- **Turbo** använder B230FT eller B5234T där [spelets specifikation](drivlinor.md) anger det. Fabriksturbons återcirkulering ger ett kort dämpat ljud vid gasuppsläpp. På övriga bensinbilar är det en tänkt eftermontering.
- **Busbygge** utgår från spelets originalmotor med större turbo, senare laddtryck, öppnare avgassystem och mer hörbar avlastning. Volymen ensam ska inte avgöra vilken motor man hör.
- **Model Y** har egna toner för bakre motor, framaxel under belastning, reduktionsväxel och regenerering. Ett snabbt momentbyte kan ge ett svagt mekaniskt anslag. Fotgängarljudet följer vägfarten. I framåtläge är bilen tyst vid stillastående.

Effektiva rörlängder, akustiska grupper, resonanser, turbostorlekar, elmotorns hörbara övertoner, induktionsslip och kupédämpning är uppskattade. De är inte uppmätta ljudtryck eller tillverkarens ljudfiler. Om Web Audio saknas genereras en kort slinga för vald motor och trim. Den följer varvtal och gas men saknar full realtidsmix.

## Tester

`node tests/engineIdentity.mjs` jämför 62 nivånormaliserade ljudprofiler vid lika varv och gas samt 62 reservslingor. Testet kontrollerar även cylindergrupper, laddtryck, T-5 på ettan och elbilens axlar. Att två spektra skiljer sig är inte ett blindtest av hur människor uppfattar dem. `tests/audio.mjs`, `tests/recordings.mjs` och `tests/winterSound.mjs` kontrollerar dessutom stereomix, inspelningar, tändfrekvenser och ljud från förarplats.
